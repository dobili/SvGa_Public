/**
 * Tests des Lebendschachs (lebendschach.ts, Befund 14 des Autors, 14.12.2026): Felder des
 * Rasenbretts auf der Karte, Ablauf mit gleichbleibenden Kindern, Schlag, Rochade, en passant,
 * Umwandlung und die Daten in inhalte/abenteuer/lebendschach.json.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ablaufVon,
  aufstellungNach,
  feldAufKarte,
  heldzuege,
  HELDZUEGE,
  laufendesLebendschach,
  liesAuffuehrungen,
  mitLebendschach,
  quadratAuf,
} from "./lebendschach";

const LICHTUNG = { a1: { x: 9, y: 95 }, h8: { x: 16, y: 88 } };
const inhalt = (datei: string): unknown =>
  JSON.parse(
    readFileSync(new URL(`../../../../inhalte/abenteuer/${datei}`, import.meta.url), "utf8"),
  );

describe("Rasenbrett auf der Karte", () => {
  it("Quadrat und Feld hin und zurück", () => {
    expect(feldAufKarte(LICHTUNG, "a1")).toEqual({ x: 9, y: 95 });
    expect(feldAufKarte(LICHTUNG, "h8")).toEqual({ x: 16, y: 88 });
    expect(feldAufKarte(LICHTUNG, "e4")).toEqual({ x: 13, y: 92 });
    expect(quadratAuf(LICHTUNG, { x: 13, y: 92 })).toBe("e4");
    expect(quadratAuf(LICHTUNG, { x: 8, y: 92 })).toBeNull();
    expect(quadratAuf(LICHTUNG, { x: 13, y: 96 })).toBeNull();
  });

  it("Schwarz unten (a1 oben rechts) geht auch", () => {
    const gedreht = { a1: { x: 16, y: 88 }, h8: { x: 9, y: 95 } };
    expect(feldAufKarte(gedreht, "b1")).toEqual({ x: 15, y: 88 });
    expect(quadratAuf(gedreht, { x: 15, y: 88 })).toBe("b1");
  });
});

describe("Ablauf", () => {
  it("Schlag: das geschlagene Kind geht vom Brett, das schlagende behält seine Kennung", () => {
    const fen = "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1";
    const ablauf = ablaufVon({ fen, zuege: ["exd5"], held: "e4" });
    const [zug] = ablauf.zuege;
    const bauer = ablauf.aufstellung.find((f) => f.quadrat === "e4");
    const opfer = ablauf.aufstellung.find((f) => f.quadrat === "d5");
    expect(zug).toMatchObject({ von: "e4", nach: "d5", figur: bauer?.id, geschlagen: opfer?.id });
    expect(zug?.heldZieht).toBe(true);
    const danach = aufstellungNach(ablauf, 1);
    expect(danach.find((f) => f.id === bauer?.id)?.quadrat).toBe("d5");
    expect(danach.some((f) => f.id === opfer?.id)).toBe(false);
  });

  it("Rochade: König auf g1, der Turm geht mit nach f1", () => {
    const fen = "4k3/8/8/8/8/8/8/4K2R w K - 0 1";
    const { zuege } = ablaufVon({ fen, zuege: ["O-O"], held: "e1" });
    expect(zuege[0]).toMatchObject({ von: "e1", nach: "g1", geschlagen: null });
    expect(zuege[0]?.turm).toMatchObject({ von: "h1", nach: "f1" });
  });

  it("en passant: der Bauer neben dem Zielfeld geht", () => {
    const fen = "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1";
    const ablauf = ablaufVon({ fen, zuege: ["exd6"], held: "e5" });
    const opfer = ablauf.aufstellung.find((f) => f.quadrat === "d5");
    expect(ablauf.zuege[0]).toMatchObject({ nach: "d6", geschlagen: opfer?.id });
  });

  it("Umwandlung: das Kind wird Dame", () => {
    const fen = "4k3/P7/8/8/8/8/8/4K3 w - - 0 1";
    const ablauf = ablaufVon({ fen, zuege: ["a8=Q+"], held: "e1" });
    expect(ablauf.zuege[0]?.umwandlung).toBe("queen");
    expect(aufstellungNach(ablauf, 1).find((f) => f.quadrat === "a8")?.rolle).toBe("queen");
  });

  it("falscher Zug oder leeres Heldenfeld wirft", () => {
    const fen = "4k3/8/8/8/8/8/8/4K3 w - - 0 1";
    expect(() => ablaufVon({ fen, zuege: ["Ke3"], held: "e1" })).toThrow(/nicht legal/);
    expect(() => ablaufVon({ fen, zuege: [], held: "d4" })).toThrow(/steht niemand/);
  });
});

describe("Daten lebendschach.json", () => {
  const auffuehrungen = liesAuffuehrungen(inhalt("lebendschach.json"));
  const orte = JSON.stringify(inhalt("orte.json"));

  it("jede Aufführung ist vollständig, legal, und die Figur des Helden zieht 4-mal", () => {
    expect(auffuehrungen.length).toBeGreaterThan(0);
    for (const a of auffuehrungen) {
      expect(orte, a.karte).toContain(`"${a.karte}"`);
      expect(heldzuege(ablaufVon(a)), a.kennung).toBe(HELDZUEGE);
    }
  });

  it("jeder genannte Dialog hat seinen Knoten in der deutschen und englischen Ink-Datei", () => {
    for (const a of auffuehrungen) {
      const knoten = [...Object.values(a.zwischen), a.falsch, a.ende].filter(Boolean);
      for (const verweis of knoten)
        for (const sprache of ["de", "en"]) {
          const [datei, name] = verweis.split(".");
          const ink = readFileSync(
            new URL(
              `../../../../inhalte/abenteuer/dialoge/${sprache}/${datei}.ink`,
              import.meta.url,
            ),
            "utf8",
          );
          expect(ink, `${sprache}: ${verweis}`).toMatch(new RegExp(`^=== ${name} ===`, "m"));
        }
    }
  });

  it("das Brett der Lichtung liegt auf dem Rasen-Kies-Muster der Karte", () => {
    const karte = inhalt("karten/weg-crossroads-pinewood-riesenbaeume.json") as {
      width: number;
      layers: { name: string; data?: number[] }[];
    };
    const boden = karte.layers.find((l) => l.name === "boden")?.data ?? [];
    const kachel = (x: number, y: number) => boden[y * karte.width + x];
    const a = auffuehrungen.find((x) => x.kennung === "lichtung");
    if (!a) throw new Error("lichtung fehlt");
    const dunkel = kachel(a.a1.x, a.a1.y);
    const hell = kachel(a.a1.x + 1, a.a1.y);
    expect(dunkel).not.toBe(hell);
    for (const q of ["a1", "c3", "h8", "e5"]) {
      const f = feldAufKarte(a, q);
      expect(kachel(f.x, f.y), q).toBe(dunkel);
    }
    for (const q of ["b1", "h1", "a8", "d5"]) {
      const f = feldAufKarte(a, q);
      expect(kachel(f.x, f.y), q).toBe(hell);
    }
  });
});

describe("Stand im Spielstand", () => {
  it("beginnen, weiterzählen, beenden", () => {
    const v = mitLebendschach({ andere: true }, "lichtung");
    expect(laufendesLebendschach(v)).toEqual({ kennung: "lichtung", halbzug: 0 });
    expect(laufendesLebendschach(mitLebendschach(v, "lichtung", 5))?.halbzug).toBe(5);
    expect(laufendesLebendschach(mitLebendschach(v, "", 0))).toBeNull();
    expect(laufendesLebendschach({})).toBeNull();
    expect(v.andere).toBe(true);
  });
});
