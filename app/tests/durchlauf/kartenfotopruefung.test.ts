// Selbstprüfung der Kartenfotos (kartenfotopruefung.ts) an gebauten Bildern: leere Flächen,
// gestauchtes Raster, verschobene Karte (Befunde der Sichtprüfer, 30.11.2026).
import { describe, expect, it } from "vitest";
import {
  leereZellen,
  pruefeGesamtbild,
  pruefeRand,
  rasteranteil,
  SEITENGRUND,
  SZENENGRUND,
  ZELLE_PX,
  type Rohbild,
} from "./kartenfotopruefung";

/** Bild aus einer Farbfunktion je Pixel (RGB). */
function bild(breite: number, hoehe: number, farbe: (x: number, y: number) => number[]): Rohbild {
  const daten = new Uint8Array(breite * hoehe * 3);
  for (let y = 0; y < hoehe; y++) {
    for (let x = 0; x < breite; x++) daten.set(farbe(x, y), (y * breite + x) * 3);
  }
  return { daten, breite, hoehe, kanaele: 3 };
}

/** Pixelkunst im Maßstab `massstab`: jedes Kartenpixel ein Block mit pseudozufälliger Farbe. */
function pixelkunst(massstab: (wert: number) => number) {
  return (x: number, y: number) => {
    const kx = massstab(x);
    const ky = Math.floor(y / 3);
    const n = (kx * 7919 + ky * 104729) % 251;
    return [n, (n * 3) % 251, (n * 7) % 251];
  };
}

const KARTE = 4 * ZELLE_PX;

describe("pruefeGesamtbild", () => {
  it("lässt eine richtig gezeichnete Karte durch", () => {
    const b = bild(
      KARTE,
      KARTE,
      pixelkunst((x) => Math.floor(x / 3)),
    );
    expect(pruefeGesamtbild(b)).toEqual([]);
    expect(rasteranteil(b, "x")).toBeLessThan(0.05);
  });

  it("meldet Seitenhintergrund (Karte nur als Streifen gezeichnet)", () => {
    const kunst = pixelkunst((x) => Math.floor(x / 3));
    const b = bild(KARTE, KARTE, (x, y) => (x < ZELLE_PX ? kunst(x, y) : [...SEITENGRUND]));
    expect(leereZellen(b).seite).toBe(12);
    expect(pruefeGesamtbild(b)[0]).toMatch(/Seitenhintergrund/);
  });

  it("meldet ein schwarzes Bild im Grund der Szene", () => {
    const b = bild(KARTE, KARTE, () => [...SZENENGRUND]);
    expect(pruefeGesamtbild(b)[0]).toMatch(/Grund der Szene/);
  });

  it("lässt einzelne leere Felder im Grund der Szene stehen (LEER im Kartenbau)", () => {
    const kunst = pixelkunst((x) => Math.floor(x / 3));
    const b = bild(KARTE, KARTE, (x, y) =>
      y < ZELLE_PX && x < 3 * ZELLE_PX ? [...SZENENGRUND] : kunst(x, y),
    );
    expect(leereZellen(b).szene).toBe(3);
    expect(pruefeGesamtbild(b)).toEqual([]);
  });

  it("lässt dunkle Flächen anderer Farbe stehen (Stollen ohne Licht)", () => {
    const b = bild(KARTE, KARTE, () => [2, 1, 1]);
    expect(pruefeGesamtbild(b)).toEqual([]);
  });

  it("meldet ein gestauchtes Raster (Zeichenfläche kleiner als die Leinwand)", () => {
    // Ein Kartenpixel ist im Mittel 2,6 statt 3 Bildschirmpixel breit: Läufe von 2 und 3.
    const b = bild(
      KARTE,
      KARTE,
      pixelkunst((x) => Math.floor(x / 2.6)),
    );
    expect(rasteranteil(b, "x")).toBeGreaterThan(0.15);
    expect(rasteranteil(b, "y")).toBeLessThan(0.05);
    expect(pruefeGesamtbild(b)).toEqual([expect.stringMatching(/^Raster x verzerrt/)]);
  });
});

describe("pruefeRand", () => {
  const RAND = ZELLE_PX;
  const innen = { x: RAND, y: RAND, breite: KARTE, hoehe: KARTE };
  const alle = { links: true, rechts: true, unten: true };
  const kunst = pixelkunst((x) => Math.floor(x / 3));
  const imInnern = (x: number, y: number) =>
    x >= innen.x && x < innen.x + innen.breite && y >= innen.y && y < innen.y + innen.hoehe;

  it("lässt einen einheitlichen Rand (auch getönt) durch", () => {
    const b = bild(KARTE + 2 * RAND, KARTE + 2 * RAND, (x, y) =>
      imInnern(x, y) ? kunst(x, y) : [68, 66, 63],
    );
    expect(pruefeRand(b, innen, alle)).toEqual([]);
  });

  it("meldet Karte im Rand (verschoben)", () => {
    const b = bild(KARTE + 2 * RAND, KARTE + 2 * RAND, (x, y) =>
      imInnern(x - RAND, y) || imInnern(x, y) ? kunst(x, y) : [...SZENENGRUND],
    );
    const befunde = pruefeRand(b, innen, alle);
    expect(befunde).toHaveLength(1);
    expect(befunde[0]).toMatch(/Rand rechts/);
  });
});
