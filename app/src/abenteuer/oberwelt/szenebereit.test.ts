/**
 * Tests für wennSzeneBereit (szenebereit.ts; Spieltest 0.3.181, Glasbrücke): Eine Dialogzeile mit
 * `#stelle` wartet, bis die Szene der neuen Karte steht, sonst traf sie die alte.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { wennSzeneBereit, type Spielregistry } from "./szenebereit";

/** Ein Spiel mit Registry wie Phaser (get, set mit changedata-Ereignis). */
function spielMit(bereit: boolean | undefined) {
  const werte = new Map<string, unknown>([["szeneBereit", bereit]]);
  const hoerer = new Map<string, ((p: unknown, w: unknown) => void)[]>();
  const registry = {
    get: (k: string) => werte.get(k),
    set: (k: string, w: unknown) => {
      werte.set(k, w);
      for (const h of [...(hoerer.get(`changedata-${k}`) ?? [])]) h(null, w);
    },
    events: {
      on: (e: string, h: (p: unknown, w: unknown) => void) =>
        hoerer.set(e, [...(hoerer.get(e) ?? []), h]),
      off: (e: string, h: (p: unknown, w: unknown) => void) =>
        hoerer.set(
          e,
          (hoerer.get(e) ?? []).filter((x) => x !== h),
        ),
    },
  };
  return { registry: registry as Spielregistry["registry"] & typeof registry };
}

describe("wennSzeneBereit", () => {
  afterEach(() => vi.useRealTimers());

  it("läuft sofort, wenn die Szene steht oder es kein Spiel gibt", () => {
    const tu = vi.fn();
    expect(wennSzeneBereit(spielMit(true), tu)).toBe(true);
    expect(wennSzeneBereit(null, tu)).toBe(true);
    expect(tu).toHaveBeenCalledTimes(2);
  });

  it("wartet auf create der neuen Szene und läuft dann genau einmal", () => {
    const spiel = spielMit(false);
    const tu = vi.fn();
    expect(wennSzeneBereit(spiel, tu)).toBe(false);
    expect(tu).not.toHaveBeenCalled();
    spiel.registry.set("szeneBereit", true);
    spiel.registry.set("szeneBereit", true);
    expect(tu).toHaveBeenCalledTimes(1);
  });

  it("läuft nach der Frist auch ohne Szene (Aufbau abgebrochen)", () => {
    vi.useFakeTimers();
    const tu = vi.fn();
    wennSzeneBereit(spielMit(false), tu);
    vi.advanceTimersByTime(8000);
    expect(tu).toHaveBeenCalledTimes(1);
  });
});
