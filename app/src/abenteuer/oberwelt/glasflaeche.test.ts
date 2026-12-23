/**
 * Tests zu den Fensterscheiben (glasflaeche.ts): Zuschnitt, Daten im Bild.
 */
import { describe, expect, it } from "vitest";
import glasdaten from "./fensterglas.json" with { type: "json" };
import { glaszeilen } from "./glasflaeche";

/** Bilder, die breiter sind als zwei Kacheln (32 Pixel). */
const BREITER: Readonly<Record<string, number>> = {
  berge: 48,
  glastuerDreifach: 48,
  wolkenmeer: 64,
};

describe("glaszeilen", () => {
  it("verschiebt um den Zuschnitt und lässt Weggeschnittenes weg", () => {
    expect(glaszeilen([[10, 4, 9]], 2, 3)).toEqual([{ x: 2, y: 7, breite: 5 }]);
    expect(glaszeilen([[10, 4, 9]], 6, 0)).toEqual([{ x: 0, y: 10, breite: 3 }]);
    expect(glaszeilen([[2, 4, 9]], 0, 3)).toEqual([]);
    expect(glaszeilen([[2, 4, 9]], 9, 0)).toEqual([]);
  });

  it("die Glasflächen innen liegen im Bild, jedes Fenster hat eine", () => {
    for (const [name, zeilen] of Object.entries(glasdaten.scheiben)) {
      const breite = BREITER[name] ?? 32;
      const hoehe = name.startsWith("wolkenmeer") ? 64 : 32;
      for (const [y = -1, von = -1, bis = 99] of zeilen) {
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThan(hoehe);
        expect(von).toBeGreaterThanOrEqual(0);
        expect(bis).toBeGreaterThan(von);
        expect(bis).toBeLessThanOrEqual(breite);
      }
    }
    for (const scheibe of Object.values(glasdaten.innen))
      expect(Object.keys(glasdaten.scheiben)).toContain(scheibe);
    // Querholz des runden Fensters in den Zeilen 15 und 16.
    expect(glasdaten.scheiben.rund.some(([y]) => y === 15 || y === 16)).toBe(false);
  });
});
