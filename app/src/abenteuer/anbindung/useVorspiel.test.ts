/**
 * Tests für useVorspiel.ts (Befund B7 des Autors, 18.12.2026): Wann spielt die App den Zug des
 * Lesers, wann ist das Vorspiel vorbei? Den Ablauf mit Pause und Moment prüft die Oberfläche.
 */
import { describe, expect, it } from "vitest";
import type { Partie, Partiezug } from "../../spiel/partie";
import { vorspiellage } from "./useVorspiel";

const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const LINIE = ["e4", "e5", "Nf3", "Nc6"];

function zug(san: string, von: Partiezug["von"]): Partiezug {
  return { san, von, quelle: von === "leser" ? "leser" : "engine", fehler: null, verlust: 0 };
}

function partie(zuege: Partiezug[], eigeneFarbe: "white" | "black" = "white"): Partie {
  return {
    id: "p",
    zuege,
    ende: null,
    einstellung: { startFen: GRUND, eigeneFarbe, abenteuer: { kennung: "x", vorspiel: LINIE } },
  } as unknown as Partie;
}

describe("Vorspiel", () => {
  it("der Leser ist am Zug: die App spielt seinen Zug der Linie", () => {
    expect(vorspiellage(partie([]))).toEqual({ laeuft: true, zugDesLesers: "e4" });
  });

  it("der Gegner ist am Zug: das Vorspiel läuft, die App wartet auf ihn", () => {
    expect(vorspiellage(partie([zug("e4", "leser")]))).toEqual({
      laeuft: true,
      zugDesLesers: null,
    });
    expect(vorspiellage(partie([], "black"))).toEqual({ laeuft: true, zugDesLesers: null });
  });

  it("nach der Linie oder nach dem Ende ist es vorbei", () => {
    const fertig = LINIE.map((san, i) => zug(san, i % 2 === 0 ? "leser" : "engine"));
    expect(vorspiellage(partie(fertig))).toEqual({ laeuft: false, zugDesLesers: null });
    const beendet = { ...partie([]), ende: { grund: "aufgabe" } } as unknown as Partie;
    expect(vorspiellage(beendet).laeuft).toBe(false);
  });
});
