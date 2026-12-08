/**
 * Tests der Zufallszüge der Spaß-Bots: legal, gewichtet nach Zugart (Königszug ohne Not selten,
 * Entwicklung und Schlagen häufig), Umwandlung in eine Dame, kein Zug im Matt.
 */
import { Chess } from "chessops/chess";
import { makeFen, parseFen } from "chessops/fen";
import { parseUci } from "chessops/util";
import { describe, expect, it } from "vitest";
import { GEWICHT, zufallszug, zuggewicht } from "./zufallszug";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

function istLegal(fen: string, uci: string): boolean {
  const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
  const zug = parseUci(uci);
  return zug !== undefined && pos.isLegal(zug);
}

describe("Zufallszug", () => {
  it("liefert in der Grundstellung legale Züge, je nach Zufall verschiedene", () => {
    const gezogen = new Set<string>();
    for (let i = 0; i < 200; i += 1) {
      const zug = zufallszug(GRUNDSTELLUNG, () => i / 200);
      expect(zug?.quelle).toBe("fehler");
      expect(zug?.fehler).toBeNull();
      expect(istLegal(GRUNDSTELLUNG, zug?.uci ?? "")).toBe(true);
      gezogen.add(zug?.uci ?? "");
    }
    expect(gezogen.size).toBe(20);
  });

  it("gewichtet nach Zugart: Ke7 ohne Not kaum, Rochade, Entwicklung und Schlagen oft", () => {
    // 1. e4 e5 2. Sf3: Ke7 ohne Not, Sc6 entwickelt.
    const pos = Chess.fromSetup(
      parseFen("rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2").unwrap(),
    ).unwrap();
    const zug = (uci: string) => {
      const z = parseUci(uci);
      if (!z || !("from" in z)) throw new Error(uci);
      return z;
    };
    expect(zuggewicht(pos, zug("e8e7"))).toBe(GEWICHT.koenigOhneNot);
    expect(zuggewicht(pos, zug("b8c6"))).toBe(GEWICHT.entwicklung);
    expect(zuggewicht(pos, zug("a7a6"))).toBe(GEWICHT.sonst);
    // Rochade (König auf den Turm) und Schlagzug.
    const rochade = Chess.fromSetup(
      parseFen("r3k2r/pppq1ppp/2n2n2/3pp3/3PP3/2N2N2/PPPQ1PPP/R3K2R w KQkq - 0 8").unwrap(),
    ).unwrap();
    expect(zuggewicht(rochade, zug("e1h1"))).toBe(GEWICHT.rochade);
    expect(zuggewicht(rochade, zug("f3e5"))).toBe(GEWICHT.schlag);
    // Im Schach zählt der Königszug normal.
    const schach = Chess.fromSetup(parseFen("4k3/8/8/8/8/8/4r3/4K3 w - - 0 1").unwrap()).unwrap();
    expect(zuggewicht(schach, zug("e1e2"))).toBe(GEWICHT.schlag);
    expect(zuggewicht(schach, zug("e1d1"))).toBe(GEWICHT.sonst);
  });

  it("zieht über viele Stellungen kaum den König ohne Not (Gesamtspieltest Akt 1)", () => {
    // Zufällige Partien aus der Grundstellung, je Stellung 50 Zufallszüge gezählt.
    let koenig = 0;
    let alle = 0;
    let saat = 7;
    const zufall = () => {
      saat = (Math.imul(saat, 1103515245) + 12345) & 0x7fffffff;
      return saat / 2147483648;
    };
    for (let partie = 0; partie < 20; partie += 1) {
      const pos = Chess.default();
      for (let ply = 0; ply < 30 && !pos.isEnd(); ply += 1) {
        const fen = makeFen(pos.toSetup());
        const endspiel = pos.board.occupied.size() - pos.board.pawn.size() - 2 <= 4;
        for (let k = 0; k < 50; k += 1) {
          const z = parseUci(zufallszug(fen, zufall)?.uci ?? "");
          if (!z || !("from" in z)) continue;
          alle += 1;
          const koenigszug = pos.board.get(z.from)?.role === "king";
          const rochade = Math.abs((z.to % 8) - (z.from % 8)) === 2;
          if (koenigszug && !pos.isCheck() && !rochade && !endspiel) koenig += 1;
        }
        const weiter = parseUci(zufallszug(fen, zufall)?.uci ?? "");
        if (!weiter) break;
        pos.play(weiter);
      }
    }
    // Gleichverteilt waren es gut 5 % aller Züge (Messung 8.12.2026), gewichtet unter 1 %.
    expect(alle).toBeGreaterThan(10_000);
    expect(koenig / alle).toBeLessThan(0.01);
  });

  it("wandelt einen Bauern auf der letzten Reihe in eine Dame um", () => {
    const fen = "8/P7/8/8/8/8/8/k6K w - - 0 1";
    const zuege = Array.from({ length: 10 }, (_, i) => zufallszug(fen, () => i / 10)?.uci);
    expect(zuege).toContain("a7a8q");
    for (const uci of zuege) expect(istLegal(fen, uci ?? "")).toBe(true);
  });

  it("gibt im Matt und bei unlesbarer Stellung keinen Zug", () => {
    const matt = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
    expect(zufallszug(matt, () => 0)).toBeNull();
    expect(zufallszug("kein fen", () => 0)).toBeNull();
  });
});
