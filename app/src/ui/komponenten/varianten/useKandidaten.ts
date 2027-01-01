/**
 * Die drei besten Züge der gezeigten Stellung am Bildschirm „Variante“: Schalter und Rechnung.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (1.1.2027): Bisher zog er, las den besseren Zug ab und
 * ging zurück; dabei entstanden Varianten, die er nicht haben wollte. Die Kandidaten stehen
 * deshalb schon vor dem Zug da, auf Wunsch ein- und ausblendbar, und legen nie selbst einen Zug an.
 * Gerechnet wird mit der Engine der Werkzeuge; die Analyse der ganzen Variante läuft in ihrer
 * eigenen Engine (variantenanalyse.ts) und wird nicht gestört. Den Schalter merkt sich das Gerät.
 * Abhängigkeiten: engine/engineDienst.ts, spiel/mattwert.ts, spiel/zuege.ts, app/merker.ts.
 */
import { useCallback, useEffect, useState } from "react";
import { liesMerker, schreibeMerker } from "../../../app/merker";
import { AuftragAbgebrochen, engine, type Bewertung } from "../../../engine/engineDienst";
import type { Wert } from "../../../engine/uci";
import { endwert } from "../../../spiel/mattwert";
import { uciZuSan } from "../../../spiel/zuege";

/** So viele Züge stehen zur Wahl. */
export const KANDIDATENZAHL = 3;
const RECHENZEIT_MS = 2500;
const MERKER = "variantenKandidaten";
const AN = "an";

/** Ein Kandidat: Zug in Kurznotation und Wert aus Sicht von Weiß. */
export interface Kandidat {
  readonly san: string;
  readonly wert: Wert;
}

export type Kandidatenstand =
  | { readonly art: "rechnet" }
  | { readonly art: "fertig"; readonly zuege: readonly Kandidat[] }
  | { readonly art: "fehler"; readonly meldung: string };

/** Schon gerechnete Stellungen dieser Sitzung: Beim Blättern stehen sie sofort wieder da. */
const gerechnet = new Map<string, readonly Kandidat[]>();

/**
 * Die Kandidaten aus der Bewertung der Engine, der beste zuerst.
 * Beispiel: Grundstellung → drei Züge wie „e4“, „d4“, „Nf3“ mit ihrem Wert, jeder nur der erste
 * Zug seiner Variante. Sonderfall: Gibt es nur einen legalen Zug, steht nur dieser da.
 */
export function kandidatenAus(fen: string, bewertung: Bewertung): Kandidat[] {
  return bewertung.varianten.slice(0, KANDIDATENZAHL).flatMap(({ zuege, wert }) => {
    const san = zuege[0] ? uciZuSan(fen, zuege[0]) : null;
    return san ? [{ san, wert }] : [];
  });
}

/** Der Schalter „Beste Züge“ mit Merker; Vorgabe aus, damit niemand ungefragt Hilfe bekommt. */
export function useKandidatenschalter(): { an: boolean; schalte: () => void } {
  const [an, setzeAn] = useState(() => liesMerker(MERKER) === AN);
  const schalte = useCallback(() => {
    schreibeMerker(MERKER, an ? "aus" : AN);
    setzeAn(!an);
  }, [an]);
  return { an, schalte };
}

/**
 * Rechnet die Kandidaten einer Stellung. Für eine andere Stellung wird der Nutzer des Hooks neu
 * angelegt (key = FEN), damit nie Züge der vorigen Stellung dastehen.
 * Sonderfall: Bei Matt oder Patt gibt es keinen Zug; dann rechnet nichts.
 */
export function useKandidaten(fen: string): Kandidatenstand {
  const [stand, setzeStand] = useState<Kandidatenstand>(() => {
    const zuege = endwert(fen) === null ? gerechnet.get(fen) : [];
    return zuege ? { art: "fertig", zuege } : { art: "rechnet" };
  });
  useEffect(() => {
    if (gerechnet.has(fen) || endwert(fen) !== null) return;
    let aktiv = true;
    engine
      .bewerte(fen, RECHENZEIT_MS, KANDIDATENZAHL)
      .then((bewertung) => {
        if (!aktiv) return;
        const zuege = kandidatenAus(fen, bewertung);
        gerechnet.set(fen, zuege);
        setzeStand({ art: "fertig", zuege });
      })
      .catch((fehler: unknown) => {
        if (!aktiv || fehler instanceof AuftragAbgebrochen) return;
        console.error("Beste Züge fehlgeschlagen:", fehler);
        setzeStand({
          art: "fehler",
          meldung: fehler instanceof Error ? fehler.message : String(fehler),
        });
      });
    return () => {
      aktiv = false;
      engine.stoppe();
    };
  }, [fen]);
  return stand;
}
