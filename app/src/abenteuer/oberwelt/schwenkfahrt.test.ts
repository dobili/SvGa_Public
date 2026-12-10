/** Tests der Schwenkfahrt (oberwelt/schwenkfahrt.ts): Höchstzeit, damit keine Zeile leer bleibt. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { FAHRT_HOECHSTENS_MS, setzeFahrt } from "./schwenkfahrt";

describe("setzeFahrt", () => {
  afterEach(() => {
    setzeFahrt(false);
    vi.useRealTimers();
  });

  it("springt nach der Höchstzeit ans Ziel und gibt die Zeile frei", () => {
    vi.useFakeTimers();
    const sprung = vi.fn();
    setzeFahrt(true, sprung);
    vi.advanceTimersByTime(FAHRT_HOECHSTENS_MS - 1);
    expect(sprung).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(sprung).toHaveBeenCalledTimes(1);
  });

  it("eine beendete Fahrt springt nicht mehr", () => {
    vi.useFakeTimers();
    const sprung = vi.fn();
    setzeFahrt(true, sprung);
    setzeFahrt(false);
    vi.advanceTimersByTime(FAHRT_HOECHSTENS_MS * 2);
    expect(sprung).not.toHaveBeenCalled();
  });
});
