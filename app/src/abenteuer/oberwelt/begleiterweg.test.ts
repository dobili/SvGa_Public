/**
 * Test zu den geführten Wegen der Begleiter (begleiterweg.ts, schrittZurueck): Ambrose tritt zum
 * Abschied einen Schritt vom Helden zurück (Spieltest S5, strenge Prüfung Akt 4, 9.12.2026).
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));
const { schrittZurueck } = await import("./begleiterweg");

describe("Schritt zurück", () => {
  const frei = () => true;

  it("geht ein Feld vom Helden weg und schaut ihn an", () => {
    const r = schrittZurueck({ x: 10, y: 5 }, { x: 9, y: 5 }, frei);
    expect(r.felder).toEqual([{ x: 11, y: 5 }]);
    expect(r.blickAuf).toEqual({ x: 9, y: 5 });
  });

  it("bleibt stehen, wenn dahinter eine Wand ist", () => {
    const r = schrittZurueck({ x: 10, y: 5 }, { x: 10, y: 6 }, (x, y) => !(x === 10 && y === 4));
    expect(r.felder).toEqual([{ x: 10, y: 5 }]);
  });
});
