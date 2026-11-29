// FEN-Prüfung vor der gewöhnlichen Engine: Taschen und Märchenfiguren gehen nicht an Stockfish
// (Befund im Spieler-Durchlauf, 29.11.2026: Absturz des Workers an der Drachenstellung).
import { describe, expect, it } from "vitest";
import { EngineDienst, StellungUnlesbar, type Kanal } from "./engineDienst";
import { stockfishKannLesen } from "./stockfishlesbar";

describe("stockfishKannLesen", () => {
  it("liest gewöhnliche Stellungen und Schach960", () => {
    expect(stockfishKannLesen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")).toBe(
      true,
    );
    expect(stockfishKannLesen("bqnbrkrn/pppppppp/8/8/8/8/PPPPPPPP/BQNBRKRN w GEge - 0 1")).toBe(
      true,
    );
  });

  it("weist Taschen, beförderte Figuren und den Drachen ab", () => {
    expect(
      stockfishKannLesen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR[Dd] w KQBCDFGkqbcdfg - 0 1"),
    ).toBe(false);
    expect(
      stockfishKannLesen("r3kb1r/p1p2ppp/2np4/4d3/1p4bq/4P3/PPPPK2P/RDBQ1BNR[] w kq - 0 12"),
    ).toBe(false);
    expect(stockfishKannLesen("4k3/8/8/8/8/8/8/Q~3K3 w - - 0 1")).toBe(false);
    expect(stockfishKannLesen("")).toBe(false);
  });
});

describe("EngineDienst mit unlesbarer Stellung", () => {
  it("lehnt ab, ohne einen Befehl an die Engine zu senden", async () => {
    const befehle: string[] = [];
    const kanal: Kanal = {
      senden: (b) => befehle.push(b),
      beiZeile: () => undefined,
      beenden: () => undefined,
    };
    const dienst = new EngineDienst(() => kanal);
    const drache = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR[Dd] w KQBCDFGkqbcdfg - 0 1";
    await expect(dienst.bewerte(drache)).rejects.toBeInstanceOf(StellungUnlesbar);
    expect(befehle).toEqual([]);
    expect(dienst.beschaeftigt()).toBe(false);
  });
});
