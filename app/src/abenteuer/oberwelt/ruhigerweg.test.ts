/**
 * Tests zum ruhigen Weg (ruhigerweg.ts): kürzeste Länge, wenigste Richtungswechsel, gesperrter
 * Start, Schrittabfrage, kein Weg.
 */
import { describe, expect, it } from "vitest";
import { ruhigerWeg } from "./ruhigerweg";

type Ort = { readonly x: number; readonly y: number };

/** Zahl der Richtungswechsel eines Wegs ab dem Start. */
function wechsel(start: Ort, weg: readonly Ort[]): number {
  let zahl = 0;
  let vorher: string | null = null;
  let p = start;
  for (const f of weg) {
    const r = `${f.x - p.x},${f.y - p.y}`;
    if (vorher !== null && r !== vorher) zahl += 1;
    vorher = r;
    p = f;
  }
  return zahl;
}

describe("ruhiger Weg", () => {
  it("nimmt auf freier Fläche einen Knick statt einer Treppe", () => {
    const frei = (x: number, y: number) => x >= 0 && y >= 0 && x < 6 && y < 6;
    const weg = ruhigerWeg({ x: 0, y: 0 }, [{ x: 4, y: 4 }], frei, 1000);
    expect(weg).toHaveLength(8);
    expect(wechsel({ x: 0, y: 0 }, weg ?? [])).toBe(1);
  });

  it("umgeht ein Hindernis mit so wenigen Knicken wie möglich (Pfeiler mitten im Gang)", () => {
    // Gang 7 × 3, Pfeiler auf (3, 1): von (0, 1) nach (6, 1) über eine der Seitenreihen.
    const frei = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < 7 && y < 3 && !(x === 3 && y === 1);
    const weg = ruhigerWeg({ x: 0, y: 1 }, [{ x: 6, y: 1 }], frei, 1000) ?? [];
    expect(weg).toHaveLength(8);
    expect(weg.some((f) => f.x === 3 && f.y === 1)).toBe(false);
    expect(wechsel({ x: 0, y: 1 }, weg)).toBe(2);
  });

  it("ist leer am Ziel, null ohne Weg, verlässt einen gesperrten Start", () => {
    const frei = Object.assign((x: number, y: number) => x > 0 && x < 4 && y === 0, {
      schritt: (von: Ort) => von.x !== 0,
    });
    expect(ruhigerWeg({ x: 2, y: 0 }, [{ x: 2, y: 0 }], frei, 100)).toEqual([]);
    expect(ruhigerWeg({ x: 1, y: 0 }, [{ x: 9, y: 9 }], frei, 100)).toBeNull();
    expect(ruhigerWeg({ x: 0, y: 0 }, [{ x: 3, y: 0 }], frei, 100)).toEqual([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
    ]);
  });

  it("achtet die Schrittabfrage (kein Schritt über ein Geländer)", () => {
    const frei = Object.assign((x: number, y: number) => x >= 0 && y >= 0 && x < 3 && y < 2, {
      schritt: (von: Ort, nach: Ort) => !(von.y !== nach.y && von.x < 2),
    });
    const weg = ruhigerWeg({ x: 0, y: 0 }, [{ x: 0, y: 1 }], frei, 100);
    expect(weg).toEqual([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ]);
  });
});
