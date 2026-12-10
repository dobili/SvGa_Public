/**
 * Tests der Echtzeit in Bully-Partien (echtzeit.ts): nur Bully-Partien mit Uhr warten, und nur
 * den Rest der Bedenkzeit nach der Rechenzeit der Engine.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Partie } from "../../../spiel/partie";
import { inEchtzeit, restwarteMs, warteEchtzeit } from "./echtzeit";

const UHR = { grundMs: 180_000, zusatzMs: 0 };

function partieMit(flaggen: boolean, uhr: typeof UHR | null): Partie {
  return {
    einstellung: { uhr, abenteuer: flaggen ? { flaggen: true } : undefined },
  } as unknown as Partie;
}

afterEach(() => vi.useRealTimers());

describe("Echtzeit der Bots", () => {
  it("gilt nur für Bully-Partien mit Uhr", () => {
    expect(inEchtzeit(partieMit(true, UHR))).toBe(true);
    expect(inEchtzeit(partieMit(false, UHR))).toBe(false);
    expect(inEchtzeit(partieMit(true, null))).toBe(false);
  });

  it("wartet nur den Rest nach der Rechenzeit, nie negativ", () => {
    expect(restwarteMs(2400, 1000, 1900)).toBe(1500);
    expect(restwarteMs(2400, 1000, 4000)).toBe(0);
  });

  it("wartet in der Bully-Partie, sonst nicht", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(10_000);
    let fertig = false;
    void warteEchtzeit(partieMit(true, UHR), 2000, 10_000).then(() => (fertig = true));
    await vi.advanceTimersByTimeAsync(1999);
    expect(fertig).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(fertig).toBe(true);
    let ohne = false;
    void warteEchtzeit(partieMit(false, UHR), 2000, 10_000).then(() => (ohne = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(ohne).toBe(true);
  });
});
