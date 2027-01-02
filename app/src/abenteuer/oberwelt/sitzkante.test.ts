/**
 * Tests zu sitzkante.ts: Gesäßlinie, Vorderkante und Knieabstand (Befunde des Autors, 2.1.2027).
 */
import { describe, expect, it } from "vitest";
import { gesaesslinie, knieabstand, vorderkante } from "./sitzkante";

const STUHL = { y: 118, hoehe: 21 };

describe("gesaesslinie", () => {
  it("von der Seite und von hinten, nicht zum Betrachter", () => {
    const sitz = { blick: "rechts", sitzlinie: 0.5 };
    expect(gesaesslinie(STUHL, sitz, 144)).toBe(118 + 10.5 - 144);
    expect(gesaesslinie(STUHL, sitz, 144, "oben")).toBe(118 + 10.5 - 144);
    expect(gesaesslinie(STUHL, sitz, 144, "unten")).toBeUndefined();
    expect(gesaesslinie(STUHL, { blick: "rechts" }, 144)).toBeUndefined();
  });
});

describe("vorderkante", () => {
  it("rechts und links von der Feldmitte, sonst keine", () => {
    expect(vorderkante({ x: 50, breite: 13 }, 56, "rechts")).toBe(7);
    expect(vorderkante({ x: 50, breite: 13 }, 56, "links")).toBe(-6);
    expect(vorderkante({ x: 50, breite: 13 }, 56, "oben")).toBeUndefined();
  });
});

describe("knieabstand", () => {
  it("langer Oberschenkel: Kniekehle an der Kante, Beine vor der Sitzfläche", () => {
    expect(knieabstand(9, 8 / 9)).toBe(0);
  });
  it("langes Kleid: so weit zurück, dass der Körper aufliegt", () => {
    expect(knieabstand(4, 8 / 9)).toBeCloseTo(6 - 32 / 9);
  });
  it("im Sessel bis zum Rand des Polsters", () => {
    expect(knieabstand(9, 8 / 9, true)).toBe(2);
  });
});
