/**
 * Test zum Ausweichen der Begleiter (gefolgeschicht.ts, draengt): Ein Begleiter geht nicht in den
 * Helden hinein, wenn dieser umkehrt (Befund des Autors 7.12.2026, Bus in Cedar Creek: Juno
 * überlappte den Helden), darf sich aber immer entfernen.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));
const { draengt } = await import("./gefolgeschicht");

describe("Begleiter drängt nicht", () => {
  const held = { x: 100, y: 100 };

  it("bleibt stehen, statt näher als einen Fußkörper an den Helden zu gehen", () => {
    expect(draengt({ x: 114, y: 100 }, { x: 110, y: 100 }, held)).toBe(true);
  });

  it("geht, wenn er weit genug weg bleibt oder sich entfernt", () => {
    expect(draengt({ x: 130, y: 100 }, { x: 126, y: 100 }, held)).toBe(false);
    expect(draengt({ x: 104, y: 100 }, { x: 108, y: 100 }, held)).toBe(false);
  });
});
