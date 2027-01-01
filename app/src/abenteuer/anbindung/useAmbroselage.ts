/**
 * Ambroses Lage in der laufenden Partie: Sitzt er daneben, was braucht der Plan des Tischgesprächs
 * für seine Kommentare, und wie heißt die Eröffnung?
 *
 * Rolle im Gesamtbild: Brücke zwischen Partie, Spielstand und den Regeln (regeln/ambroseambrett.ts);
 * genutzt von Tischgespraech.tsx (Kommentare) und Coachblick.tsx (Gesicht).
 * Warum die Phasen gemerkt werden: phaseVon rechnet je Stellung eine ganze Stellungsanalyse; nach
 * jedem Halbzug kommt so nur eine neue dazu.
 * Abhängigkeiten: spiel/phasen.ts, schach/theorienamen.ts, regeln/ambroseambrett.ts,
 * anbindung/ambrosewerte.ts, anbindung/useBegegnung.ts, anbindung/useGegnerliste.ts, anbindung/dienste.ts.
 */
import { useMemo } from "react";
import { theorieknoten, type Theoriequellen } from "../../schach/theorie";
import { theorienamen } from "../../schach/theorienamen";
import { GRUNDSTELLUNG } from "./partiestart";
import { phaseVon, type Phase } from "../../spiel/phasen";
import { stellungen, varianteDer, type Partie } from "../../spiel/partie";
import { ambroseSitztDaneben, type Ambroselage } from "../regeln/ambroseambrett";
import { wertungenZur } from "./ambrosewerte";
import { useAbenteuerstand } from "./dienste";
import { useBegegnung } from "./useBegegnung";
import { useGegnerliste } from "./useGegnerliste";

/** Phase je Stellung (FEN) der Partie, die gerade offen ist; eine neue Partie beginnt leer. */
let phasenspeicher: { partie: string; phasen: Map<string, Phase | null> } = {
  partie: "",
  phasen: new Map(),
};

/** Die Phase jeder Stellung der Partie, jede nur einmal gerechnet. */
function phasenDer(partie: Partie, fens: readonly string[]): (Phase | null)[] {
  if (phasenspeicher.partie !== partie.id)
    phasenspeicher = { partie: partie.id, phasen: new Map() };
  const { phasen } = phasenspeicher;
  return fens.map((fen) => {
    const bekannt = phasen.get(fen);
    if (bekannt !== undefined) return bekannt;
    const neu = phaseVon(fen);
    phasen.set(fen, neu);
    return neu;
  });
}

/** Früher verlassen heißt: Es war noch keine Eröffnung zu sehen (Halbzug). */
const FRUEHESTES_THEORIEENDE = 5;

/**
 * Wann die Partie die Theorie verließ und wie die Eröffnung bis dahin hieß: nur die Familie, ohne die
 * Varianten der Lichess-Liste (sie sind lang und auch im Deutschen englisch).
 * Beispiel: 1. e4 e5 2. Sf3 Sc6 3. Lb5 a6 4. La4 h5 → Halbzug 8, „Spanische Partie“.
 * Sonderfälle: noch in der Theorie, eigene Startstellung oder kein Name → null.
 */
export function eroeffnungBisZum(
  quellen: Theoriequellen,
  fens: readonly string[],
  sans: readonly string[],
): { readonly halbzug: number; readonly name: string } | null {
  if (!quellen.baum || fens[0] !== GRUNDSTELLUNG) return null;
  const halbzug = theorieknoten(quellen.baum, fens, sans).findIndex((k) => k === null);
  if (halbzug < FRUEHESTES_THEORIEENDE) return null;
  const name = theorienamen(quellen, fens.slice(0, halbzug), sans.slice(0, halbzug - 1)).aktuell;
  const familie = name?.split(":")[0]?.trim();
  return familie ? { halbzug, name: familie } : null;
}

/** Sitzt Ambrose in dieser Partie daneben (regeln/ambroseambrett.ts, ambroseSitztDaneben)? */
export function useAmbroseDaneben(partie: Partie): boolean {
  const stand = useAbenteuerstand();
  const begegnung = useBegegnung(partie.einstellung.abenteuer?.kennung ?? "");
  const gegner = useGegnerliste().liste.find((g) => g.kennung === begegnung?.gegner);
  return (
    stand !== null &&
    ambroseSitztDaneben({
      variablen: stand.dialogvariablen,
      begegnung,
      rolle: gegner?.rolle ?? null,
      kurzform: partie.einstellung.abenteuer?.kurzform !== undefined,
    })
  );
}

/** Ambroses Lage für den Plan mit dem Namen der Eröffnung; null, wenn er schweigt. */
export function useAmbroselage(
  partie: Partie,
  spricht: boolean,
  theorie: Theoriequellen | undefined,
): (Ambroselage & { readonly eroeffnung: string | null }) | null {
  return useMemo(() => {
    if (!spricht) return null;
    const fens = stellungen(partie);
    const gewoehnlich = varianteDer(partie) === undefined;
    const sans = partie.zuege.map((z) => z.san);
    const eroeffnung = gewoehnlich && theorie ? eroeffnungBisZum(theorie, fens, sans) : null;
    return {
      phasen: gewoehnlich ? phasenDer(partie, fens) : [],
      gewoehnlich,
      theorieende: eroeffnung?.halbzug ?? null,
      eroeffnung: eroeffnung?.name ?? null,
      wertung: gewoehnlich ? wertungenZur(partie) : undefined,
    };
  }, [partie, spricht, theorie]);
}
