/**
 * Tests der Brückenregel (bruecke.ts, Frage von S1 12.12.2026): Fahrzeuge unter einer Brücke
 * liegen unter Deck und Aufbauten, außerhalb gilt ihre eigene Tiefe.
 */
import { describe, expect, it } from "vitest";
import { brueckenflaechen, tiefeUnterBruecke } from "./bruecke";
import type { Moebel } from "./moebel";

const K = 16;
const moebel = (name: string, x: number, y: number, art?: string): Moebel => ({
  name,
  x,
  y,
  angabe: { quelle: "", breite: 64, hoehe: 96, ...(art ? { art } : {}) },
  adresse: "",
  schluessel: "",
});

describe("Fahrzeuge unter Brücken", () => {
  const flaechen = brueckenflaechen(
    [moebel("wsgDeck16", 56 * K, 10 * K, "bruecke"), moebel("bank", 0, 0)],
    K,
  );
  it("nur Bilder der Art bruecke zählen, ein Feld rundum", () => {
    expect(flaechen).toEqual([{ links: 55 * K, oben: 9 * K, rechts: 61 * K, unten: 17 * K }]);
  });
  it("unter der Brücke: Tiefe knapp unter ihrer Oberkante, unter Held und Geländer darauf", () => {
    const tiefe = tiefeUnterBruecke(flaechen, 57 * K, 13 * K);
    expect(tiefe).toBe(9 * K - 1);
    const heldAufDemDeck = 12 * K;
    expect(tiefe ?? Infinity).toBeLessThan(heldAufDemDeck);
  });
  it("außerhalb: null (eigene Tiefe nach der Radlinie)", () => {
    expect(tiefeUnterBruecke(flaechen, 40 * K, 13 * K)).toBeNull();
    expect(tiefeUnterBruecke(flaechen, 57 * K, 25 * K)).toBeNull();
  });
});
