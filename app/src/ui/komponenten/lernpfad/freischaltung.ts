/**
 * Freischaltungen auf dem Lernpfad als Daten (Wunsch des Autors, 18.12.2026): Was auf der Karte
 * „Dein Weg durchs Buch“ neu frei ist, soll man dort vor den eigenen Augen frei werden sehen.
 *
 * Rolle im Gesamtbild: Jede Freischaltung hat einen Schlüssel: eine fertige Station
 * („station:3“), ein bestandener Kapiteltest („test:3“), ein Orden einer Etappe
 * („orden:eroeffnung“) und ein verdientes Stück eines Bündels der Nebenaufgaben
 * („stueck:1:abzeichen:erstesMatt“, mit dem Kapitel, bei dem es steht). Der Merker
 * „lernpfadFreigeschaltet“ hält die Schlüssel, die der Leser schon gesehen hat. Was im Stand
 * steht, aber nicht im Merker, ist neu: Lernpfad.tsx zeigt es erst im alten Zustand
 * (zurueckhalten), rückt es ins Bild und schaltet es dann sichtbar frei; der Wächter
 * (Freischaltwaechter.tsx) öffnet die Karte dafür von selbst. Kein Feld im Spielstand.
 * Abhängigkeiten: lernpfad.ts (Etappen, Stationen), erfolge/erfolgsstuecke.ts, app/merker.ts.
 */
import { liesMerker, schreibeMerker } from "../../../app/merker";
import { verdientSchluessel, type Erfolgsstueck } from "../erfolge/erfolgsstuecke";
import type { Etappe } from "./lernpfad";

/** Name des Merkers mit den schon gesehenen Freischaltungen (JSON-Liste von Schlüsseln). */
export const MERKER_FREIGESCHALTET = "lernpfadFreigeschaltet";

/** Nebenaufgaben je Kapitel, wie sie der Weg bekommt. */
export type Nebenaufgabenkarte = ReadonlyMap<number, readonly Erfolgsstueck[]>;

/** Schlüssel eines verdienten Stücks bei einem Kapitel. */
function stueckschluessel(kapitel: number, stueck: Erfolgsstueck): string {
  return `stueck:${kapitel}:${verdientSchluessel(stueck)}`;
}

/**
 * Alle Freischaltungen, die gerade gelten. Beispiel: Kapitel 0 fertig, Abzeichen „Erste Partie“
 * → ["station:0", "stueck:0:abzeichen:erstePartie"].
 */
export function freischaltungen(
  etappen: readonly Etappe[],
  nebenaufgaben: Nebenaufgabenkarte,
): string[] {
  const schluessel: string[] = [];
  for (const etappe of etappen) {
    for (const s of etappe.stationen) {
      if (s.fertig) schluessel.push(`station:${s.kapitel}`);
      if (s.testBestanden) schluessel.push(`test:${s.kapitel}`);
    }
    if (etappe.ordenVerdient) schluessel.push(`orden:${etappe.teil}`);
  }
  for (const [kapitel, stuecke] of nebenaufgaben) {
    for (const st of stuecke) if (st.verdient) schluessel.push(stueckschluessel(kapitel, st));
  }
  return schluessel;
}

/** Was im Stand steht, aber noch nicht gesehen ist; in der Reihenfolge des Stands. */
export function neueFreischaltungen(
  jetzt: readonly string[],
  gesehen: ReadonlySet<string>,
): string[] {
  return jetzt.filter((s) => !gesehen.has(s));
}

/**
 * Etappen und Nebenaufgaben, wie sie vor diesen Freischaltungen aussahen. Beispiel: neu
 * „station:3“ → Station 3 nicht fertig (Stand und Ring bleiben); neu „stueck:1:…“ → das Stück
 * im Bündel von Kapitel 1 nicht verdient.
 */
export function zurueckhalten(
  etappen: readonly Etappe[],
  nebenaufgaben: Nebenaufgabenkarte,
  neu: ReadonlySet<string>,
): { etappen: Etappe[]; nebenaufgaben: Nebenaufgabenkarte } {
  const alteEtappen = etappen.map((e) => ({
    ...e,
    ordenVerdient: e.ordenVerdient && !neu.has(`orden:${e.teil}`),
    stationen: e.stationen.map((s) => ({
      ...s,
      fertig: s.fertig && !neu.has(`station:${s.kapitel}`),
      testBestanden: s.testBestanden && !neu.has(`test:${s.kapitel}`),
    })),
  }));
  const alteAufgaben = new Map(
    [...nebenaufgaben].map(([kapitel, stuecke]) => [
      kapitel,
      stuecke.map((st) =>
        st.verdient && neu.has(stueckschluessel(kapitel, st)) ? { ...st, verdient: false } : st,
      ),
    ]),
  );
  return { etappen: alteEtappen, nebenaufgaben: alteAufgaben };
}

/**
 * Die testid des Elements auf dem Weg, das eine Freischaltung zeigt (Stationen.tsx,
 * Nebenaufgaben.tsx). Beispiel: "test:3" → "lernpfad-station-3"; "orden:endspiel" →
 * "lernpfad-orden-endspiel"; "stueck:1:abzeichen:erstesMatt" → "nebenaufgaben-1".
 */
export function zielDerFreischaltung(schluessel: string): string {
  const [art, wert = ""] = schluessel.split(":");
  if (art === "orden") return `lernpfad-orden-${wert}`;
  if (art === "stueck") return `nebenaufgaben-${wert}`;
  return `lernpfad-station-${wert}`;
}

/** Die gesehenen Freischaltungen; null, wenn der Merker fehlt (erster Start, nichts melden). */
export function liesGesehen(): Set<string> | null {
  const text = liesMerker(MERKER_FREIGESCHALTET);
  if (text === null) return null;
  try {
    const liste: unknown = JSON.parse(text);
    return new Set(Array.isArray(liste) ? liste.filter((x) => typeof x === "string") : []);
  } catch (fehler) {
    console.warn("Merker der Freischaltungen unlesbar, er beginnt neu:", fehler);
    return null;
  }
}

/** Ob dieser Start ohne Merker und ohne jede Freischaltung begann (neuer Leser, gelöschte Daten). */
let leerBegonnen = false;

/**
 * Die gesehenen Freischaltungen für diesen Stand. Fehlt der Merker, gilt: Steht schon etwas frei
 * (Leser vor dem 18.12.2026), wird es still gemerkt und nicht gezeigt; steht noch nichts frei
 * (neuer Leser, nach „Alle Daten löschen“), wird nichts geschrieben, und alles, was in dieser
 * Sitzung frei wird, gilt als neu. Beispiel: neuer Leser, erste Übung gelöst → das Abzeichen
 * „Erste Übung“ ist neu.
 */
export function gesehenFuer(jetzt: readonly string[]): Set<string> {
  const gesehen = liesGesehen();
  if (gesehen) return gesehen;
  if (jetzt.length === 0 || leerBegonnen) {
    leerBegonnen = true;
    return new Set();
  }
  merkeGesehen(jetzt);
  return new Set(jetzt);
}

/** Merkt den ganzen Stand als gesehen. */
export function merkeGesehen(jetzt: readonly string[]): void {
  schreibeMerker(MERKER_FREIGESCHALTET, JSON.stringify(jetzt));
}
