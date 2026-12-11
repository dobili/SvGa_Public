/**
 * Tests der Zugfolge (useZugfolge.ts): ein Zug, zwei Züge, Rochade, en passant, Umwandlung,
 * Rückwärtssprung.
 */
import { describe, expect, it } from "vitest";
import { zugfolge } from "./useZugfolge";

const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const NACH_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const NACH_E4_E5 = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";

/** Nur die Felder der Schritte, kurz zum Vergleichen. */
function felder(vorher: string, nachher: string, letzter: { von: string; nach: string } | null) {
  return zugfolge(vorher, nachher, letzter).map((s) => `${s.zug.von}${s.zug.nach}`);
}

describe("zugfolge", () => {
  it("erkennt einen Zug ohne genannten letzten Zug", () => {
    expect(felder(GRUND, NACH_E4, null)).toEqual(["e2e4"]);
  });

  it("zerlegt Zug und Antwort in zwei Schritte mit Zwischenstellung", () => {
    const folge = zugfolge(GRUND, NACH_E4_E5, { von: "e7", nach: "e5" });
    expect(folge.map((s) => `${s.zug.von}${s.zug.nach}`)).toEqual(["e2e4", "e7e5"]);
    expect(folge[0]?.fen.split(" ")[0]).toBe(NACH_E4.split(" ")[0]);
  });

  it("schreibt die Rochade als König auf g1, auch wenn der letzte Zug e1–h1 heißt", () => {
    const vorher = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";
    const nachher = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1";
    expect(felder(vorher, nachher, null)).toEqual(["e1g1"]);
    expect(felder(vorher, nachher, { von: "e1", nach: "h1" })).toEqual(["e1g1"]);
  });

  it("findet en passant und Umwandlung", () => {
    const ep = "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1";
    expect(felder(ep, "4k3/8/3P4/8/8/8/8/4K3 b - - 0 1", null)).toEqual(["e5d6"]);
    const um = "4k3/P7/8/8/8/8/8/4K3 w - - 0 1";
    expect(felder(um, "N3k3/8/8/8/8/8/8/4K3 b - - 0 1", null)).toEqual(["a7a8"]);
  });

  it("liefert nichts bei Rückwärtssprung, gleicher Stellung oder mehr als zwei Zügen", () => {
    expect(felder(NACH_E4, GRUND, null)).toEqual([]);
    expect(felder(GRUND, GRUND, null)).toEqual([]);
    const dreiZuege = "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2";
    expect(felder(GRUND, dreiZuege, null)).toEqual([]);
  });

  it("verlangt den genannten letzten Zug als zweiten Schritt", () => {
    expect(felder(GRUND, NACH_E4_E5, { von: "d7", nach: "d5" })).toEqual([]);
  });
});
