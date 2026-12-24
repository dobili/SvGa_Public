/**
 * Tests des Taktiktrainers an allen Aufgaben aus inhalte/de/trainer/taktik.json: Jede Lösung ist
 * spielbar und führt Zug für Zug zu „gelöst“, die Runden passen zu Thema und Stufe.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Taktikdaten } from "../daten/trainerdaten";
import {
  alsZugaufgabe,
  anzahlJeThema,
  pruefeTaktikzug,
  taktikrunde,
  vorgewaehltesThema,
} from "./taktiktrainer";
import { festerZufall } from "./zufall";

const DATEI = new URL("../../../inhalte/de/trainer/taktik.json", import.meta.url);
const daten = JSON.parse(readFileSync(DATEI, "utf8")) as Taktikdaten;
const RUNDE = 8;

/** Spielt die Lösung einer Aufgabe so, wie der Leser sie zieht. */
function loese(aufgabe: (typeof daten.aufgaben)[number]): string {
  const zugaufgabe = alsZugaufgabe(aufgabe);
  if (!zugaufgabe) return "nicht spielbar";
  const bisher: string[] = [];
  const linie = zugaufgabe.linien[0] ?? [];
  for (let i = 0; i < linie.length; i += 2) {
    const ergebnis = pruefeTaktikzug(zugaufgabe, bisher, linie[i] ?? "");
    if (ergebnis.art !== "weiter") return ergebnis.art;
    bisher.push(linie[i] ?? "", ergebnis.antwort);
  }
  return "offen";
}

describe("Taktiktrainer", () => {
  it("jede Lösung ist spielbar und endet mit „gelöst“", () => {
    const nichtGeloest = daten.aufgaben.filter((a) => loese(a) !== "geloest").map((a) => a.id);
    expect(nichtGeloest).toEqual([]);
  });

  it("Abb. 7.6: Spieß Th1+ gewinnt den Turm a1; ein anderer Zug ist falsch", () => {
    const aufgabe = daten.aufgaben.find((a) => a.id === "taktik-b-7.6");
    const zugaufgabe = aufgabe ? alsZugaufgabe(aufgabe) : null;
    if (!zugaufgabe) throw new Error("taktik-b-7.6 fehlt");
    expect(pruefeTaktikzug(zugaufgabe, [], "Rh1+")).toEqual({ art: "weiter", antwort: "Kd2" });
    expect(pruefeTaktikzug(zugaufgabe, [], "Rh2").art).toBe("falsch");
  });

  it("gleich gute spätere Züge gelten (Abb. 7.50: 2. bxc4, Abb. 7.8: 2. Sxe4)", () => {
    // Prüfrunde vom 24.12.2026: Beide Züge gewinnen genauso, zählten aber als Fehlversuch.
    const faelle = [
      { id: "taktik-b-7.50", bisher: ["Bc4", "Qxc4"], buch: "Qxc4+", auch: "bxc4", falsch: "Bf3" },
      { id: "taktik-b-7.8", bisher: ["g5", "Ne4"], buch: "Qxe4", auch: "Nxe4", falsch: "Bxe4" },
    ];
    for (const fall of faelle) {
      const aufgabe = daten.aufgaben.find((a) => a.id === fall.id);
      const zugaufgabe = aufgabe ? alsZugaufgabe(aufgabe) : null;
      if (!zugaufgabe) throw new Error(`${fall.id} fehlt`);
      expect(pruefeTaktikzug(zugaufgabe, [], fall.bisher[0] ?? "")).toEqual({
        art: "weiter",
        antwort: fall.bisher[1],
      });
      expect(pruefeTaktikzug(zugaufgabe, fall.bisher, fall.buch).art, fall.id).toBe("geloest");
      expect(pruefeTaktikzug(zugaufgabe, fall.bisher, fall.auch).art, fall.id).toBe("geloest");
      expect(pruefeTaktikzug(zugaufgabe, fall.bisher, fall.falsch).art, fall.id).toBe("falsch");
      // Gezeigt wird weiter die Lösung des Buches (erste Linie).
      expect(zugaufgabe.linien[0]?.[2]).toBe(fall.buch);
    }
  });

  it("ein Matt löst die Aufgabe immer", () => {
    const zugaufgabe = { art: "zug" as const, fen: "", linien: [["Qd8+", "Kxd8"]] };
    expect(pruefeTaktikzug(zugaufgabe, [], "Qh7#").art).toBe("geloest");
  });

  it("Runden passen zum Thema und liegen nahe an der Stufe", () => {
    const anzahl = anzahlJeThema(daten.aufgaben);
    expect(anzahl.get("gemischt")).toBe(daten.aufgaben.length);
    expect(anzahl.get("spiess")).toBeGreaterThan(RUNDE);
    const spiess = taktikrunde(
      daten.aufgaben,
      { thema: "spiess", stufe: 2 },
      RUNDE,
      festerZufall(1),
    );
    expect(spiess).toHaveLength(RUNDE);
    expect(spiess.every((a) => a.motiv === "spiess")).toBe(true);
    expect(spiess.every((a) => Math.abs(a.schwierigkeit - 2) <= 1)).toBe(true);
    const matt = taktikrunde(
      daten.aufgaben,
      { thema: "mattbilder", stufe: null },
      RUNDE,
      festerZufall(2),
    );
    expect(matt.every((a) => a.mattbild !== null)).toBe(true);
  });

  it("wechselt die Aufgaben von Runde zu Runde und behält einen Teil aus dem Buch", () => {
    for (const stufe of [null, 1]) {
      const runden = [1, 2, 3, 4, 5].map((saat) =>
        taktikrunde(daten.aufgaben, { thema: "gemischt", stufe }, RUNDE, festerZufall(saat)),
      );
      const verschiedene = new Set(runden.flat().map((a) => a.id));
      expect(verschiedene.size).toBeGreaterThan(RUNDE * 3);
      for (const runde of runden)
        expect(runde.filter((a) => a.herkunft.quelle === "buch").length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("vorgewaehltesThema", () => {
  const anzahl = new Map([
    ["gemischt", 50],
    ["fesselung", 12],
    ["umwandlung", 0],
  ] as const);

  it("wählt das Motiv, mit dem der Trainer geöffnet wurde", () => {
    expect(vorgewaehltesThema("fesselung", anzahl)).toBe("fesselung");
  });

  it("bleibt bei „gemischt“ ohne Thema, bei unbekanntem Thema oder ohne Aufgaben", () => {
    expect(vorgewaehltesThema(null, anzahl)).toBe("gemischt");
    expect(vorgewaehltesThema("gabel", anzahl)).toBe("gemischt");
    expect(vorgewaehltesThema("umwandlung", anzahl)).toBe("gemischt");
  });
});
