/**
 * Tests der Zeichentiefe stehender Statisten (stehtiefe.ts).
 * Fall aus dem Spiel (Befund des Autors, 2.12.2026): Kind neben der Parkbank auf dem Spielplatz in
 * Maple Falls (mf27Parkbank, Maßstab 0,75, Bild 868..892 × 520..544, Sortierlinie 539,5); sein
 * Punkt 536 lag unter der Bank, die Bank deckte es zu.
 */
import type Phaser from "phaser";
import { describe, expect, it } from "vitest";
import { GEHOBEN } from "./figurtiefe";
import type { Tiefenmoebel } from "./heldtiefe";
import { statistentiefe } from "./stehtiefe";

/** Ein Sprite, so weit die Regel ihn braucht (Lage, Bild, Daten). */
function probesprite(x: number, y: number) {
  const daten = new Map<string, unknown>();
  let rechnungen = 0;
  const sprite = {
    x,
    y,
    getBounds: () => {
      rechnungen += 1;
      return { x: x - 8, y: y - 28, width: 16, height: 36 };
    },
    getData: (k: string) => daten.get(k),
    setData: (k: string, w: unknown) => daten.set(k, w),
  };
  return {
    sprite: sprite as unknown as Phaser.GameObjects.Sprite,
    daten,
    rechnungen: () => rechnungen,
  };
}

/** Die Bank mit Sperrzellen von 535 bis 544 (Sitzfläche und Beine) in den Spalten 217 bis 222. */
const BANK: Tiefenmoebel = {
  name: "mf27Parkbank",
  tiefe: 539.5,
  bild: { x: 868, y: 520, breite: 24, hoehe: 24 },
  unterkante: new Map([217, 218, 219, 220, 221, 222].map((s) => [s, 544])),
  oberkante: 532,
};

describe("Zeichentiefe stehender Statisten", () => {
  it("Kind neben der Bank liegt knapp über ihr und gilt als gehoben", () => {
    const probe = probesprite(888, 536);
    const tiefe = statistentiefe({ sprite: probe.sprite, v: {} }, [BANK], 16);
    expect(tiefe).toBeCloseTo(539.51);
    expect(probe.daten.get(GEHOBEN)).toBe(true);
  });

  it("an derselben Stelle wird nicht neu gerechnet", () => {
    const probe = probesprite(888, 536);
    statistentiefe({ sprite: probe.sprite, v: {} }, [BANK], 16);
    statistentiefe({ sprite: probe.sprite, v: {} }, [BANK], 16);
    expect(probe.rechnungen()).toBe(1);
  });

  it("hinter der Bank (nördlich ihrer Sperre) bleibt der Punkt", () => {
    const probe = probesprite(880, 520);
    expect(statistentiefe({ sprite: probe.sprite, v: {} }, [BANK], 16)).toBe(520);
    expect(probe.daten.get(GEHOBEN)).toBe(false);
  });

  it("Tiere und Liegende behalten ihren Punkt", () => {
    const tier = probesprite(888, 536);
    expect(statistentiefe({ sprite: tier.sprite, tier: {}, v: {} }, [BANK], 16)).toBe(536);
    const liegt = probesprite(888, 536);
    expect(statistentiefe({ sprite: liegt.sprite, v: { haltung: "liegt" } }, [BANK], 16)).toBe(536);
  });
});
