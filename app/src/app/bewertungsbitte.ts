/**
 * Wann die App einmal freundlich um eine Bewertung im Play Store bittet.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (22.12.2026). Nur in der App aus dem Store (Fassung
 * „buch“), nie auf der Website. Regeln: erst nach fünf Lerntagen, nur an einem Tag, an dem der
 * Leser etwas geschafft hat, als Karte auf der Startseite (nie in einer Partie oder Aufgabe) und
 * nur an einem einzigen Tag. Die Karte fragt nicht vorab, ob die App gefällt: Google verbietet,
 * nur Zufriedene zum Bewerten zu schicken.
 * Abhängigkeiten: app/merker.ts, pwa/fassung.ts, training/kurzplaene.ts, speicher.
 */
import { fassung, PAKETNAMEN, type Fassung } from "../pwa/fassung";
import type { Nutzerdaten } from "../speicher/format";
import { lerntage } from "../speicher/aktivitaet";
import { tagesschluessel } from "../training/kurzplaene";
import { liesMerker, schreibeMerker } from "./merker";

/** Merker: Tag der Bitte („2026-12-22“) oder „erledigt“ nach einem Tipp. */
const MERKER_BEWERTUNG = "bewertungsbitte";
const ERLEDIGT = "erledigt";
/** Erst wer die App an so vielen Tagen benutzt hat, kann sie beurteilen. */
export const BEWERTUNG_AB_LERNTAGEN = 5;

/** Früher als jeder Lerntag. */
const ERSTER_TAG = "0000-01-01";

/** Die Seite der App im Play Store. */
export const STORESEITE = `https://play.google.com/store/apps/details?id=${PAKETNAMEN.buch}`;

/**
 * Ist heute der Tag für die Bitte?
 * Beispiel: sechster Lerntag, heute schon gelernt, noch nie gefragt → ja; am Tag danach nein.
 */
export function bewertungFaellig(
  daten: Nutzerdaten,
  jetzt: Date,
  aktuelleFassung: Fassung = fassung(),
  merker: string | null = liesMerker(MERKER_BEWERTUNG),
): boolean {
  if (aktuelleFassung !== "buch") return false;
  const heute = tagesschluessel(jetzt);
  if (merker !== null && merker !== heute) return false;
  const tage = lerntage(daten.aktivitaet, ERSTER_TAG, heute);
  return tage.includes(heute) && tage.length >= BEWERTUNG_AB_LERNTAGEN;
}

/** Hält fest, dass die Karte heute zu sehen war; morgen kommt sie nicht wieder. */
export function merkeBewertungGezeigt(jetzt: Date): void {
  if (liesMerker(MERKER_BEWERTUNG) === null)
    schreibeMerker(MERKER_BEWERTUNG, tagesschluessel(jetzt));
}

/** Nach „Bewerten“ oder „Nein danke“ verschwindet die Karte für immer. */
export function erledigeBewertung(): void {
  schreibeMerker(MERKER_BEWERTUNG, ERLEDIGT);
}
