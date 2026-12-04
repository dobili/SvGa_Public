/**
 * Tests der Hilfen für das Nachladen beim Update (sw/nachladen.ts): Das install-Ereignis hängt nie
 * länger als die Frist, und eine abgelöste Fassung erkennt sich selbst (Prüfbericht PWA, 4.12.2026).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { mitFrist, NACHLADEN_FRIST_MS, wirdAbgeloest } from "./nachladen";

afterEach(() => {
  vi.useRealTimers();
});

describe("Frist für das Nachladen", () => {
  it("meldet rechtzeitig fertige Arbeit", async () => {
    expect(await mitFrist(Promise.resolve(), NACHLADEN_FRIST_MS)).toBe(true);
  });

  it("gibt eine hängende Arbeit nach der Frist auf", async () => {
    vi.useFakeTimers();
    const ergebnis = mitFrist(new Promise(() => undefined), NACHLADEN_FRIST_MS);
    await vi.advanceTimersByTimeAsync(NACHLADEN_FRIST_MS);
    expect(await ergebnis).toBe(false);
  });

  it("reicht einen Fehler der Arbeit weiter", async () => {
    await expect(mitFrist(Promise.reject(new Error("kein Netz")), 10)).rejects.toThrow("kein Netz");
  });
});

describe("Abgelöste Fassung", () => {
  it("erkennt eine wartende oder installierende neuere Fassung", () => {
    expect(wirdAbgeloest({ installing: null, waiting: null })).toBe(false);
    expect(wirdAbgeloest({ installing: null, waiting: {} })).toBe(true);
    expect(wirdAbgeloest({ installing: {}, waiting: null })).toBe(true);
  });
});
