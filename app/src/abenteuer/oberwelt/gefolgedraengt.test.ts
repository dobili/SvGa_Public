/**
 * Test zum Ausweichen der Begleiter (gefolgeschicht.ts, draengt): Ein Begleiter geht nicht in den
 * Helden hinein, wenn dieser umkehrt (Befund des Autors 7.12.2026, Bus in Cedar Creek: Juno
 * überlappte den Helden), darf sich aber immer entfernen.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));
const { abstandZurStrecke, draengt } = await import("./gefolgeschicht");

describe("Begleiter drängt nicht", () => {
  const held = { x: 100, y: 100 };

  it("bleibt stehen, statt näher als einen Fußkörper an den Helden zu gehen", () => {
    expect(draengt({ x: 114, y: 100 }, { x: 110, y: 100 }, held)).toBe(true);
  });

  it("geht, wenn er weit genug weg bleibt oder sich entfernt", () => {
    expect(draengt({ x: 130, y: 100 }, { x: 126, y: 100 }, held)).toBe(false);
    expect(draengt({ x: 104, y: 100 }, { x: 108, y: 100 }, held)).toBe(false);
  });

  it("geht schräg am Helden vorbei zu einem freien Feld (Juno stand auf Big Joes Feld)", () => {
    const start = { x: 84, y: 100 };
    const ziel = { x: 100, y: 116 };
    expect(draengt(start, { x: 90, y: 106 }, held)).toBe(true);
    expect(draengt(start, { x: 90, y: 106 }, held, ziel)).toBe(false);
    expect(abstandZurStrecke(held, start, ziel)).toBeCloseTo(11.31, 1);
  });

  it("geht nicht mitten durch den Helden, auch mit Ziel", () => {
    expect(draengt({ x: 114, y: 100 }, { x: 110, y: 100 }, held, { x: 70, y: 100 })).toBe(true);
  });
});
