/**
 * Tests für fahrzeugpassung.ts (Befunde des Autors 12.12.2026: Bus breiter als seine Spur;
 * 19.12.2026: Fahrzeuge zu klein): schmalste Spur der Karte und der Route, Dichte so groß wie die
 * Spur erlaubt, höchstens echte Größe.
 */
import { describe, expect, it } from "vitest";
import type { Fahrbahn } from "./fahrbahn";
import type { Fahrzeugangabe } from "./fahrzeugbogen";
import {
  echteLaenge,
  NORMALE_SPUR,
  passendeDichte,
  PIXEL_JE_METER,
  RAND,
  schmalsteSpur,
  spurDerRoute,
  spurfrei,
} from "./fahrzeugpassung";

const KACHEL = 16;
/** Pkw wie pkw_grey (S3): 63 Bildpunkte lang, Dichte 1,5. */
const PKW: Fahrzeugangabe = {
  zelle: 80,
  fahrbilder: 6,
  fps: 10,
  mitte: [40, 40],
  unten: {},
  laenge: { O: 63, N: 58 },
  dichte: 1.5,
};
const STRASSE: Fahrbahn = { a: "w", von: 0, bis: 149, oben: 240, unten: 288, linie: 264 };
const SCHMAL: Fahrbahn = { a: "s", von: 3, bis: 20, links: 96, rechts: 128, linie: 112 };

describe("Fahrzeuge so groß wie die Spur erlaubt", () => {
  it("schmalste Spur der Karte: Straßenbreite durch 2, waagrecht und senkrecht", () => {
    expect(schmalsteSpur([STRASSE])).toBe(24);
    expect(schmalsteSpur([STRASSE, SCHMAL])).toBe(16);
    expect(schmalsteSpur([])).toBeNull();
  });

  it("eine Route auf der breiten Straße richtet sich nicht nach dem schmalen Weg daneben", () => {
    const breit: Fahrbahn = { a: "w", von: 0, bis: 149, oben: 400, unten: 464, linie: 432 };
    const route = {
      punkte: [
        { x: 0, y: 26 },
        { x: 40, y: 26 },
      ],
    };
    expect(spurDerRoute(route, [breit, SCHMAL], KACHEL)).toBe(32);
  });

  it("schmaler als eine normale Straße wird kein Fahrzeug (Landstraße: halb über das Gras)", () => {
    const quer = {
      punkte: [
        { x: 6, y: 4 },
        { x: 6, y: 19 },
      ],
    };
    expect(spurDerRoute(quer, [STRASSE, SCHMAL], KACHEL)).toBe(NORMALE_SPUR);
    const platz = {
      punkte: [
        { x: 60, y: 2 },
        { x: 70, y: 2 },
      ],
    };
    expect(spurDerRoute(platz, [SCHMAL], KACHEL)).toBe(NORMALE_SPUR);
  });

  it("Bus füllt die Spur mit Luft: Breite von oben gleich Spur weniger Rand", () => {
    expect(32 / passendeDichte(PKW, "bus_2", 32, 24)).toBeCloseTo(24 - RAND);
    expect(32 / passendeDichte(PKW, "lastwagen", 32, 16)).toBeCloseTo(16 - RAND);
  });

  it("Bus wird auf breiter Straße größer, aber nie größer als echt", () => {
    const breit = passendeDichte({ ...PKW, laenge: { O: 90 } }, "bus_2", 32, 400);
    expect(90 / breit).toBeCloseTo(12 * PIXEL_JE_METER);
  });

  it("Pkw, Pickup und Wohnmobil fahren in echter Größe, auch über die Spur (Wahl des Autors)", () => {
    expect(63 / passendeDichte(PKW, "pkw_grey", 32, 24)).toBeCloseTo(4.5 * PIXEL_JE_METER);
    expect(63 / passendeDichte(PKW, "pkw_grey", 32, 16)).toBeCloseTo(4.5 * PIXEL_JE_METER);
    expect(spurfrei("pickup")).toBe(true);
    expect(spurfrei("wohnmobil")).toBe(true);
    expect(spurfrei("bus_1")).toBe(false);
    expect(spurfrei("fernbus")).toBe(false);
  });

  it("kennt die echten Längen nach dem Bildnamen", () => {
    expect(echteLaenge("bus_3")).toBe(12);
    expect(echteLaenge("fernbus")).toBe(13);
    expect(echteLaenge("pkw_red")).toBe(4.5);
  });

  it("ohne Platz oder Breite bleibt die eigene Dichte", () => {
    expect(passendeDichte(PKW, "bus_2", 32, 0)).toBe(1.5);
    expect(passendeDichte(PKW, "bus_2", 0, 24)).toBe(1.5);
  });
});
