// Bewerter der Kipppunktsuche: Drachenpartien gehen an Fairy-Stockfish, nicht an die gewöhnliche
// Engine (Befund im Spieler-Durchlauf, 29.11.2026: Absturz des Stockfish-Workers an „[Dd]“).
import { describe, expect, it } from "vitest";
import type { Bewertung, EngineDienst } from "../../engine/engineDienst";
import type { Variantenanfrage, Variantenengine } from "../../spiel/varianten/variantenengine";
import { kipppunktBewerter } from "./kipppunktbewerter";

const DRACHENFEST = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR[Dd] w KQBCDFGkqbcdfg - 0 1";
const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Gewöhnliche Engine, die jede FEN mitschreibt und +0,5 für Weiß meldet. */
function gewoehnliche(gesehen: string[]): Pick<EngineDienst, "bewerte"> {
  return {
    bewerte: (fen) => {
      gesehen.push(fen);
      const bewertung: Bewertung = {
        varianten: [{ nummer: 1, wert: { art: "bauern", bauern: 0.5 }, zuege: ["e2e4"] }],
        tiefe: 10,
        knotenJeSekunde: 0,
        rechenzeitMs: 0,
        startzeitMs: 0,
        besterZug: "e2e4",
      };
      return Promise.resolve(bewertung);
    },
  };
}

/** Fairy-Stockfish, die jede Anfrage mitschreibt und +1,2 für die Seite am Zug meldet. */
function fairy(anfragen: Variantenanfrage[]): Variantenengine {
  return {
    analysiere: (anfrage) => {
      anfragen.push(anfrage);
      return Promise.resolve([{ zug: "e2e4", wert: { cp: 120 } }]);
    },
    legaleZuege: () => Promise.resolve([]),
  };
}

describe("kipppunktBewerter", () => {
  it("bewertet eine Drachenpartie mit Fairy-Stockfish, nie mit der gewöhnlichen Engine", async () => {
    const gesehen: string[] = [];
    const anfragen: Variantenanfrage[] = [];
    const bewerte = kipppunktBewerter("drache", gewoehnliche(gesehen), () => fairy(anfragen));
    const schwarzAmZug = DRACHENFEST.replace(" w ", " b ");
    expect(await bewerte(DRACHENFEST, "white")).toBeCloseTo(1.2);
    // Schwarz am Zug steht +1,2: aus Sicht von Weiß -1,2.
    expect(await bewerte(schwarzAmZug, "white")).toBeCloseTo(-1.2);
    expect(gesehen).toEqual([]);
    expect(anfragen[0]?.engine.engine).toBe("fairy");
    expect(anfragen[0]?.engine.uciVariante).toBe("drache");
  });

  it("lehnt ohne geladene Variantenengine ab (kein Kipppunkt, kein Absturz)", async () => {
    const gesehen: string[] = [];
    const bewerte = kipppunktBewerter("drache", gewoehnliche(gesehen), () => null);
    await expect(bewerte(DRACHENFEST, "white")).rejects.toThrow("Variantenengine");
    expect(gesehen).toEqual([]);
  });

  it("nimmt für gewöhnliches Schach die gewöhnliche Engine", async () => {
    const gesehen: string[] = [];
    const anfragen: Variantenanfrage[] = [];
    const bewerte = kipppunktBewerter(undefined, gewoehnliche(gesehen), () => fairy(anfragen));
    expect(await bewerte(GRUNDSTELLUNG, "black")).toBeCloseTo(-0.5);
    expect(gesehen).toEqual([GRUNDSTELLUNG]);
    expect(anfragen).toEqual([]);
  });
});
