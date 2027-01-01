/** Tests der Steinzahl: Alles ist spielbar (1.1.2027), aber nicht alles rechnet Stockfish. */
import { describe, expect, it } from "vitest";
import { stockfishNimmtSteine } from "../engine/stockfishlesbar";
import { ladbar, spielbar } from "./partie";

describe("Steine durch Umwandlung möglich", () => {
  it("zwei weiße Damen bei acht weißen Bauern: spielbar, aber nicht mit Stockfish", () => {
    const fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNQQKBNR b KQkq - 0 1";
    expect(spielbar(fen)).toBe(true);
    expect(ladbar(fen)).toBe(true);
    expect(stockfishNimmtSteine(fen)).toBe(false);
  });

  it("zwei weiße Damen bei sieben Bauern oder ohne Bauern: Stockfish", () => {
    expect(stockfishNimmtSteine("rnbqkbnr/pppppppp/8/8/8/8/1PPPPPPP/RNQQKBNR b Kkq - 0 1")).toBe(
      true,
    );
    expect(stockfishNimmtSteine("4k3/8/8/8/8/8/8/QQ2K3 b - - 0 1")).toBe(true);
  });

  it("drei Springer und acht Bauern oder neun Bauern: nicht Stockfish", () => {
    expect(stockfishNimmtSteine("rnbqkbnr/pppppppp/2n5/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")).toBe(
      false,
    );
    expect(stockfishNimmtSteine("4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1")).toBe(false);
  });

  it("die Schachregeln bleiben: ohne König, Bauer auf der letzten Reihe, Gegner im Schach", () => {
    expect(spielbar("4k3/8/8/8/8/8/8/QQQ5 w - - 0 1")).toBe(false);
    expect(spielbar("P3k3/8/8/8/8/8/8/4K3 w - - 0 1")).toBe(false);
    expect(spielbar("4k3/8/8/8/8/8/8/4QK2 w - - 0 1")).toBe(false);
  });
});
