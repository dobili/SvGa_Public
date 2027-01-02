/**
 * Tests zu sitzgesaess.ts und zur Lage in figurensitz.ts: Das Gesäß liegt auf der Sitzfläche, drinnen
 * wie draußen (Befund des Autors, 2.1.2027). Dieselben Zahlen prüft test_abenteuer_sitzgesaess.py.
 */
import { describe, expect, it } from "vitest";
import { ABSTAND_VORGABE, gesaessunterkante, kniekehle, schenkellaenge } from "./sitzgesaess";

/** RGBA-Pixel aus Zeichen: „#“ deckt. */
function pixel(zeilen: readonly string[]): number[] {
  return zeilen.flatMap((z) => [...z].flatMap((c) => [0, 0, 0, c === "#" ? 255 : 0]));
}

// Sitzende mit Blick rechts: Rücken links, Unterschenkel rechts, Haare hinten (Spalte 0) höher.
const RECHTS = [
  "####....",
  "####....",
  ".###....",
  ".######.",
  ".######.",
  ".....##.",
  ".....##.",
  ".....##.",
  ".....###",
];

describe("gesaessunterkante", () => {
  it("von der Seite: unter dem Rumpf, hinter den Unterschenkeln", () => {
    expect(gesaessunterkante(pixel(RECHTS), 8, 9, "rechts")).toBe(5);
  });
  it("Blick links: gespiegelt dasselbe", () => {
    const links = RECHTS.map((z) => [...z].reverse().join(""));
    expect(gesaessunterkante(pixel(links), 8, 9, "links")).toBe(5);
  });
  it("von hinten: Vorgabe über der Sohle", () => {
    expect(gesaessunterkante(pixel(RECHTS), 8, 9, "oben")).toBe(9 - ABSTAND_VORGABE);
  });
  it("ohne herabhängende Beine die Vorgabe, leeres Bild null", () => {
    expect(gesaessunterkante(pixel(["##", "##"]), 2, 2, "rechts")).toBe(2 - ABSTAND_VORGABE);
    expect(gesaessunterkante(pixel(["..", ".."]), 2, 2, "rechts")).toBeNull();
  });
});

describe("kniekehle und schenkellaenge", () => {
  const gespiegelt = RECHTS.map((z) => [...z].reverse().join(""));
  it("Blick rechts: erste Spalte des Unterschenkels; Oberschenkel ab dem Gesäß", () => {
    expect(kniekehle(pixel(RECHTS), 8, 9, "rechts")).toBe(5);
    expect(schenkellaenge(pixel(RECHTS), 8, 9, "rechts")).toBe(5);
  });
  it("Blick links: rechte Kante des Unterschenkels", () => {
    expect(kniekehle(pixel(gespiegelt), 8, 9, "links")).toBe(3);
    expect(schenkellaenge(pixel(gespiegelt), 8, 9, "links")).toBe(5);
  });
  it("von hinten keine Kniekehle", () => {
    expect(kniekehle(pixel(RECHTS), 8, 9, "oben")).toBeNull();
    expect(schenkellaenge(pixel(RECHTS), 8, 9, "oben")).toBeNull();
  });
});
