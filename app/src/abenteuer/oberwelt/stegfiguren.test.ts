/**
 * Tests: Alle Figurenarten stehen auf einem Steg zwischen den Geländern wie der Held (Befund
 * 3.12.2026, Fotos Eisenbrücke Riverton–Ironwood, Raststätte, Pinewood). Geprüft werden der
 * gemeinsame Standpunkt (standlage.ts: kachelpunkt, punktZwischen), der Punkt der Statisten
 * (stehtiefe.ts, statistenpunkt), die Bahn der Begleiter (gefolgebahn.ts) und die Zeichentiefe
 * nach der Regel des Helden (stehtiefe.ts, tiefeIn).
 */
import type Phaser from "phaser";
import { describe, expect, it } from "vitest";
import { folgefeld } from "./gefolgebahn";
import { heldtiefe, type Tiefenmoebel } from "./heldtiefe";
import { kachelpunkt, mitSchritt, punktZwischen, standlagenAus, type Begehbar } from "./standlage";
import { statistenpunkt, tiefeIn } from "./stehtiefe";

const KACHEL = 16;
const ZELLEN = 4;

/** Zellraster aus Zeilen („#“ gesperrt, „.“ frei), außerhalb gesperrt. */
function zellen(zeilen: readonly string[]): (zx: number, zy: number) => boolean {
  return (zx, zy) => zeilen[zy]?.[zx] === ".";
}

/**
 * Eisenbrücke (wegRivertonIronwood.bruecke, Reihen 48 bis 52) auf die Kachelreihen 0 bis 4 gelegt,
 * vier Kacheln breit: oberes Geländer bis Kachel 1, Deck frei in Kachel 2 (Reihe 50) und in den
 * oberen zwei Zellreihen von Kachel 3 (Reihe 51), darunter das untere Geländer.
 */
const EISENBRUECKE = [
  ...Array.from({ length: 8 }, () => "################"),
  ...Array.from({ length: 6 }, () => "................"),
  ...Array.from({ length: 6 }, () => "################"),
];

/**
 * Steg der Raststätte (wegIronwoodSilicon.raststaette, Reihen 18 bis 21): Wiese in Kachel 0,
 * Geländer in Zellreihe 5, Deck bis Zellreihe 9, Geländer und Wasser ab Zellreihe 10.
 */
const RASTSTAETTE = [
  ...Array.from({ length: 5 }, () => "................"),
  "################",
  ...Array.from({ length: 4 }, () => "................"),
  ...Array.from({ length: 6 }, () => "################"),
];

/** Die Abfragen einer Probekarte: Standkacheln mit Schritt und Punkt, ganz freie Kacheln. */
function karte(zeilen: readonly string[]): {
  stand: Begehbar;
  ganzFrei: (x: number, y: number) => boolean;
} {
  const frei = zellen(zeilen);
  const lagen = standlagenAus(frei, KACHEL);
  const ganzFrei = (x: number, y: number) =>
    Array.from({ length: ZELLEN * ZELLEN }, (_, i) => i).every((i) =>
      frei(ZELLEN * x + (i % ZELLEN), ZELLEN * y + Math.floor(i / ZELLEN)),
    );
  return { stand: mitSchritt(lagen.kachel, lagen.schritt, lagen.punkt), ganzFrei };
}

describe("Gemeinsamer Standpunkt (standlage.ts)", () => {
  const { stand } = karte(EISENBRUECKE);

  it("ohne Abfrage die Kachelmitte, auf der unteren Bahn 8 Pixel darüber", () => {
    expect(kachelpunkt(undefined, { x: 1, y: 3 }, KACHEL)).toEqual({ x: 24, y: 56 });
    expect(kachelpunkt(stand.punkt, { x: 1, y: 3 }, KACHEL)).toEqual({ x: 24, y: 48 });
    expect(kachelpunkt(stand.punkt, { x: 1, y: 2 }, KACHEL)).toEqual({ x: 24, y: 40 });
  });

  it("zwischen zwei Kacheln derselben Bahn bleibt die Höhe, ohne Sprung an der Grenze", () => {
    for (let x = 0; x <= 2; x += 0.25) {
      expect(punktZwischen(stand.punkt, x, 3, KACHEL).y).toBe(48);
    }
  });

  it("von Bahn zu Bahn gleitet der Punkt (höchstens so weit wie die Bewegung)", () => {
    let vorher = punktZwischen(stand.punkt, 1, 2, KACHEL).y;
    for (let y = 2.1; y <= 3.001; y += 0.1) {
      const jetzt = punktZwischen(stand.punkt, 1, y, KACHEL).y;
      expect(jetzt - vorher).toBeGreaterThanOrEqual(0);
      expect(jetzt - vorher).toBeLessThanOrEqual(0.1 * KACHEL);
      vorher = jetzt;
    }
    expect(vorher).toBeCloseTo(48);
  });

  it("ohne Abfrage wie bisher die Mitte, auch zwischen Kacheln", () => {
    expect(punktZwischen(undefined, 1.5, 3, KACHEL)).toEqual({ x: 32, y: 56 });
  });
});

