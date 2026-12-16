// Zugansagen in Blind- und Funkschach (Befund des Autors 14.12.2026): wer welchen Zug ansagt, nur
// die letzten drei, nur in diesen Varianten.
import { describe, expect, it } from "vitest";
import type { Partie } from "../../spiel/partie";
import { letzteAnsagen } from "./zugansagen";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Eine Partie mit den nötigen Feldern. */
function partie(
  zuege: string[],
  variante: string | undefined,
  eigene: "white" | "black",
  start = GRUNDSTELLUNG,
): Partie {
  return {
    zuege: zuege.map((san) => ({ san })),
    einstellung: {
      startFen: start,
      eigeneFarbe: eigene,
      abenteuer: { kennung: "x", ...(variante ? { variante } : {}) },
    },
  } as unknown as Partie;
}

describe("letzte Zugansagen", () => {
  it("Blindschach: beide Seiten, die letzten drei, älteste zuerst", () => {
    const a = letzteAnsagen(partie(["e4", "e5", "Nf3", "Nc6"], "blind", "white"));
    expect(a.map((x) => [x.halbzug, x.leser, x.text])).toEqual([
      [1, false, "Bauer e5"],
      [2, true, "Springer f3"],
      [3, false, "Springer c6"],
    ]);
  });

  it("Funkschach: der Leser mit Schwarz", () => {
    const a = letzteAnsagen(partie(["d4", "Nf6"], "gehoer", "black"));
    expect(a.map((x) => x.leser)).toEqual([false, true]);
  });

  it("Startstellung mit Schwarz am Zug: der erste Zug gehört Schwarz", () => {
    const start = "4k3/8/8/8/8/8/8/4K3 b - - 0 1";
    const a = letzteAnsagen(partie(["Kd7", "Kd2"], "blind", "black", start));
    expect(a.map((x) => x.leser)).toEqual([true, false]);
  });

  it("andere Varianten und gewöhnliche Partien sagen nichts an", () => {
    expect(letzteAnsagen(partie(["e4"], "atomschach", "white"))).toEqual([]);
    expect(letzteAnsagen(partie(["e4"], undefined, "white"))).toEqual([]);
  });
});
