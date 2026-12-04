/** Tests der Karten für Mittel- und Endspiel: Typ, Seite, Buchstelle, Trainer (Q15-1). */
import { describe, expect, it } from "vitest";
import { phasenkarte } from "./phasenkarte";

describe("Phasenkarte", () => {
  it("Turmendspiel mit Abb. 9.23 und dem Endspieltrainer", () => {
    const karte = phasenkarte("8/5pk1/r5p1/8/8/R5P1/5PK1/8 w - - 0 1", "endspiel");
    expect(karte?.typ).toBe("turm");
    expect(karte?.buch).toEqual({ kapitel: 9, abbildung: "9.23" });
    expect(karte?.ueben).toEqual({ trainer: "endspiel", thema: "endspiel:turmendspiel" });
  });

  it("Qualität mehr nennt die Seite", () => {
    const karte = phasenkarte("8/5pk1/rb4p1/8/8/RR4P1/5PK1/8 w - - 0 1", "endspiel");
    expect(karte?.typ).toBe("qualitaet");
    expect(karte?.seite).toBe("white");
  });

  it("Karlsbad als Titel, weitere Merkmale als Marken", () => {
    const fen = "r1bq1rk1/pp2bppp/2p2n2/3p4/3P4/2N1PN2/PP3PPP/R1BQKB1R w KQ - 0 1";
    const karte = phasenkarte(fen, "mittelspiel");
    expect(karte?.typ).toBe("karlsbad");
    expect(karte?.seite).toBe("white");
    expect(karte?.buch).toEqual({ kapitel: 5, abbildung: "5.32" });
  });

  it("ohne erkennbare Struktur die drei Planfragen aus Kapitel 6; unlesbar null", () => {
    const fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    expect(phasenkarte(fen, "mittelspiel")?.typ).toBe("mittelspiel");
    expect(phasenkarte(fen, "mittelspiel")?.buch).toEqual({ kapitel: 6, abbildung: null });
    expect(phasenkarte("kaputt", "endspiel")).toBeNull();
  });
});
