/**
 * Tests der Lage der Hand (anbindung/faecherlage.ts, Wunsch des Autors 6.12.2026): Reihe, solange
 * die Karten bequem passen, sonst Fächer mit mindestens 44 px sichtbarem Streifen je Karte.
 */
import { describe, expect, it } from "vitest";
import { faecherlage, TIPPFLAECHE_PX } from "./faecherlage";

/** Innere Breiten der Spalte unter dem Brett: hoch 390 und 320 px, quer 844 × 390 und 667 × 375. */
const HOCH_390 = 366;
const HOCH_320 = 296;
const QUER_844 = 380;
const QUER_667 = 300;

describe("Lage der Hand", () => {
  it("legt drei Karten im Hochformat nebeneinander", () => {
    const lage = faecherlage(HOCH_390, 3);
    expect(lage.art).toBe("reihe");
    expect(lage.lagen.every((l) => l.winkel === 0 && l.hub === 0)).toBe(true);
  });

  it("fächert fünf Karten auf 390 px Breite", () => {
    const lage = faecherlage(HOCH_390, 5);
    expect(lage).toMatchObject({ art: "faecher", karte: 112, schritt: 63.5 });
    expect(lage.lagen.map((l) => l.winkel)).toEqual([-8, -4, 0, 4, 8]);
    expect(lage.lagen[2]?.hub).toBe(0);
  });

  it("lässt bei sechs Karten auf 320 px jeder Karte 44 px zum Tippen", () => {
    const lage = faecherlage(HOCH_320, 6);
    expect(lage.art).toBe("faecher");
    expect(lage.schritt).toBeGreaterThanOrEqual(TIPPFLAECHE_PX);
    expect(lage.karte + lage.schritt * 5).toBeLessThanOrEqual(HOCH_320 + 1);
  });

  it("dreht am Rand höchstens acht Grad", () => {
    for (let anzahl = 1; anzahl <= 6; anzahl++) {
      for (const breite of [HOCH_320, HOCH_390, QUER_667, QUER_844]) {
        const lage = faecherlage(breite, anzahl);
        expect(lage.lagen).toHaveLength(anzahl);
        expect(Math.max(...lage.lagen.map((l) => Math.abs(l.winkel)))).toBeLessThanOrEqual(8);
        expect(lage.schritt).toBeGreaterThanOrEqual(TIPPFLAECHE_PX);
      }
    }
  });

  it("legt eine einzelne Karte immer in die Reihe", () => {
    expect(faecherlage(HOCH_320, 1).art).toBe("reihe");
  });

  it("gibt vor dem Messen eine leere Reihe", () => {
    expect(faecherlage(0, 5)).toEqual({ art: "reihe", karte: 0, schritt: 0, lagen: [] });
  });
});
