/**
 * Testhilfe des Sammelalbums: eine beendete Partie gegen einen Bot mit Datum, Ergebnis, Wertung
 * und Uhr (für ersterSieg.test.ts und botalbum.test.ts).
 * Abhängigkeiten: spiel/partie.ts.
 */
import { gibAuf, neuePartie, type Partie } from "../../../spiel/partie";
import type { Uhreinstellung } from "../../../spiel/uhr";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Blitz (3 + 2) und Klassisch (30 + 20) wie bei Lichess; ohne Uhr gilt Schnellschach. */
export const BLITZ: Uhreinstellung = { grundzeitMs: 180_000, zuschlagMs: 2_000 };
export const KLASSISCH: Uhreinstellung = { grundzeitMs: 1_800_000, zuschlagMs: 20_000 };

/** Angaben der Partie; fehlend: gewertet, ohne Uhr. */
export interface Albumpartie {
  readonly bot: string;
  readonly ergebnis: "sieg" | "remis" | "niederlage";
  readonly begonnen: string;
  readonly gewertet?: boolean;
  readonly uhr?: Uhreinstellung | null;
}

/** Die Partie: Der Leser spielt Weiß, das Ende ist eine Aufgabe oder ein Patt (Remis). */
export function albumpartie(a: Albumpartie): Partie {
  const neu = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "white",
      stufe: 2,
      uhr: a.uhr ?? null,
      ruecknahmeErlaubt: false,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 2, mittelspiel: 2, endspiel: 2 },
      gegner: "engine",
      bot: a.bot,
      hilfen: { symbole: false, werkzeuge: false },
      gewertet: a.gewertet ?? true,
    },
    `p-${a.bot}-${a.begonnen}-${a.ergebnis}`,
    a.begonnen,
  );
  if (!neu) throw new Error("nicht spielbar");
  const aufgegeben = gibAuf(neu);
  if (a.ergebnis === "remis") return { ...aufgegeben, ende: { art: "patt" } };
  const sieger = a.ergebnis === "sieg" ? "white" : "black";
  return { ...aufgegeben, ende: { art: "aufgabe", sieger } };
}
