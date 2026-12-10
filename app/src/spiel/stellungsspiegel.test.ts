/**
 * Tests des Spiegelns (spiel/stellungsspiegel.ts): Form der FEN, zweimal gespiegelt ist das
 * Original, und die echte Engine bewertet beide Stellungen für die Seite am Zug gleich
 * (Bedingung des Hauptchats, 10.12.2026).
 */
import { afterAll, describe, expect, it } from "vitest";
import { nodeEngine } from "../engine/nodeEngine.testhilfe";
import { wertFuer } from "../engine/spielbewerter";
import { spiegleFen } from "./stellungsspiegel";
import { regelstellung } from "./zuege";

/** Skater Jo (Abbildung 1.21 im Abenteuer, hier eine ähnliche Mittelspielstellung mit Rochade). */
const MITTELSPIEL = "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5";
const EN_PASSANT = "rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3";
const TIEFE = 12;
const FRIST_MS = 60_000;

describe("spiegleFen", () => {
  it("tauscht Farben, Reihen, Zug, Rochade und En-passant-Feld", () => {
    expect(spiegleFen("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1")).toBe("4k3/4p3/8/8/8/8/8/4K3 b - - 0 1");
    expect(spiegleFen(EN_PASSANT)).toBe(
      "rnbqkbnr/pppp1ppp/8/8/3Pp3/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 3",
    );
    expect(spiegleFen("r3k3/8/8/8/8/8/8/4K2R w Kq - 0 1")).toBe("4k2r/8/8/8/8/8/8/R3K3 b Qk - 0 1");
  });

  it("zweimal gespiegelt ist das Original und die Stellung bleibt regelgerecht", () => {
    for (const fen of [MITTELSPIEL, EN_PASSANT]) {
      expect(spiegleFen(spiegleFen(fen))).toBe(fen);
      expect(regelstellung(spiegleFen(fen))).not.toBeNull();
    }
  });
});

describe("Spiegeln mit der echten Engine", () => {
  const dienst = nodeEngine();
  afterAll(() => dienst.beendeEngine());

  it(
    "bewertet Original und Spiegelbild für die Seite am Zug gleich",
    async () => {
      const staerke = { art: "tiefe", tiefe: TIEFE } as const;
      const original = await dienst.bewerte(MITTELSPIEL, FRIST_MS, 1, staerke);
      const spiegel = await dienst.bewerte(spiegleFen(MITTELSPIEL), FRIST_MS, 1, staerke);
      const a = original.varianten[0]?.wert;
      const b = spiegel.varianten[0]?.wert;
      if (!a || !b) throw new Error("keine Bewertung");
      // Weiß am Zug im Original, Schwarz am Zug im Spiegelbild: aus Sicht der Seite am Zug gleich.
      expect(wertFuer(b, false)).toBeCloseTo(wertFuer(a, true), 1);
    },
    FRIST_MS,
  );
});
