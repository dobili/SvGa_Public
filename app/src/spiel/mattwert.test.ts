/**
 * Tests der Mattwerte (Prüfung RV2, Befund 2): Mattstellung als ±100 wie Matt in n = 100 − n,
 * „M“ erst ab 50, alte Endwerte ±10 echter Matts werden angehoben.
 * Regel: Kapitel 0, „Wie endet eine Partie?“ (Matt, Patt).
 */
import { describe, expect, it } from "vitest";
import { endwert, istMattwert, mattendeNachgefuehrt, MATTWERT } from "./mattwert";

/** Narrenmatt: Weiß ist matt. */
const NARRENMATT = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";

describe("Mattwerte", () => {
  it("die Mattstellung zählt wie Matt in 0, Patt 0, sonst null", () => {
    expect(MATTWERT).toBe(100);
    expect(endwert(NARRENMATT)).toBe(-100);
    expect(endwert("k7/P7/1K6/8/8/8/8/8 b - - 0 1")).toBe(0);
    expect(endwert("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")).toBeNull();
  });

  it("ein Mattwert beginnt bei 50 Bauern; ein Mehrturm (+12,5) ist keiner", () => {
    expect(istMattwert(98)).toBe(true);
    expect(istMattwert(-100)).toBe(true);
    expect(istMattwert(12.5)).toBe(false);
    expect(istMattwert(-10)).toBe(false);
  });

  it("hebt den alten Endwert ±10 nur bei einem Matt am Ende an", () => {
    expect(mattendeNachgefuehrt([0.3, 4, 10], true)).toEqual([0.3, 4, 100]);
    expect(mattendeNachgefuehrt([0.3, -10], true)).toEqual([0.3, -100]);
    // Ohne Matt (etwa Aufgabe bei +10) bleibt der Wert, ebenso ein schon neuer Endwert.
    expect(mattendeNachgefuehrt([0.3, 10], false)).toEqual([0.3, 10]);
    expect(mattendeNachgefuehrt([0.3, 100], true)).toEqual([0.3, 100]);
    expect(mattendeNachgefuehrt([], true)).toEqual([]);
  });
});