describe("Punkt der Statisten (stehtiefe.ts)", () => {
  const { stand } = karte(EISENBRUECKE);
  const b = { x: 1, y: 3 };

  it("ein stehender Statist (Brückenwärter) steht zwischen den Geländern", () => {
    expect(statistenpunkt({ v: { sitzt: null }, b }, stand.punkt, KACHEL)).toEqual({
      x: 24,
      y: 48,
    });
  });

  it("Sitzende, Liegende und Tiere bleiben auf der Mitte (sie rücken von dort aufs Möbel)", () => {
    const mitte = { x: 24, y: 56 };
    expect(statistenpunkt({ v: { sitzt: "unten" }, b }, stand.punkt, KACHEL)).toEqual(mitte);
    expect(
      statistenpunkt({ v: { sitzt: null, haltung: "liegt" }, b }, stand.punkt, KACHEL),
    ).toEqual(mitte);
    expect(statistenpunkt({ tier: {}, v: { sitzt: null }, b }, stand.punkt, KACHEL)).toEqual(mitte);
  });
});

describe("Bahn der Begleiter (gefolgebahn.ts)", () => {
  it("Eisenbrücke: hinter dem Helden auf der unteren Bahn geht Juno auf der oberen", () => {
    const { stand, ganzFrei } = karte(EISENBRUECKE);
    expect(folgefeld({ x: 1, y: 3 }, { x: 2, y: 3 }, stand, ganzFrei)).toEqual({ x: 1, y: 2 });
  });

  it("Eisenbrücke: auf der ganz freien oberen Bahn bleibt sie auf der Spur", () => {
    const { stand, ganzFrei } = karte(EISENBRUECKE);
    expect(folgefeld({ x: 1, y: 2 }, { x: 2, y: 2 }, stand, ganzFrei)).toEqual({ x: 1, y: 2 });
  });

  it("schräg hinter dem Feld davor (Spur über Eck) und auf besetzter Bahn bleibt die Spur", () => {
    const { stand, ganzFrei } = karte(EISENBRUECKE);
    expect(folgefeld({ x: 1, y: 3 }, { x: 2, y: 2 }, stand, ganzFrei)).toEqual({ x: 1, y: 3 });
    const besetzt = (x: number, y: number) => x === 1 && y === 2;
    expect(folgefeld({ x: 1, y: 3 }, { x: 2, y: 3 }, stand, ganzFrei, besetzt)).toEqual({
      x: 1,
      y: 3,
    });
  });

  it("Raststätte: die andere Bahn liegt auf dem Steg, nie über das Geländer auf der Wiese", () => {
    const { stand, ganzFrei } = karte(RASTSTAETTE);
    expect(folgefeld({ x: 1, y: 2 }, { x: 2, y: 2 }, stand, ganzFrei)).toEqual({ x: 1, y: 1 });
    expect(folgefeld({ x: 1, y: 1 }, { x: 2, y: 1 }, stand, ganzFrei)).toEqual({ x: 1, y: 2 });
    expect(kachelpunkt(stand.punkt, { x: 1, y: 1 }, KACHEL).y).not.toBe(
      kachelpunkt(stand.punkt, { x: 1, y: 2 }, KACHEL).y,
    );
  });

  it("auf ganz freiem Boden folgt der Begleiter der Spur wie bisher", () => {
    const { stand, ganzFrei } = karte(Array.from({ length: 16 }, () => "................"));
    expect(folgefeld({ x: 1, y: 2 }, { x: 2, y: 2 }, stand, ganzFrei)).toEqual({ x: 1, y: 2 });
  });
});

describe("Zeichentiefe wie der Held (stehtiefe.ts, tiefeIn)", () => {
  /** Unteres Geländer der Probebrücke: Bild ab y 50, Sperre bis 64, Sortierlinie 62. */
  const GELAENDER: Tiefenmoebel = {
    name: "eisenbrueckeGelaender",
    tiefe: 62,
    bild: { x: 0, y: 50, breite: 64, hoehe: 14 },
    unterkante: new Map(Array.from({ length: 16 }, (_, s) => [s, 64])),
    oberkante: 56,
  };

  /** Ein Sprite der Figur so weit, wie die Regel ihn braucht. */
  function figur(x: number, y: number): Phaser.GameObjects.Sprite {
    const daten = new Map<string, unknown>();
    const sprite = {
      x,
      y,
      getBounds: () => ({ x: x - 8, y: y - 28, width: 16, height: 36 }),
      getData: (k: string) => daten.get(k),
      setData: (k: string, w: unknown) => daten.set(k, w),
    };
    return sprite as unknown as Phaser.GameObjects.Sprite;
  }

  it("eine Figur auf dem Standpunkt bekommt dieselbe Tiefe wie der Held dort", () => {
    const bild = { x: 16, y: 20, breite: 16, hoehe: 36 };
    const held = heldtiefe(24, 48, bild, [GELAENDER], KACHEL).tiefe;
    expect(tiefeIn({ kachel: KACHEL, tiefen: [GELAENDER] }, figur(24, 48))).toBe(held);
  });

  it("ohne Möbel mit Tiefe gilt der Punkt", () => {
    expect(tiefeIn({ kachel: KACHEL }, figur(24, 48))).toBe(48);
  });
});
