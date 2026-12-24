/**
 * Tests der Brückenregel (bruecke.ts, Frage von S1 12.12.2026): Fahrzeuge unter einer Brücke
 * liegen unter Deck und Aufbauten, außerhalb gilt ihre eigene Tiefe.
 */
import { describe, expect, it } from "vitest";
import {
  brueckenVon,
  brueckenflaechen,
  decksUeber,
  decksVon,
  feldAufDeck,
  legeUnterBruecken,
  ohneDecks,
  tiefeUnterBruecke,
  tiefeUnterBrueckeBild,
  UNTER_DECK,
} from "./bruecke";
import type { Moebel } from "./moebel";
import { BODENTIEFE } from "./zeichentiefe";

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

describe("Oben auf dem Deck und unten auf der Straße (24.12.2026)", () => {
  /** Glasbrücke: 256 × 94 Pixel, liegt waagrecht über der Autobahn. */
  const glas = { links: 58 * K, oben: 10 * K, rechts: 74 * K, unten: 10 * K + 94 };
  const [SUED, OST] = [Math.PI / 2, 0];

  it("quer darunter durch, längs darauf", () => {
    expect(decksUeber(SUED, [glas])).toEqual([glas]);
    expect(decksUeber(-SUED, [glas])).toEqual([glas]);
    expect(decksUeber(OST, [glas])).toEqual([]); // Bus auf der Stahlbrücke in Ironwood
    const hochkant = { links: 0, oben: 0, rechts: 40, unten: 160 };
    expect(decksUeber(OST, [hochkant])).toEqual([hochkant]);
  });

  it("wer auf dem Deck steht, zählt nicht für das Auto darunter, daneben schon", () => {
    expect(feldAufDeck(62, 12, [glas], K)).toBe(true);
    expect(feldAufDeck(62, 9, [glas], K)).toBe(false);
    expect(feldAufDeck(62, 16, [glas], K)).toBe(false);
  });

  it("ein Wagen sperrt nur, was unter dem Deck hervorschaut", () => {
    const wagen = (y: number, hoehe: number) => ({ x: 60 * K, y, breite: 20, hoehe });
    const deck = { ...glas, oben: 100, unten: 200 };
    expect(ohneDecks([wagen(60, 60)], [deck])).toEqual([wagen(60, 40)]);
    expect(ohneDecks([wagen(120, 40)], [deck])).toEqual([]);
    expect(ohneDecks([wagen(180, 60)], [deck])).toEqual([wagen(200, 40)]);
    expect(ohneDecks([wagen(80, 150)], [deck])).toEqual([wagen(80, 20), wagen(200, 30)]);
    expect(ohneDecks([wagen(10, 50)], [deck])).toEqual([wagen(10, 50)]);
  });

  it("die Decks sind die Flächen ohne ihr Feld rundum", () => {
    const [d] = decksVon(brueckenflaechen([moebel("wsgDeck16", 160, 80, "bruecke")], K), K);
    expect(d).toEqual({ links: 160, oben: 80, rechts: 224, unten: 176 });
  });
});

describe("Unter dem Glasboden (Fund der Prüfrunde, 25.12.2026)", () => {
  // Glasdeck 256 × 94 auf (58, 10), wie auf weg-ironwood-silicon-glasbruecke.
  const deck: Moebel = {
    ...moebel("wsgDeck16", 58 * K, 10 * K, "bruecke"),
    angabe: { quelle: "", breite: 256, hoehe: 94, art: "bruecke" },
  };
  const bruecken = brueckenVon([deck], K);
  const SUED = Math.PI / 2;
  const wagen = (oben: number, eigen: number) => ({
    depth: eigen,
    getBounds: () => ({ left: 61 * K, right: 64 * K, top: oben, bottom: oben + 60 }),
    setDepth(tiefe: number) {
      this.depth = tiefe;
    },
  });
  const tiefeNach = (oben: number, eigen: number, winkel: number): number => {
    const w = wagen(oben, eigen);
    legeUnterBruecken([w], bruecken, K, winkel);
    return w.depth;
  };

  it("quer unter dem Deck: unter dem flachen Glas, solange das Bild es berührt", () => {
    expect(UNTER_DECK).toBeLessThan(BODENTIEFE);
    expect(UNTER_DECK).toBeGreaterThan(0);
    for (const oben of [6.5 * K, 10 * K, 12 * K, 15 * K])
      expect(tiefeNach(oben, oben + 46, SUED), `Bild ab ${oben}`).toBe(UNTER_DECK);
  });

  it("neben der Brücke: eigene Tiefe", () => {
    expect(tiefeNach(20 * K, 20 * K + 46, SUED)).toBe(20 * K + 46);
    expect(tiefeNach(2 * K, 2 * K + 46, SUED)).toBe(2 * K + 46);
  });

  it("längs auf der Brücke: über dem Deck, wie bisher unter Held und Geländer", () => {
    expect(tiefeNach(11 * K, 11 * K + 46, 0)).toBe(9 * K - 1);
  });
});
