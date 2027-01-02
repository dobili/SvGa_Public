/**
 * Tests zu sitzbeine.ts: Knie und Füße liegen unter der Tischplatte (Befund des Autors, 2.1.2027).
 */
import { describe, expect, it } from "vitest";
import { ausschnittImRahmen, beinrahmen } from "./sitzbeine";

describe("beinrahmen", () => {
  const sichtbar = { x: 8, y: 1, breite: 17, hoehe: 30 };
  it("Blick rechts: von der Kniekehle nach vorn, vom Knie bis zur Sohle", () => {
    expect(beinrahmen(sichtbar, { gesaess: 26, knie: 18 }, "rechts")).toEqual({
      x: 18,
      y: 23,
      breite: 7,
      hoehe: 8,
    });
  });
  it("Blick links: bis zur Kniekehle", () => {
    expect(beinrahmen(sichtbar, { gesaess: 26, knie: 14 }, "links")).toEqual({
      x: 8,
      y: 23,
      breite: 6,
      hoehe: 8,
    });
  });
});

describe("ausschnittImRahmen", () => {
  const beine = { x: 10, y: 10, breite: 8, hoehe: 6 };
  const tisch = { x: 14, y: 0, breite: 32, hoehe: 32 };
  it("nur die Überschneidung, im Rahmen des Tischs", () => {
    expect(ausschnittImRahmen(beine, tisch, 32, false)).toEqual({
      x: 0,
      y: 10,
      breite: 4,
      hoehe: 6,
    });
  });
  it("feines Bild: doppelte Pixel; gespiegelt von rechts", () => {
    expect(ausschnittImRahmen(beine, tisch, 64, false)).toEqual({
      x: 0,
      y: 20,
      breite: 8,
      hoehe: 12,
    });
    expect(ausschnittImRahmen(beine, tisch, 32, true)).toEqual({
      x: 28,
      y: 10,
      breite: 4,
      hoehe: 6,
    });
  });
  it("kein Tisch unter den Beinen → null", () => {
    expect(ausschnittImRahmen(beine, { ...tisch, x: 40 }, 32, false)).toBeNull();
  });
});
