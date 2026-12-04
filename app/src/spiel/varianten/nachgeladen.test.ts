/**
 * Tests der nachgeladenen Varianten (spiel/varianten/alle.ts, 4.12.2026): Die Sonderformen des
 * Abenteuers sind beim Start nur als Kennung bekannt und melden sich beim Laden des Spiels an.
 */
import { describe, expect, it } from "vitest";
import { bekannteVariante, ladeSpielvarianten, NACHGELADENE_VARIANTEN, varianteVon } from "./alle";

describe("Varianten des Abenteuers", () => {
  it("behält die Kennungen der Sonderformen schon vor dem Laden", () => {
    expect(bekannteVariante("tandem")).toBe(true);
    expect(bekannteVariante("dreischach")).toBe(true);
    expect(bekannteVariante("gibtsnicht")).toBe(false);
  });

  it("meldet beim Laden genau die angekündigten Sonderformen an", async () => {
    await ladeSpielvarianten();
    const { SONDERFORMEN } = await import("../../abenteuer/varianten/sonderformen");
    expect(SONDERFORMEN.map((v) => v.kennung)).toEqual(NACHGELADENE_VARIANTEN);
    for (const kennung of NACHGELADENE_VARIANTEN) expect(varianteVon(kennung)).toBeDefined();
  });
});
