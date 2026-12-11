/**
 * Tests für einstiege.ts, faehrtFort: Bus und Zug in einen anderen Ort fasst der Durchlauf beim
 * Umsehen nicht an (Desert Springs nach Port Delacroix, 11.12.2026).
 */
import { describe, expect, it } from "vitest";
import { faehrtFort } from "./einstiege";

describe("faehrtFort", () => {
  it("Bahnhof Desert Springs und Bus in Cedar Creek fahren fort", () => {
    expect(faehrtFort("desertSprings", "desert-springs-aussen.bahnhof")).toBe(true);
    expect(faehrtFort("cedarCreek", "cedar-creek-aussen.bus_zurueck")).toBe(true);
  });
  it("Kreidebrett und Dinge ohne Dialog fahren nicht fort", () => {
    expect(faehrtFort("mapleFalls", "ansehen-maple-falls.kreidebrett")).toBe(false);
    expect(faehrtFort("mapleFalls", undefined)).toBe(false);
  });
});
