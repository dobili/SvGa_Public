/** Bank an einem Tisch (tischbank.ts): Lage, Maßstab, Spiegelung und Vordergrund für Eli in Riverton. */
import { describe, expect, it } from "vitest";
import type { Moebel } from "./moebel";
import { sitzlageAuf, sitzmoebelAus } from "./sitzplatz";
import { bankflaeche } from "./tischbank";
import { sitzausschnitt } from "./vordergrund";

const KACHEL = 16;

function tisch(form?: Partial<NonNullable<Moebel["form"]>>, bank = true): Moebel {
  return {
    name: "rv27Bildschirmtisch",
    schluessel: "t",
    x: 368,
    y: 800,
    tiefe: 816,
    angabe: {
      quelle: "t.png",
      breite: 48,
      hoehe: 48,
      art: "tisch",
      ...(bank ? { sitzbank: [11, 38, 29, 8] as const } : {}),
    },
    ...(form ? { form: { massstab: 1, spiegeln: false, drehung: 0, ...form } } : {}),
  } as unknown as Moebel;
}

describe("Bank am Tisch", () => {
  it("Eli auf (24, 52) sitzt auf der Bank: Füße an ihrer Unterkante, Vordergrund vom Tisch", () => {
    const lage = sitzlageAuf(sitzmoebelAus([tisch()], KACHEL), { x: 24, y: 52 }, KACHEL, "oben");
    expect(lage).toMatchObject({ dx: -6, dy: -2, moebel: "rv27Bildschirmtisch@368,800" });
  });
  it("die Vorderkante der Bank deckt die Schuhe, der Rücken bleibt frei", () => {
    const bild = { x: 0, y: 0, breite: 72, hoehe: 72 };
    const teil = sitzausschnitt(bild, "tisch", "oben", { ab: 0.917 });
    expect(teil).toEqual({ x: 0, y: 66, breite: 72, hoehe: 6 });
  });
  it("verkleinert und gespiegelt um die Bildmitte", () => {
    const halb = { x: 385.5, y: 831, breite: 14.5, hoehe: 4 };
    expect(bankflaeche(tisch({ massstab: 0.5 }))).toEqual(halb);
    expect(bankflaeche(tisch({ massstab: 0.5, spiegeln: true }))).toEqual({ ...halb, x: 384 });
  });
  it("ohne Bankfläche oder gedreht: kein Sitz", () => {
    expect(bankflaeche(tisch({}, false))).toBeNull();
    expect(bankflaeche(tisch({ drehung: 90 }))).toBeNull();
    expect(sitzmoebelAus([tisch({}, false)], KACHEL)).toEqual([]);
  });
});
