/**
 * Tests für anbindung/useZugerraten.ts: Welcher Versuch wird im Halbfinale gespielt? Mit einer
 * nachgestellten Engine, damit die Werte feststehen, und einmal mit der echten.
 * Anlass: Browserdurchgang vom 24.12.2026, 16 abgelehnte Züge hintereinander.
 */
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { nodeEngine } from "../../engine/nodeEngine.testhilfe";
import { versuchZaehlt } from "./useZugerraten";

/** Weißer Turm auf f1 kann nach f7 schlagen. */
const FEN = "6k1/5p1p/8/8/8/8/6PP/5RK1 w - - 0 1";

/** Engine, die dem gesuchten Zug f1f7 und dem Versuch h2h3 feste Werte (Bauern) gibt. */
function engineMit(bester: number, versuch: number) {
  return {
    bewerte: vi.fn(() =>
      Promise.resolve({
        varianten: [
          { nummer: 1, wert: { art: "bauern", bauern: bester } as const, zuege: ["f1f7"] },
          { nummer: 2, wert: { art: "bauern", bauern: versuch } as const, zuege: ["h2h3"] },
        ],
      }),
    ),
  };
}

afterEach(() => vi.restoreAllMocks());

describe("versuchZaehlt", () => {
  it("spielt den gesuchten Zug sofort, ohne die Engine zu fragen", async () => {
    const dienst = engineMit(1, 1);
    expect(await versuchZaehlt(FEN, "Rxf7", "f1f7", 0, dienst)).toBe(true);
    expect(dienst.bewerte).not.toHaveBeenCalled();
  });

  it("vergleicht beide Züge in einer Suche und nimmt den fast so guten", async () => {
    const dienst = engineMit(1, 0.8);
    expect(await versuchZaehlt(FEN, "h3", "f1f7", 0, dienst)).toBe(true);
    expect(dienst.bewerte).toHaveBeenCalledWith(FEN, 800, 2, undefined, ["f1f7", "h2h3"]);
  });

  it("lehnt den deutlich schlechteren ab, bis nach zehn Fehlversuchen jeder gilt", async () => {
    const dienst = engineMit(1, 0);
    expect(await versuchZaehlt(FEN, "h3", "f1f7", 0, dienst)).toBe(false);
    expect(await versuchZaehlt(FEN, "h3", "f1f7", 9, dienst)).toBe(false);
    expect(await versuchZaehlt(FEN, "h3", "f1f7", 10, dienst)).toBe(true);
  });

  it("blockiert nie, wenn die Engine nichts sagt", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const stumm = { bewerte: () => Promise.reject(new Error("fort")) };
    expect(await versuchZaehlt(FEN, "h3", null, 0, stumm)).toBe(true);
    expect(await versuchZaehlt(FEN, "h3", "f1f7", 0, stumm)).toBe(true);
    expect(
      await versuchZaehlt(FEN, "h3", "f1f7", 0, {
        bewerte: () => Promise.resolve({ varianten: [] }),
      }),
    ).toBe(true);
  });
});

describe("versuchZaehlt mit Stockfish", () => {
  const dienst = nodeEngine();
  afterAll(() => dienst.beendeEngine());
  const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  /** Nach 1. e4: Schwarz am Zug, die Werte der Engine kommen aus der Sicht von Weiß. */
  const NACH_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";

  it("nimmt 1. d4 so gern wie 1. e4, aber nicht 1. g4", async () => {
    expect(await versuchZaehlt(GRUND, "d4", "e2e4", 0, dienst)).toBe(true);
    expect(await versuchZaehlt(GRUND, "g4", "e2e4", 0, dienst)).toBe(false);
  }, 60_000);

  it("vergleicht auch für Schwarz richtig herum", async () => {
    expect(await versuchZaehlt(NACH_E4, "e6", "e7e5", 0, dienst)).toBe(true);
    expect(await versuchZaehlt(NACH_E4, "g5", "e7e5", 0, dienst)).toBe(false);
  }, 60_000);
});
