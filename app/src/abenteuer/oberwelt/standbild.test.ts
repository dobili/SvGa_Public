/**
 * Tests der Standbilder (standbild.ts, Vorschlag von S1 12.12.2026): gemalte Fahrzeuge am Halt
 * einer Story-Route werden gefunden, alles andere bleibt stehen.
 */
import { describe, expect, it } from "vitest";
import type { Moebel } from "./moebel";
import { standbilder } from "./standbild";
import type { Route } from "./verkehrsroute";

const K = 16;
const moebel = (name: string, x: number, y: number, art?: string): Moebel => ({
  name,
  x: x * K,
  y: y * K,
  angabe: { quelle: "", breite: 4 * K, hoehe: 3 * K, ...(art ? { art } : {}) },
  adresse: "",
  schluessel: "",
});
const route = (name: string, halt: Route["halt"], story: boolean): Route => ({
  name,
  art: "fernbus",
  punkte: [
    { x: 84, y: 29 },
    { x: -4, y: 29 },
  ],
  radien: [0, 0],
  dichte: "stadt",
  takt: [60, 120],
  hoechstens: 1,
  tempo: 4,
  bilder: [],
  halt,
  wenn: null,
  gegen: 0,
  story,
});

describe("Stehende Fahrzeugbilder am Halt", () => {
  const karte = [
    moebel("iw12BusRechts", 11, 26), // Bild 11..15 × 26..29, Halt (13,29) darin
    moebel("pkwParkend", 18, 26, "fahrzeug"), // Bildrand 4,5 Felder vom Halt: zu weit
    moebel("bank", 12, 25), // kein Fahrzeug
    moebel("mfBushaltestelle", 10, 27), // heißt nur nach Bus, bleibt stehen
    moebel("fz11LkwRechts", 15, 31), // 2 Felder neben dem Halt
  ];
  it("Busse und Lkw bis 3 Felder am Halt einer Story-Route", () => {
    const liste = standbilder(karte, [route("fernbus", { x: 13, y: 29 }, true)], K);
    expect(liste.map((s) => s.schluessel)).toEqual([
      `iw12BusRechts@${11 * K},${26 * K}`,
      `fz11LkwRechts@${15 * K},${31 * K}`,
    ]);
    expect(liste.every((s) => s.route === "fernbus")).toBe(true);
  });
  it("Taktverkehr und Routen ohne Halt blenden nichts aus", () => {
    expect(standbilder(karte, [route("takt", { x: 13, y: 29 }, false)], K)).toEqual([]);
    expect(standbilder(karte, [route("ohne", null, true)], K)).toEqual([]);
  });
});
