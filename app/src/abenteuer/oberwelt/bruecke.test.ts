/**
 * Tests der Brückenregel (bruecke.ts, Frage von S1 12.12.2026): Fahrzeuge unter einer Brücke
 * liegen unter Deck und Aufbauten, außerhalb gilt ihre eigene Tiefe.
 */
import { describe, expect, it } from "vitest";
import { brueckenflaechen, tiefeUnterBruecke, tiefeUnterBrueckeBild } from "./bruecke";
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
  it("nach dem Bild: Wagen, der unten herausfährt, bleibt unter dem Deck, solange sein Bild es berührt", () => {
    // Punkt schon unter der Fläche (bis 17 Felder), Bild reicht noch hinein: unter dem Deck.
    const bild = { links: 57 * K, oben: 15 * K, rechts: 59 * K, unten: 19 * K };
    expect(tiefeUnterBruecke(flaechen, 58 * K, 18 * K)).toBeNull(); // die alte Regel sprang
    expect(tiefeUnterBrueckeBild(flaechen, bild, 18 * K, K)).toBe(9 * K - 1);
    // Ganz heraus: eigene Tiefe.
    const weg = { links: 57 * K, oben: 18 * K, rechts: 59 * K, unten: 22 * K };
    expect(tiefeUnterBrueckeBild(flaechen, weg, 21 * K, K)).toBeNull();
  });
  it("nach dem Bild: nie höher als die eigene Tiefe (Wagen nördlich streift die Fläche)", () => {
    const bild = { links: 57 * K, oben: 5 * K, rechts: 59 * K, unten: 9 * K + 4 };
    expect(tiefeUnterBrueckeBild(flaechen, bild, 8 * K, K)).toBe(8 * K);
  });
  it("Bus an der Haltestelle neben der Brücke behält seine Tiefe (Ironwood, Park Maple Falls)", () => {
    // Ironwood: Kanalbrücke endet bei x 160 (Fläche 176), Busbild 148 bis 252 am Halt.
    const kanal = [{ links: 0, oben: 430, rechts: 176, unten: 560 }];
    const ironwood = { links: 148, oben: 420, rechts: 252, unten: 524 };
    expect(tiefeUnterBrueckeBild(kanal, ironwood, 476.5, K)).toBeNull();
    // Park: Flussbrücke beginnt bei x 480 (Fläche 464), Bus am Halt 26,17.
    const fluss = [{ links: 464, oben: 224, rechts: 576, unten: 320 }];
    const park = { links: 372, oben: 220, rechts: 476, unten: 324 };
    expect(tiefeUnterBrueckeBild(fluss, park, 275.5, K)).toBeNull();
  });
});
