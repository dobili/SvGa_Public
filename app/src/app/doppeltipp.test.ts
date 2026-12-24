/** Prüft den Schutz vor verirrten Doppeltipps (doppeltipp.ts). */
import { describe, expect, it } from "vitest";
import { istVerirrt, type Tipp } from "./doppeltipp";

const tipp = (zeit: number, da: boolean, x = 180): Tipp => ({
  x,
  y: 600,
  zeit,
  knopfNochDa: () => da,
});

describe("istVerirrt", () => {
  it("verwirft den zweiten Tipp, wenn der erste Knopf verschwunden ist", () => {
    expect(istVerirrt(tipp(0, false), tipp(150, true))).toBe(true);
  });
  it("lässt schnelles Tippen auf denselben Knopf zu", () => {
    expect(istVerirrt(tipp(0, true), tipp(150, true))).toBe(false);
  });
  it("lässt spätere Tipps und andere Stellen zu", () => {
    expect(istVerirrt(tipp(0, false), tipp(600, true))).toBe(false);
    expect(istVerirrt(tipp(0, false), tipp(150, true, 300))).toBe(false);
    expect(istVerirrt(null, tipp(0, true))).toBe(false);
  });
});
