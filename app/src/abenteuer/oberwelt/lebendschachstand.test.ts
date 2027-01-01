/** Tests, wo Figuren auf dem Rasenbrett stehen (lebendschachstand.ts, Befund 32 des Autors, 1.1.2027). */
import { describe, expect, it } from "vitest";
import { brettfeld, feldmitte, fusspunkt, getroffen, nahAm, standpunkt } from "./lebendschachstand";

const K = 16;
const F4 = { x: 14, y: 92 };

describe("Stand auf dem Rasenbrett", () => {
  it("die Füße stehen auf der Feldmitte, und das Feld unter ihnen ist dasselbe", () => {
    const p = standpunkt(F4, K);
    expect(fusspunkt(p)).toEqual(feldmitte(F4, K));
    expect(brettfeld(p, K)).toEqual(F4);
    // Auch wer wie sonst mit den Füßen am unteren Rand steht, steht auf diesem Feld.
    expect(brettfeld(feldmitte(F4, K), K)).toEqual(F4);
  });

  it("fängt den Helden knapp vor dem Feld, nicht von der Mitte des Nachbarfelds", () => {
    const p = standpunkt(F4, K);
    expect(nahAm({ x: p.x + 11, y: p.y }, F4, K)).toBe(true);
    expect(nahAm(standpunkt({ x: 15, y: 92 }, K), F4, K)).toBe(false);
    expect(nahAm(standpunkt({ x: 15, y: 91 }, K), F4, K)).toBe(false);
  });

  it("ein Tipp trifft das Feld und die Figur darauf, nicht das Nachbarfeld", () => {
    const m = feldmitte(F4, K);
    expect(getroffen(m, F4, K)).toBe(true);
    expect(getroffen({ x: m.x, y: m.y - 14 }, F4, K)).toBe(true);
    expect(getroffen({ x: m.x + K, y: m.y }, F4, K)).toBe(false);
    expect(getroffen({ x: m.x, y: m.y + K }, F4, K)).toBe(false);
  });
});
