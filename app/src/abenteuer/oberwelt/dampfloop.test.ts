/**
 * Tests zum Dampf-Loop der Geysire (dampfloop.ts): Überblenden der Phasen.
 */
import { describe, expect, it } from "vitest";
import { dampfdeckkraft, UMLAUF_MS } from "./dampfloop";

const DREI = (phase: number) => ({ phase, phasen: 3 });

describe("dampfdeckkraft", () => {
  it("zeigt zu Beginn nur Phase 0", () => {
    expect(dampfdeckkraft(0, DREI(0))).toBe(1);
    expect(dampfdeckkraft(0, DREI(1))).toBe(0);
    expect(dampfdeckkraft(0, DREI(2))).toBe(0);
  });

  it("blendet zwischen zwei Nachbarn über, zusammen 1", () => {
    const t = UMLAUF_MS / 6; // halbe Phasenlänge
    expect(dampfdeckkraft(t, DREI(0))).toBeCloseTo(0.5);
    expect(dampfdeckkraft(t, DREI(1))).toBeCloseTo(0.5);
    expect(dampfdeckkraft(t, DREI(2))).toBeCloseTo(0);
  });

  it("schließt den Kreis: nach Phase 2 kommt wieder Phase 0", () => {
    const t = (UMLAUF_MS * 5) / 6;
    expect(dampfdeckkraft(t, DREI(2))).toBeCloseTo(0.5);
    expect(dampfdeckkraft(t, DREI(0))).toBeCloseTo(0.5);
    expect(dampfdeckkraft(UMLAUF_MS, DREI(0))).toBeCloseTo(1);
  });

  it("bleibt bei einer Phase sichtbar und verträgt negative Zeit", () => {
    expect(dampfdeckkraft(1234, { phase: 0, phasen: 1 })).toBe(1);
    expect(dampfdeckkraft(-UMLAUF_MS / 3, DREI(2))).toBeCloseTo(1);
  });
});
