/**
 * Erinnerung an die Datensicherung: Wann erscheint das Band oben, und was merkt sich das Gerät?
 *
 * Rolle im Gesamtbild: Wunsch des Autors (6.12.2026): „Sicherung als Datei mit Erinnerung, sobald
 * es echte Leser gibt: der Speicher liegt nur im Browser.“ Das Band (ui/komponenten/hinweise/
 * SicherungsHinweis.tsx) erscheint, wenn eine Sicherung nach dem gewählten Abstand fällig ist
 * (speicher/sicherung.ts: zwei oder vier Wochen, nie; Safari im Browser eine Woche). Dazu bleibt
 * die Antwort des Autors auf Q4 (15.10.2026): Wer noch nie gesichert hat, wird schon nach vier
 * Stunden App-Zeit erinnert; gezählt wird nur die Zeit, in der die App sichtbar ist. Nach einer
 * Sicherung gilt nur noch der Abstand, sonst überholten die vier Stunden die gewählten Wochen bei
 * jedem, der täglich liest. Nie in den ersten Tagen nach dem ersten Start, und „Später“ gibt eine
 * Woche Ruhe. App-Zeit und Ruhe sind Merker auf dem Gerät (wie die Koordinaten): Sie gehören zu
 * diesem Gerät, nicht zum Lernstand.
 * Abhängigkeiten: app/merker.ts, speicher/sicherung.ts.
 */
import type { Nutzerdaten } from "../speicher/format";
import { hatEigeneDaten, inhaltsangabe, sicherungFaellig } from "../speicher/sicherung";
import { liesMerker, schreibeMerker } from "./merker";

const MS_JE_STUNDE = 3_600_000;
const MS_JE_TAG = 86_400_000;
/** Nach so vielen Stunden App-Zeit ohne erste Sicherung erscheint der Hinweis (Q4 des Autors). */
export const HINWEIS_NACH_STUNDEN = 4;
const HINWEIS_NACH_MS = HINWEIS_NACH_STUNDEN * MS_JE_STUNDE;
/** In den ersten Tagen nach dem ersten Start bleibt die App still (erst ankommen, dann sichern). */
export const ERSTE_TAGE_RUHIG = 3;
/** „Später“ gibt so viele Tage Ruhe. */
export const RUHE_TAGE = 7;

const MERKER_ZEIT = "appzeit";
/** Merker: Ende der Ruhe nach „Später“ (ISO 8601). */
export const MERKER_RUHE = "sicherungsruhe";

/** Gezählte App-Zeit seit einer bestimmten Sicherung (null: noch nie gesichert). */
export interface Appzeit {
  readonly seitSicherung: string | null;
  readonly ms: number;
}

/** Alles, was über die Erinnerung entscheidet. */
export interface Erinnerungslage {
  readonly daten: Nutzerdaten;
  readonly jetzt: Date;
  readonly appzeit: Appzeit;
  /** Ende der Ruhe nach „Später“ (ISO 8601) oder null. */
  readonly ruheBis: string | null;
  /** Safari im Browser, nicht installiert: höchstens eine Woche Abstand. */
  readonly safariImBrowser: boolean;
}

/**
 * Zählt App-Zeit dazu. Hat sich die letzte Sicherung geändert, beginnt die Zählung neu.
 * Beispiel: {seit: null, ms: 3 h} plus 1 h → 4 h; nach einer Sicherung am 15.10. → 1 h ab dann.
 */
export function zaehle(stand: Appzeit, letzteSicherung: string | null, plusMs: number): Appzeit {
  const gleich = stand.seitSicherung === letzteSicherung;
  return { seitSicherung: letzteSicherung, ms: (gleich ? stand.ms : 0) + plusMs };
}

/** Vier Stunden App-Zeit, ohne je gesichert zu haben (Q4)? */
function vierStundenOhneSicherung(lage: Erinnerungslage): boolean {
  const { daten, appzeit } = lage;
  return (
    daten.letzteSicherung === null &&
    appzeit.seitSicherung === null &&
    appzeit.ms >= HINWEIS_NACH_MS
  );
}

/** Läuft noch die Ruhe nach „Später“ oder sind es die ersten Tage nach dem ersten Start? */
function ruhig(lage: Erinnerungslage): boolean {
  const jetzt = lage.jetzt.getTime();
  const alterTage = (jetzt - new Date(lage.daten.angelegt).getTime()) / MS_JE_TAG;
  if (alterTage < ERSTE_TAGE_RUHIG) return true;
  if (lage.ruheBis === null) return false;
  const ende = new Date(lage.ruheBis).getTime();
  return !Number.isNaN(ende) && jetzt < ende;
}

/**
 * Ist die Erinnerung an die Datensicherung fällig?
 *
 * Warum: Sie soll kommen, sobald es etwas zu verlieren gibt, aber nicht drängeln.
 * Eingaben: Daten, Zeitpunkt, App-Zeit, Ruhe nach „Später“, Safari im Browser.
 * Ausgabe: true, wenn der Abstand um ist (oder vier Stunden ohne erste Sicherung), es eigene Daten
 * gibt, die Einstellung nicht „nie“ ist, die ersten drei Tage und die Ruhe vorbei sind.
 * Beispiel: Übung am 1.11. gelöst, nie gesichert, Vorgabe vier Wochen → am 29.11. fällig.
 * Sonderfall: Die Einstellung „nie“ schaltet auch die vier Stunden ab.
 */
export function erinnerungFaellig(lage: Erinnerungslage): boolean {
  const { daten, jetzt, safariImBrowser } = lage;
  if (daten.einstellungen.sicherungserinnerung === "nie" || ruhig(lage)) return false;
  if (!hatEigeneDaten(inhaltsangabe(daten))) return false;
  return sicherungFaellig(daten, jetzt, safariImBrowser) || vierStundenOhneSicherung(lage);
}

/** Ende der Ruhe, wenn der Leser jetzt „Später“ wählt (eine Woche). */
export function ruheEnde(jetzt: Date): string {
  return new Date(jetzt.getTime() + RUHE_TAGE * MS_JE_TAG).toISOString();
}

/** Der gespeicherte Stand; ein fehlender oder kaputter Merker zählt als „noch nichts gezählt“. */
export function liesAppzeit(): Appzeit {
  const roh = liesMerker(MERKER_ZEIT);
  if (!roh) return { seitSicherung: null, ms: 0 };
  try {
    const wert: unknown = JSON.parse(roh);
    if (typeof wert === "object" && wert !== null && "ms" in wert && "seitSicherung" in wert) {
      const { ms, seitSicherung } = wert;
      if (typeof ms === "number" && (seitSicherung === null || typeof seitSicherung === "string"))
        return { seitSicherung, ms };
    }
  } catch (fehler) {
    console.warn("App-Zeit nicht lesbar, Zählung beginnt neu:", fehler);
  }
  return { seitSicherung: null, ms: 0 };
}

/** Merkt sich auf dem Gerät, wie lange die App seit der letzten Datensicherung sichtbar war. */
export function schreibeAppzeit(stand: Appzeit): void {
  schreibeMerker(MERKER_ZEIT, JSON.stringify(stand));
}

/** Ende der Ruhe nach „Später“, oder null. */
export function liesRuhe(): string | null {
  return liesMerker(MERKER_RUHE);
}

/** Merkt „Später“: eine Woche Ruhe ab jetzt. */
export function merkeRuhe(jetzt: Date): string {
  const ende = ruheEnde(jetzt);
  schreibeMerker(MERKER_RUHE, ende);
  return ende;
}
