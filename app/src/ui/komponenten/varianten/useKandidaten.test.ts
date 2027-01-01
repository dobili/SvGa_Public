/** Prüft, wie aus der Bewertung der Engine die drei besten Züge werden (Wunsch des Autors, 1.1.2027). */
import { describe, expect, it } from "vitest";
import type { Bewertung } from "../../../engine/engineDienst";
import type { Variante } from "../../../engine/uci";
import { kandidatenAus } from "./useKandidaten";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const linie = (nummer: number, bauern: number, ...zuege: string[]): Variante => ({
  nummer,
  wert: { art: "bauern", bauern },
  zuege,
});
const bewertung = (varianten: Variante[]) => ({ varianten }) as unknown as Bewertung;

describe("Die drei besten Züge", () => {
  it("nimmt je Variante nur den ersten Zug, höchstens drei", () => {
    const zuege = kandidatenAus(
      START,
      bewertung([
        linie(1, 0.3, "e2e4", "e7e5"),
        linie(2, 0.25, "g1f3", "d7d5"),
        linie(3, 0.2, "d2d4"),
        linie(4, 0.1, "c2c4"),
      ]),
    );
    expect(zuege.map((z) => z.san)).toEqual(["e4", "Nf3", "d4"]);
    expect(zuege[0]?.wert).toEqual({ art: "bauern", bauern: 0.3 });
  });
  it("weniger Züge, leere und unspielbare Varianten", () => {
    expect(kandidatenAus(START, bewertung([linie(1, 0, "e2e4")]))).toHaveLength(1);
    expect(kandidatenAus(START, bewertung([linie(1, 0), linie(2, 0, "e7e5")]))).toEqual([]);
  });
});
