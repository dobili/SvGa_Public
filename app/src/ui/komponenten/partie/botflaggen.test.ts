/** Tests des Bully-Modus in der Partie (ui/komponenten/partie/botflaggen.ts) mit falscher Engine. */
import { describe, expect, it } from "vitest";
import type { Bewertung } from "../../../engine/engineDienst";
import type { Spielbewerter } from "../../../engine/spielbewerter";
import { FLAGGZUG_MS } from "../../../spiel/flaggen";
import { neuePartie, type Partie } from "../../../spiel/partie";
import { flaggErgebnis } from "./botflaggen";

/** Weiß (Leser) mit Dame gegen Schwarz (Bully) mit Turm; Schwarz am Zug. */
const FEN = "r5k1/7p/8/8/3Q4/8/6PP/7K b - - 0 1";
const SEKUNDE = 1000;

/** Partie 3 + 0 ab FEN, Uhren nach Wunsch, die Uhr des Bullys läuft seit 0. */
function partie(bully: number, leser: number, flaggen = true): Partie {
  const neu = neuePartie(
    {
      startFen: FEN,
      eigeneFarbe: "white",
      stufe: 1,
      uhr: { grundzeitMs: 180 * SEKUNDE, zuschlagMs: 0 },
      ruecknahmeErlaubt: false,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
      gegner: "engine",
      bot: null,
      hilfen: { symbole: false, werkzeuge: false },
      gewertet: false,
      abenteuer: { kennung: "bully.zane#t", ...(flaggen ? { flaggen: true } : {}) },
    },
    "b",
    "2026-12-10T08:00:00.000Z",
  );
  if (!neu) throw new Error("nicht spielbar");
  const uhr = { restMs: { white: leser, black: bully }, laeuft: "black" as const, seitMs: 0 };
  return { ...neu, uhr };
}

/** Falsche Engine: Werte aus Sicht von Weiß (wie Stockfish im Engine-Dienst). */
function bewerter(
  werteWeiss: Readonly<Record<string, number>>,
): Spielbewerter & { aufrufe: number } {
  const b = {
    aufrufe: 0,
    bewerte: async (): Promise<Bewertung> => {
      b.aufrufe += 1;
      const varianten = Object.entries(werteWeiss).map(([uci, bauern], i) => ({
        nummer: i + 1,
        wert: { art: "bauern" as const, bauern },
        zuege: [uci],
      }));
      return {
        varianten,
        tiefe: 10,
        knotenJeSekunde: 0,
        rechenzeitMs: 0,
        startzeitMs: 0,
        besterZug: varianten[0]?.zuege[0] ?? null,
      };
    },
  };
  return b;
}

describe("flaggErgebnis", () => {
  it("spielt mit mehr Zeit in verlorener Stellung schnell ein Trotzschach", async () => {
    const engine = bewerter({ a8a1: 6.4, g8f8: 6.3 });
    const e = await flaggErgebnis(partie(130 * SEKUNDE, 40 * SEKUNDE), FEN, 0, engine, () => 0);
    expect(e?.uci).toBe("a8a1");
    expect(e?.zug.flagg).toBe("schach");
    expect(e?.zug.san).toBe("Ra1+");
    expect(e?.bedenkMs).toBe(FLAGGZUG_MS[0]);
  });

  it("fragt die Engine gar nicht, wenn die Uhr nicht reicht", async () => {
    const engine = bewerter({ a8a1: 6.4 });
    expect(await flaggErgebnis(partie(50 * SEKUNDE, 40 * SEKUNDE), FEN, 0, engine, () => 0)).toBe(
      null,
    );
    expect(engine.aufrufe).toBe(0);
  });

  it("spielt normal, wenn die Stellung nicht klar schlechter ist", async () => {
    const engine = bewerter({ a8a1: 0.5 });
    const e = await flaggErgebnis(partie(130 * SEKUNDE, 40 * SEKUNDE), FEN, 0, engine, () => 0);
    expect(e).toBeNull();
  });

  it("nur bei Gegnern mit Bully-Modus", async () => {
    const engine = bewerter({ a8a1: 6.4 });
    const p = partie(130 * SEKUNDE, 40 * SEKUNDE, false);
    expect(await flaggErgebnis(p, FEN, 0, engine, () => 0)).toBeNull();
  });
});
