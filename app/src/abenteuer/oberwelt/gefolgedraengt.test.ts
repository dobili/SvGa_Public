/**
 * Test zum Ausweichen der Begleiter (gefolgeschritt.ts, draengt und seitwaerts): Ein Begleiter geht nicht in den
 * Helden hinein, wenn dieser umkehrt (Befund des Autors 7.12.2026, Bus in Cedar Creek: Juno
 * überlappte den Helden), darf sich aber immer entfernen.
 */
import { describe, expect, it } from "vitest";
import {
  abstandZurStrecke,
  draengt,
  GEHABSTAND_PX,
  rueckZuNah,
  seitwaerts,
} from "./gefolgeschritt";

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

describe("Seitwärts um den stehenden Helden (S5 Punkt 6, 9.12.2026)", () => {
  const held = { x: 16, y: 0 };
  const schritt = { dx: 32, dy: 0, weite: 32, schritt: 1 };

  it("geht quer statt zu warten, wenn das Ziel hinter dem Helden liegt", () => {
    const p = seitwaerts({ x: 6, y: 0 }, schritt, held, () => true);
    expect(p?.x).toBeCloseTo(6);
    expect(Math.abs(p?.y ?? 0)).toBeCloseTo(1);
  });

  it("nur auf begehbaren Boden, sonst wartet er", () => {
    expect(seitwaerts({ x: 6, y: 0 }, schritt, held, (p) => p.y > 0)?.y).toBeCloseTo(1);
    expect(seitwaerts({ x: 6, y: 0 }, schritt, held, () => false)).toBeNull();
  });
});

describe("Begleiter hält hinter dem gehenden Helden Abstand (Befund 16, 18.12.2026)", () => {
  const held = { x: 100, y: 100 };

  it("rückt nicht näher als knapp eine Kachel auf", () => {
    expect(rueckZuNah({ x: 80, y: 100 }, { x: 90, y: 100 }, held)).toBe(true);
    expect(rueckZuNah({ x: 80, y: 100 }, { x: 100 - GEHABSTAND_PX - 1, y: 100 }, held)).toBe(false);
  });

  it("darf sich immer entfernen und das Nachbarfeld erreichen", () => {
    expect(rueckZuNah({ x: 90, y: 100 }, { x: 88, y: 100 }, held)).toBe(false);
    expect(rueckZuNah({ x: 80, y: 100 }, { x: 84, y: 100 }, held)).toBe(false);
  });
});
