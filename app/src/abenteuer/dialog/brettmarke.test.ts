/**
 * Tests für brettmarke.ts: Marke `#brett` lesen und das Bild eines Beispiels bilden, mit den echten
 * Daten aus inhalte/abenteuer/brettbeispiele.json.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type {
  Beispiel,
  BrettbeispieleDesSchachAbenteuers,
} from "../../daten/generiert/abenteuer-brettbeispiele";
import { stellungNach } from "../../training/uebungsaufgabe";
import { figurenAusFen } from "../../ui/brett/geometrie";
import { bewegungen } from "../../ui/brett/useZuganimation";
import { brettbild, brettmarke, mattfeld, zwischenstaende } from "./brettmarke";

const DATEN = JSON.parse(
  readFileSync(
    new URL("../../../../inhalte/abenteuer/brettbeispiele.json", import.meta.url),
    "utf8",
  ),
) as BrettbeispieleDesSchachAbenteuers;

function beispiel(kennung: string) {
  const b = DATEN.beispiele.find((x) => x.kennung === kennung);
  if (!b) throw new Error(`Beispiel ${kennung} fehlt`);
  return b;
}

describe("Brettmarke", () => {
  it("liest Kennung und Bild, aus und Unsinn sind keine Marke", () => {
    expect(brettmarke({ brett: "springergabel" })).toEqual({ kennung: "springergabel", bild: 0 });
    expect(brettmarke({ brett: "mamaspiess.2" })).toEqual({ kennung: "mamaspiess", bild: 2 });
    expect(brettmarke({ brett: "aus" })).toBeNull();
    expect(brettmarke({ brett: "x y" })).toBeNull();
    expect(brettmarke({})).toBeNull();
  });
});

describe("Brettbild", () => {
  it("Bauerngabel nach d5: Stellung, letzter Zug und die zwei Angriffspfeile", () => {
    const bild = brettbild(beispiel("bauerngabel"), 1);
    expect(bild?.fen.split(" ")[0]).toBe("4k3/8/2n1b3/3P4/8/8/8/4K3");
    expect(bild?.letzterZug).toEqual({ von: "d4", nach: "d5" });
    expect(bild?.markierungen.filter((m) => m.typ === "pfeil")).toHaveLength(2);
  });

  it("Anastasia nach drei Zügen ohne Fehler, Ausgangsbild ohne letzten Zug", () => {
    expect(brettbild(beispiel("anastasia"), 0)?.letzterZug).toBeNull();
    expect(brettbild(beispiel("anastasia"), 1)?.letzterZug).toEqual({ von: "d3", nach: "h3" });
    expect(brettbild(beispiel("anastasia"), 5)).toBeNull();
  });

  it("jedes Bild jedes Beispiels lässt sich zeichnen", () => {
    for (const b of DATEN.beispiele) {
      b.bilder.forEach((_, i) => {
        const bild = brettbild(b, i);
        expect(bild, `${b.kennung}.${i}`).not.toBeNull();
        expect(bild?.fen, `${b.kennung}.${i}`).not.toBe("");
      });
    }
  });
});

// Nachspielen im Brettbeispiel (Auftrag 16.12.2026): Jeder Zug zwischen zwei Bildern ist ein eigener
// Stand, und die Zuganimation des Brettes erkennt aus zwei Ständen, welche Figuren gleiten.
function kuenstlich(fen: string, zuege: Beispiel["zuege"], nach = zuege.length): Beispiel {
  return {
    kennung: "probe",
    konzept: "Probe",
    konzeptEn: "Test",
    fen,
    zuege,
    bilder: [
      { nach: 0, pfeile: [], felder: [] },
      { nach, pfeile: [], felder: [], ziele: ["e4"] },
    ],
    pruefung: [{ art: "legal" }],
  };
}

function glitten(b: Beispiel, von: number, bis: number) {
  const staende = zwischenstaende(b, von, bis);
  let vorher = figurenAusFen(stellungNach(b.fen, b.zuege.slice(0, von)));
  return staende.map((s) => {
    const nachher = figurenAusFen(s.fen);
    const ergebnis = s.letzterZug ? bewegungen(vorher, nachher, s.letzterZug) : [];
    vorher = nachher;
    return ergebnis.map((g) => `${g.zeichen}${g.von}${g.nach}${g.geschlagen ? "x" : ""}`);
  });
}

describe("Brettbeispiel: Züge nachspielen", () => {
  it("drei Züge ergeben drei Stände, zurück oder gleich springt", () => {
    const b = kuenstlich("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", [
      "e4",
      "e5",
      "Nf3",
    ]);
    expect(zwischenstaende(b, 0, 3).map((s) => s.letzterZug)).toEqual([
      { von: "e2", nach: "e4" },
      { von: "e7", nach: "e5" },
      { von: "g1", nach: "f3" },
    ]);
    expect(zwischenstaende(b, 3, 1)).toEqual([]);
    expect(zwischenstaende(b, 2, 2)).toEqual([]);
  });

  it("Rochade: König und Turm gleiten", () => {
    const b = kuenstlich("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", ["O-O", "O-O-O"]);
    expect(glitten(b, 0, 2)).toEqual([
      ["Ke1g1", "Rh1f1"],
      ["ke8c8", "ra8d8"],
    ]);
  });

  it("en passant: der schlagende Bauer gleitet, der geschlagene verschwindet", () => {
    const b = kuenstlich("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", ["exd6"]);
    expect(glitten(b, 0, 1)).toEqual([["Pe5d6"]]);
    expect(stellungNach(b.fen, b.zuege).split(" ")[0]).toBe("4k3/8/3P4/8/8/8/8/4K3");
  });

  it("Umwandlung und Schlag: die neue Dame gleitet, der Turm wird geschlagen", () => {
    const b = kuenstlich("1r2k3/P7/8/8/8/8/8/4K3 w - - 0 1", ["axb8=Q+"]);
    expect(glitten(b, 0, 1)).toEqual([["Qa7b8x"]]);
  });

  it("Matt am Ende: König rot markiert, Zielpunkte erst im Bild", () => {
    const b = kuenstlich("r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", [
      "Qxf7#",
    ]);
    expect(mattfeld(stellungNach(b.fen, b.zuege))).toBe("e8");
    const bild = brettbild(b, 1);
    expect(bild?.matt).toBe("e8");
    expect(bild?.markierungen).toContainEqual({ typ: "feld", farbe: "rot", feld: "e8" });
    expect(bild?.ziele).toEqual(["e4"]);
    expect(brettbild(b, 0)?.matt).toBeNull();
  });
});
