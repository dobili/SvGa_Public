/**
 * Tests der Glockenschläge nach der Spieluhr (glockenschlag.ts, Spieltest Akt 1, 7.12.2026):
 * Die Turmuhr von Cedar Creek schlägt so oft, wie die Uhr zeigt, nicht mehr mit fester Zahl.
 */
import { afterEach, describe, expect, it } from "vitest";
import { schlaegeFuerZeile, schlaegeZurStunde, setzeSpielminutenquelle } from "./glockenschlag";

const MINUTEN_JE_STUNDE = 60;

describe("Glockenschläge", () => {
  afterEach(() => setzeSpielminutenquelle(null));

  it("zählt die Stunde auf dem Zifferblatt", () => {
    expect(schlaegeZurStunde(16)).toBe(4);
    expect(schlaegeZurStunde(12)).toBe(12);
    expect(schlaegeZurStunde(0)).toBe(12);
    expect(schlaegeZurStunde(7)).toBe(7);
  });

  it("schlägt nach der laufenden Uhr, ohne Uhr einmal", () => {
    expect(schlaegeFuerZeile({ klang: "turmuhr" })).toBe(1);
    setzeSpielminutenquelle(() => 19 * MINUTEN_JE_STUNDE + 10);
    expect(schlaegeFuerZeile({ klang: "turmuhr" })).toBe(7);
  });

  it("nimmt die Uhr, die dieselbe Zeile stellt", () => {
    setzeSpielminutenquelle(() => 8 * MINUTEN_JE_STUNDE);
    expect(schlaegeFuerZeile({ klang: "turmuhr", uhr: "12" })).toBe(12);
    expect(schlaegeFuerZeile({ klang: "turmuhr", uhr: "abend" })).toBe(7);
  });
});
