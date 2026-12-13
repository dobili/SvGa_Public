/**
 * Tests für fahrzeugpassung.ts (Befund des Autors 12.12.2026 abends: Bus breiter als seine Spur):
 * schmalste Spur der Karte, passende Dichte, eigene Dichte bleibt, wenn der Bogen schon passt.
 */
import { describe, expect, it } from "vitest";
import type { Fahrbahn } from "./fahrbahn";
import type { Fahrzeugangabe } from "./fahrzeugbogen";
import { passendeDichte, RAND, schmalsteSpur } from "./fahrzeugpassung";

const BUS: Fahrzeugangabe = {
  zelle: 144,
  fahrbilder: 6,
  fps: 10,
  mitte: [72, 72],
  unten: {},
  laenge: {},
};
const STRASSE: Fahrbahn = { a: "w", von: 0, bis: 149, oben: 240, unten: 288, linie: 264 };
const SCHMAL: Fahrbahn = { a: "s", von: 3, bis: 20, links: 96, rechts: 128, linie: 112 };

describe("Fahrzeuge passen in ihre Spur", () => {
  it("schmalste Spur: Straßenbreite durch 2, waagrecht und senkrecht", () => {
    expect(schmalsteSpur([STRASSE])).toBe(24);
    expect(schmalsteSpur([STRASSE, SCHMAL])).toBe(16);
    expect(schmalsteSpur([])).toBeNull();
  });

  it("Bus 41 und Pkw 32 Bildpunkte breit: Dichte, mit der sie Luft in der Spur haben", () => {
    const bus = passendeDichte(BUS, 41, 24);
    expect(41 / bus).toBeCloseTo(24 - RAND);
    expect(32 / passendeDichte(BUS, 32, 24)).toBeLessThanOrEqual(24 - RAND);
    expect(32 / passendeDichte(BUS, 32, 16)).toBeLessThanOrEqual(16 - RAND);
  });

  it("ein Bogen, der schon passt, behält seine Dichte (auch Züge mit Dichte 2)", () => {
    expect(passendeDichte(BUS, 20, 24)).toBe(1);
    expect(passendeDichte({ ...BUS, dichte: 2 }, 40, 24)).toBe(2);
    expect(passendeDichte(BUS, 41, 0)).toBe(1);
  });
});
