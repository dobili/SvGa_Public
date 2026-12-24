/** Bank an einem Tisch (tischbank.ts): Lage, Maßstab, Spiegelung und Vordergrund für Eli in Riverton. */
import { describe, expect, it } from "vitest";
import type { Moebel } from "./moebel";
import { moebellage } from "./moebellage";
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
  it("Eli auf (51, 48): der verkleinerte Picknicktisch aus der Karte trägt ihn auf seiner Bank", () => {
    const roh = { quelle: "p.png", breite: 32, hoehe: 32, art: "tisch", sitzbank: [0, 21, 32, 8] };
    const karte = { x: 803, y: 758, properties: [{ name: "massstab", value: 0.8 }] };
    const picknick = moebellage("rvPicknicktisch", roh as never, karte) as unknown as Moebel;
    const flaeche = bankflaeche(picknick);
    expect(flaeche?.x).toBeCloseTo(803);
    expect(flaeche?.y).toBeCloseTo(774.8);
    expect(flaeche?.breite).toBeCloseTo(25.6);
    const lage = sitzlageAuf(sitzmoebelAus([picknick], KACHEL), { x: 51, y: 48 }, KACHEL, "oben");
    expect(lage).toMatchObject({ dx: -2, dy: -3, moebel: "rvPicknicktisch@803,758" });
  });
  it("gespiegelt liegt die Bank auf der anderen Seite", () => {
    expect(bankflaeche(tisch({ spiegeln: true }))).toEqual({
      x: 376,
      y: 838,
      breite: 29,
      hoehe: 8,
    });
  });
  it("ohne Bankfläche oder gedreht: kein Sitz", () => {
    expect(bankflaeche(tisch({}, false))).toBeNull();
    expect(bankflaeche(tisch({ drehung: 90 }))).toBeNull();
    expect(sitzmoebelAus([tisch({}, false)], KACHEL)).toEqual([]);
  });
});
