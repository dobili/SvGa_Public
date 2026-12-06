/**
 * Testhilfe der Erfolge und der Gegnergalerie (6.12.2026): Partieergebnisse und Protokolleinträge
 * in wenigen Zeilen, gemeinsam für regeln/erfolge.test.ts, regeln/gegnergalerie.test.ts und
 * regeln/revanche.test.ts.
 */
import type { Ausgang, Partieergebnis } from "../schnittstelle/partie";
import type { Protokolleintrag } from "../schnittstelle/spielstand";

/** Zeitpunkt aller Testpartien. */
export const BEENDET = "2026-12-06T10:00:00.000Z";

/** Ein Partieergebnis; `mehr` überschreibt einzelne Felder (etwa PGN und Ende). */
export function ergebnisMit(
  ausgang: Ausgang,
  mehr: Partial<Partieergebnis> = {},
  kennung = "test#1",
): Partieergebnis {
  return {
    kennung,
    appPartieId: "p",
    ausgang,
    ende: null,
    pgn: "",
    halbzuege: 60,
    sekunden: 600,
    gespielteKarten: [],
    ruecknahmen: 0,
    momente: [],
    kipppunkt: null,
    genauigkeit: null,
    geschaetzteStaerke: null,
    beendet: BEENDET,
    ...mehr,
  };
}

/** Ein Protokolleintrag gegen `gegner`; die Kennung macht jede Partie für die Merkliste eindeutig. */
export function partieGegen(
  gegner: string,
  ausgang: Ausgang,
  mehr: Partial<Partieergebnis> = {},
  zusatz: Partial<Protokolleintrag> = {},
): Protokolleintrag {
  const kennung = `${gegner}#${Math.random().toString(36).slice(2)}`;
  return {
    ergebnis: ergebnisMit(ausgang, mehr, kennung),
    ort: gegner.split(".")[0] ?? "",
    gegner,
    ...zusatz,
  };
}
