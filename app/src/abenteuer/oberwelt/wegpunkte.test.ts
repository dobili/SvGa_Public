/**
 * Tests der Wegpunkte (wegpunkte.ts): gerade Stücke um feine Sperren, Knick statt Ecke durchs Möbel,
 * Blick des Kachelschritts auch beim Versatz quer.
 */
import { describe, expect, it } from "vitest";
import { streckeFrei, wegpunkte } from "./wegpunkte";

const KACHEL = 16;
/** Mitte einer Kachel. */
const mitte = (f: { x: number; y: number }) => ({
  x: (f.x + 0.5) * KACHEL,
  y: (f.y + 0.5) * KACHEL,
});

describe("Strecke", () => {
  it("ist frei über freie Zellen und gesperrt über eine Möbelkante", () => {
    const frei = (zx: number, zy: number) => zx >= 0 && zy >= 0 && zx < 40 && zy < 40;
    expect(streckeFrei({ x: 8, y: 8 }, { x: 56, y: 8 }, frei)).toBe(true);
    const mitKante = (zx: number, zy: number) => frei(zx, zy) && !(zx === 8 && zy === 3);
    expect(streckeFrei({ x: 8, y: 8 }, { x: 56, y: 8 }, mitKante)).toBe(false);
  });
});

describe("Wegpunkte", () => {
  it("gehen gerade, wo alles frei ist (nur der Endpunkt jeder Geraden)", () => {
    const frei = (zx: number, zy: number) => zx >= 0 && zy >= 0 && zx < 40 && zy < 40;
    const weg = [
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 3, y: 2 },
    ];
    const punkte = wegpunkte(mitte({ x: 1, y: 1 }), { x: 1, y: 1 }, weg, mitte, frei);
    expect(punkte).toEqual([
      { x: 56, y: 24, blick: "rechts" },
      { x: 56, y: 40, blick: "unten" },
    ]);
  });

  it("legen einen Knick, wo die gerade Strecke eine Möbelecke schneidet; Blick bleibt", () => {
    // Zielkachel (1, 0) hat ihren Standpunkt 4 Pixel höher (Bahn), eine Ecke sperrt die Schräge.
    const frei = (zx: number, zy: number) =>
      zx >= 0 && zy >= 0 && zx < 16 && zy < 16 && !(zx === 4 && zy === 3);
    const standpunkt = (f: { x: number; y: number }) => (f.x === 1 ? { x: 24, y: 4 } : mitte(f));
    const punkte = wegpunkte({ x: 8, y: 8 }, { x: 0, y: 0 }, [{ x: 1, y: 0 }], standpunkt, frei);
    expect(punkte.at(-1)).toEqual({ x: 24, y: 4, blick: "rechts" });
    expect(punkte.every((p) => p.blick === "rechts")).toBe(true);
    let von = { x: 8, y: 8 };
    for (const p of punkte) {
      expect(p.x === von.x || p.y === von.y).toBe(true);
      expect(streckeFrei(von, p, frei)).toBe(true);
      von = p;
    }
  });

  it("sind leer ohne Weg", () => {
    expect(wegpunkte({ x: 8, y: 8 }, { x: 0, y: 0 }, [], mitte, () => true)).toEqual([]);
  });
});
