/**
 * Tests für standlage.ts: Standkacheln, Schritte und Standpunkte in Zellen von 4 Pixeln, am Beispiel
 * der schmalen Stege mit Geländern (Auftrag 2.12.2026, KARTENREGELN 6.14).
 */
import { describe, expect, it } from "vitest";
import { gehtDurch, lageFrei, mitSchritt, punktAuf, standlagenAus, standpunkt } from "./standlage";

const KACHEL = 16;

/**
 * Zellraster aus Zeilen („#“ gesperrt, „.“ frei), außerhalb gesperrt.
 * Beispiel: ["....", "####"] → Zelle (0, 1) gesperrt.
 */
function zellen(zeilen: readonly string[]): (zx: number, zy: number) => boolean {
  return (zx, zy) => zeilen[zy]?.[zx] === ".";
}

/**
 * Steg quer wie cc7Fussbruecke, auf Kachel (0, 1) bis (3, 2) gelegt: Wiese darüber (Kachel 0),
 * Geländer in den Zellreihen 5 und 11 (Reihe 1 und 7 des Bildes), Wasser darunter (Kachel 3).
 */
const STEG_QUER = [
  "................",
  "................",
  "................",
  "................",
  "................",
  "################",
  "................",
  "................",
  "................",
  "................",
  "................",
  "################",
  "################",
  "################",
  "################",
  "################",
];

/** Steg längs wie sd6SteglLaengs4: zwei Kacheln breit, Geländer in den Zellspalten 0 und 7. */
const STEG_LAENGS = Array.from({ length: 16 }, () => "#......#");

describe("Standkacheln", () => {
  it("beide Deckkacheln eines Stegs quer sind Standkacheln, obwohl eine Geländerzelle darin liegt", () => {
    const lagen = standlagenAus(zellen(STEG_QUER), KACHEL);
    expect(lagen.kachel(1, 1)).toBe(true);
    expect(lagen.kachel(1, 2)).toBe(true);
    expect(lagen.kachel(1, 3)).toBe(false);
  });

  it("längs des Stegs führt jeder Schritt, über das Geländer zur Wiese keiner", () => {
    const lagen = standlagenAus(zellen(STEG_QUER), KACHEL);
    expect(lagen.schritt({ x: 1, y: 1 }, { x: 2, y: 1 })).toBe(true);
    expect(lagen.schritt({ x: 1, y: 2 }, { x: 2, y: 2 })).toBe(true);
    expect(lagen.schritt({ x: 1, y: 1 }, { x: 1, y: 2 })).toBe(true);
    expect(lagen.schritt({ x: 1, y: 0 }, { x: 1, y: 1 })).toBe(false);
    expect(lagen.schritt({ x: 1, y: 1 }, { x: 1, y: 0 })).toBe(false);
  });

  it("auf einem Steg von zwei Kacheln Breite bleiben beide Bahnen", () => {
    const lagen = standlagenAus(zellen(STEG_LAENGS), KACHEL);
    for (const y of [0, 1, 2, 3]) {
      expect(lagen.kachel(0, y)).toBe(true);
      expect(lagen.kachel(1, y)).toBe(true);
    }
    expect(lagen.schritt({ x: 0, y: 1 }, { x: 1, y: 1 })).toBe(true);
    expect(lagen.schritt({ x: 0, y: 1 }, { x: 0, y: 2 })).toBe(true);
  });

  it("eine ganz freie Kachel zählt ohne Rechnung (ganzFrei)", () => {
    const lagen = standlagenAus(
      () => false,
      KACHEL,
      (x) => x === 0,
    );
    expect(lagen.kachel(0, 0)).toBe(true);
    expect(lagen.kachel(1, 0)).toBe(false);
  });

  it("eine Lage braucht drei freie Zellen und Körpertiefe", () => {
    expect(lageFrei(zellen(STEG_QUER), 0, 6)).toBe(true);
    expect(lageFrei(zellen(["..#."]), 0, 0)).toBe(false);
    // Ritze von einer Zelle Höhe zwischen zwei Sperren: kein Platz für den Körper.
    expect(lageFrei(zellen(["....", "....", "####", "....", "####"]), 0, 3)).toBe(false);
  });
});

describe("Standpunkt", () => {
  it("auf freier Fläche die Kachelmitte", () => {
    expect(standpunkt({ x: 1, y: 1 }, KACHEL, () => true)).toEqual({ x: 24, y: 24 });
  });

  it("auf der unteren Deckkachel 4 Pixel über der Mitte, sonst läge der Fuß im Geländer", () => {
    const p = standpunkt({ x: 1, y: 2 }, KACHEL, zellen(STEG_QUER));
    expect(p).toEqual({ x: 24, y: 36 });
  });

  it("am Geländer längs rückt die Figur seitlich ins Deck", () => {
    const p = standpunkt({ x: 0, y: 1 }, KACHEL, zellen(STEG_LAENGS));
    expect(p.x).toBe(10);
    expect(p.y).toBe(24);
  });

  it("punktAuf nimmt den Standpunkt der Abfrage, ohne ihn die Kachelmitte", () => {
    const frei = mitSchritt(
      () => true,
      () => true,
      () => ({ x: 1, y: 2 }),
    );
    expect(punktAuf(frei, { x: 5, y: 5 }, KACHEL)).toEqual({ x: 1, y: 2 });
    expect(punktAuf(() => true, { x: 5, y: 5 }, KACHEL)).toEqual({ x: 88, y: 88 });
  });
});

describe("Durchgang am Stegende", () => {
  it("das Deck eines Stegs ist keine Wand, eine flache Nische schon", () => {
    const steg = standlagenAus(zellen(STEG_QUER.map((z) => `${z}....`)), KACHEL);
    expect(gehtDurch(steg, { x: 4, y: 1 }, { x: -1, y: 0 })).toBe(true);
    const nische = [
      "................",
      "################",
      "################",
      "################",
      "################",
      "####......######",
      "####......######",
      "####......######",
      "................",
    ];
    const tuer = standlagenAus(zellen(nische), KACHEL);
    expect(gehtDurch(tuer, { x: 1, y: 2 }, { x: 0, y: -1 })).toBe(false);
  });
});
