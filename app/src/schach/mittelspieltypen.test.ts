/** Tests der Mittelspielmerkmale nach Bauernstruktur (Q15-1, schachliche Prüfung 4.12.2026). */
import { describe, expect, it } from "vitest";
import { mittelspielbefunde, mittelspielmerkmale } from "./mittelspieltypen";
import { stellungAusFen } from "./stellung";

function brett(fen: string) {
  const s = stellungAusFen(fen);
  if (!s.ok) throw new Error(s.fehler);
  return s.wert.brett;
}

const merkmale = (fen: string) => mittelspielmerkmale(brett(fen));

describe("Mittelspielmerkmale", () => {
  it("Karlsbad nach dem Damengambit-Abtausch, Weiß führt den Minoritätsangriff (Abb. 5.32)", () => {
    const fen = "r1bq1rk1/pp2bppp/2p2n2/3p4/3P4/2N1PN2/PP3PPP/R1BQKB1R w KQ - 0 1";
    expect(mittelspielbefunde(brett(fen))[0]).toEqual({ merkmal: "karlsbad", seite: "white" });
    const ohne = "r1bq1rk1/pp2bppp/2n2n2/2pp4/3P4/2N1PN2/PP3PPP/R1BQKB1R w KQ - 0 1";
    expect(merkmale(ohne)).not.toContain("karlsbad");
  });

  it("Karlsbad spiegelbildlich nach dem Caro-Kann-Abtausch: Schwarz greift an", () => {
    const fen = "r1bqkbnr/pp2pppp/2n5/3p4/3P4/2PB4/PP3PPP/RNBQK1NR b KQkq - 0 5";
    expect(mittelspielbefunde(brett(fen))[0]).toEqual({ merkmal: "karlsbad", seite: "black" });
  });

  it("Isolani mit halboffener d-Linie und entgegengesetzte Rochaden", () => {
    const fen = "2kr3r/pp3ppp/8/8/3P4/8/PP3PPP/R4RK1 w - - 0 1";
    const befunde = mittelspielbefunde(brett(fen));
    expect(befunde[0]).toEqual({ merkmal: "isolani", seite: "white" });
    expect(befunde.map((b) => b.merkmal)).toContain("entgegengesetzteRochaden");
  });

  it("kein Isolani, wenn ein gegnerischer d-Bauer ihn blockiert", () => {
    expect(merkmale("6k1/pp3ppp/4p3/3p4/3P4/8/PP3PPP/6K1 w - - 0 1")).not.toContain("isolani");
  });

  it("hängende Bauern c4 und d4 gegen halboffene c- und d-Linie (Abb. 5.20)", () => {
    const fen = "6k1/p4ppp/4p3/8/2PP4/8/P4PPP/6K1 w - - 0 1";
    expect(mittelspielbefunde(brett(fen))[0]).toEqual({
      merkmal: "haengendeBauern",
      seite: "white",
    });
  });

  it("Igel vor Maroczy", () => {
    const fen = "6k1/5ppp/pp1pp3/8/2P1P3/8/PP3PPP/6K1 w - - 0 1";
    expect(merkmale(fen).slice(0, 2)).toEqual(["igel", "maroczy"]);
  });

  it("Stonewall mit Seite", () => {
    const fen = "6k1/ppp2ppp/4p3/3p4/3P1P2/2P1P3/PP4PP/6K1 w - - 0 1";
    expect(mittelspielbefunde(brett(fen))).toContainEqual({ merkmal: "stonewall", seite: "white" });
  });

  it("französische Kette ohne zusätzliches „geschlossenes Zentrum“", () => {
    const fen = "r1bqkb1r/pp1n1ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R w KQkq - 0 1";
    const m = merkmale(fen);
    expect(m).toContain("franzoesischeKette");
    expect(m).not.toContain("geschlossenesZentrum");
  });

  it("offenes und geschlossenes Zentrum", () => {
    expect(merkmale("6k1/pp3ppp/2p5/8/2P5/8/PP3PPP/6K1 w - - 0 1")).toContain("offenesZentrum");
    expect(merkmale("6k1/ppp2ppp/8/3pp3/3PP3/8/PPP2PPP/6K1 w - - 0 1")).toEqual([
      "geschlossenesZentrum",
    ]);
  });

  it("Läuferpaar gehört der Seite mit Läufern auf beiden Farben; Grundstellung ohne Merkmal", () => {
    const fen = "rn1qk1nr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    expect(mittelspielbefunde(brett(fen))).toContainEqual({
      merkmal: "laeuferpaar",
      seite: "white",
    });
    expect(merkmale("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")).toEqual([]);
  });
});
