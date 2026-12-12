/**
 * Tests der Spurlage (fahrbahn.ts, Wunsch des Autors 12.12.2026): Radunterkante je Richtung gegen
 * Mittelstrich und Bordstein der Fahrbahn, für Pkw und Bus; senkrecht mitten in der Spur; ohne
 * Fahrbahn die Unterkante der Routenreihe.
 */
import { describe, expect, it } from "vitest";
import { liesFahrbahnen, spurlage, UEBER_BORD_PX, UEBER_MITTE_PX, type Fahrbahn } from "./fahrbahn";
import { SPALTEN, type Fahrzeugangabe, type Fahrzeugbild } from "./fahrzeugbogen";
import type { Lage } from "./verkehrsroute";

const K = 16;
/** Maple Falls, Hauptstraße: Reihen 25 bis 27, Mittelstrich auf Reihe 26 (Kartenbau). */
const MAPLE: Fahrbahn = { a: "w", von: 5, bis: 63, oben: 400, unten: 448, linie: 424 };
const SENKRECHT: Fahrbahn = { a: "s", von: 20, bis: 28, links: 688, rechts: 736, linie: 712 };
const angabe = (zelle: number, unten: number): Fahrzeugangabe => ({
  zelle,
  fahrbilder: 6,
  fps: 10,
  mitte: [zelle / 2, zelle / 2],
  unten: Object.fromEntries(SPALTEN.map((h) => [h, unten])),
  laenge: { O: 63 },
});
const PKW: Fahrzeugbild = { adresse: "", angabe: angabe(80, 59) };
const BUS: Fahrzeugbild = { adresse: "", angabe: angabe(144, 120) };
const lage = (x: number, y: number, richtung: Lage["richtung"], winkel: number): Lage => ({
  x,
  y,
  richtung,
  winkel,
});
/** Radunterkante im Bild: Bildmitte plus Abstand Mitte bis Unterkante. */
const rad = (b: Fahrzeugbild, l: Lage, f: readonly Fahrbahn[]) => {
  const s = spurlage(b, l, K, f);
  return s.y + (b.angabe.unten.O ?? 0) - b.angabe.mitte[1];
};

describe("Spurlage", () => {
  it("hintere Spur: Räder knapp über dem Mittelstrich, Pkw und Bus", () => {
    for (const b of [PKW, BUS]) {
      const r = rad(b, lage(30, 25, "links", Math.PI), [MAPLE]);
      expect(r).toBe(MAPLE.linie - UEBER_MITTE_PX);
      expect(r).toBeLessThan(MAPLE.linie);
    }
  });
  it("vordere Spur: Räder knapp über dem unteren Bordstein, nie darauf", () => {
    for (const b of [PKW, BUS]) {
      const r = rad(b, lage(30, 27, "rechts", 0), [MAPLE]);
      expect(r).toBe((MAPLE.unten ?? 0) - UEBER_BORD_PX);
      expect(r).toBeLessThan(MAPLE.unten ?? 0);
    }
  });
  it("senkrecht: Wagenmitte in der Mitte seiner Spur zwischen Bordstein und Mittelstrich", () => {
    expect(spurlage(PKW, lage(43, 24, "unten", Math.PI / 2), K, [SENKRECHT]).x).toBe(700);
    expect(spurlage(PKW, lage(45, 24, "oben", -Math.PI / 2), K, [SENKRECHT]).x).toBe(724);
  });
  it("ohne Fahrbahn und im Bogen: Räder auf der Unterkante der Routenreihe", () => {
    expect(rad(PKW, lage(30, 25, "links", Math.PI), [])).toBe(26 * K);
    expect(rad(PKW, lage(30, 25, "linksOben", (-3 * Math.PI) / 4), [MAPLE])).toBe(26 * K);
  });
  it("liest die Karteneigenschaft fahrbahnen; kaputtes JSON ergibt keine", () => {
    const karte = { properties: [{ name: "fahrbahnen", value: JSON.stringify([MAPLE]) }] };
    expect(liesFahrbahnen(karte)).toEqual([MAPLE]);
    expect(liesFahrbahnen({ properties: [{ name: "fahrbahnen", value: "[" }] })).toEqual([]);
  });
});
