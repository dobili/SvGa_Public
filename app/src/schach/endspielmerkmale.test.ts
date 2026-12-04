/** Tests der Endspielmerkmale: Mehrbauer, Freibauer, entfernter Freibauer, Opposition (Q15-1). */
import { describe, expect, it } from "vitest";
import { endspielbefunde } from "./endspielmerkmale";
import { stellungAusFen } from "./stellung";

function stellung(fen: string) {
  const s = stellungAusFen(fen);
  if (!s.ok) throw new Error(s.fehler);
  return s.wert;
}

describe("Endspielmerkmale", () => {
  it("Abb. 8.47: der entfernte Freibauer a5, kein Mehrbauer", () => {
    const s = stellung("8/3k3p/5pp1/P7/4K1P1/8/7P/8 w - - 0 1");
    expect(endspielbefunde(s, true)).toEqual([
      { merkmal: "entfernterFreibauer", seite: "white", zahl: 1 },
    ]);
  });

  it("Mehrbauer, Freibauer und Opposition (hat, wer nicht am Zug ist; Kapitel 8, Regel 2)", () => {
    const s = stellung("8/8/4k3/8/4K3/4P3/8/8 w - - 0 1");
    expect(endspielbefunde(s, true)).toEqual([
      { merkmal: "mehrbauer", seite: "white", zahl: 1 },
      { merkmal: "freibauer", seite: "white", zahl: 1 },
      { merkmal: "opposition", seite: "black", zahl: 0 },
    ]);
  });

  it("die Opposition zählt nur im Bauernendspiel", () => {
    const s = stellung("8/8/4k3/8/4K3/4P3/8/R7 w - - 0 1");
    expect(endspielbefunde(s, false).map((b) => b.merkmal)).not.toContain("opposition");
  });
});
