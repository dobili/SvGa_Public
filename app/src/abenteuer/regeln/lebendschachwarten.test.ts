/** Tests der Warteplätze beim Lebendschach (lebendschachwarten.ts) mit der Aufführung der Lichtung. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ablaufVon, liesAuffuehrungen, quadratAuf, type Kartenfeld } from "./lebendschach";
import {
  abgangsreihen,
  aufDemBrett,
  blickZumBrett,
  WARTE_ABSTAND,
  warteplaetze,
  type Warteumgebung,
} from "./lebendschachwarten";

const daten = JSON.parse(
  readFileSync(new URL("../../../../inhalte/abenteuer/lebendschach.json", import.meta.url), "utf8"),
) as unknown;
const [lichtung] = liesAuffuehrungen(daten);
if (!lichtung) throw new Error("Lichtung fehlt");
const ablauf = ablaufVon(lichtung);
const gleich = (a: Kartenfeld, b: Kartenfeld) => a.x === b.x && a.y === b.y;
/** Karte, auf der nur `leute` stehen. */
const karte = (
  leute: Kartenfeld[] = [],
  amMoebel: Warteumgebung["amMoebel"] = () => false,
): Warteumgebung => {
  const besetzt = (f: Kartenfeld) => leute.some((l) => gleich(l, f));
  return { frei: (f) => !besetzt(f), besetzt, amMoebel };
};
const NEBEN = [
  { x: 18, y: 91 },
  { x: 19, y: 91 },
];

describe("Warteplätze der Begleiter", () => {
  it("Geschlagene gehen auf der Lichtung rechts durch die Reihen 89 (h7) und 90 (f6)", () => {
    expect([...abgangsreihen(lichtung, ablauf)].sort()).toEqual(["rechts,89", "rechts,90"]);
  });

  it("neben dem Brett, nie darauf, nie im Laufweg, höchstens zwei Felder entfernt", () => {
    // Von überall her: Der Held beginnt auch einmal auf dem Brett (nach dem Neuladen).
    for (let x = 6; x <= 20; x++)
      for (let y = 86; y <= 97; y++) {
        const plaetze = warteplaetze(lichtung, ablauf, [{ x, y }, NEBEN[0] ?? { x, y }], karte());
        for (const f of plaetze) {
          if (!f) throw new Error("kein Platz");
          expect(quadratAuf(lichtung, f)).toBeNull();
          expect(f.x < 9 ? 9 - f.x : f.x - 16).toBeLessThanOrEqual(WARTE_ABSTAND);
          expect(f.x > 16 && (f.y === 89 || f.y === 90)).toBe(false);
        }
        const [a, b] = plaetze;
        expect(a && b && a.x === b.x && Math.abs(a.y - b.y) <= 1).toBe(false);
      }
  });

  it("nicht direkt unter Ezra (18,90), nicht an der Fahne, nicht auf einer Figur", () => {
    const fahne = (f: Kartenfeld) => f.x > 16 && f.y >= 93;
    const plaetze = warteplaetze(lichtung, ablauf, NEBEN, karte([{ x: 18, y: 90 }], fahne));
    expect(plaetze).toEqual([
      { x: 17, y: 91 },
      { x: 18, y: 92 },
    ]);
  });

  it("ohne schönes Feld das nächste freie, ohne freies Feld null", () => {
    const eng = karte([], () => true);
    expect(warteplaetze(lichtung, ablauf, [{ x: 18, y: 91 }], eng)).toEqual([{ x: 18, y: 91 }]);
    const voll = { frei: () => false, besetzt: () => true, amMoebel: () => false };
    expect(warteplaetze(lichtung, ablauf, NEBEN, voll)).toEqual([null, null]);
  });

  it("auf dem Brett, mit und ohne Rand", () => {
    expect(aufDemBrett(lichtung, { x: 16, y: 88 })).toBe(true);
    expect(aufDemBrett(lichtung, { x: 17, y: 88 })).toBe(false);
    expect(aufDemBrett(lichtung, { x: 17, y: 87 }, 1)).toBe(true);
    expect(aufDemBrett(lichtung, { x: 18, y: 88 }, 1)).toBe(false);
  });

  it("Blick zum Brett", () => {
    expect(blickZumBrett(lichtung, { x: 17, y: 91 })).toBe("links");
    expect(blickZumBrett(lichtung, { x: 8, y: 91 })).toBe("rechts");
  });
});
