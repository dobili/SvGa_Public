/**
 * Revanchen der Gegnergalerie und Stärkevergleich einer Partie (Schach-Abenteuer, 6.12.2026).
 *
 * Warum eigene Datei: spielstand.ts blieb so unter 400 Zeilen (Regel 4); spielstand.ts gibt beide
 * Typen weiter, damit bestehende Importe gelten.
 */
import type { Ausgang } from "./partie";

/** Gegner gegen Held in Elo zu Beginn einer Partie. Beispiel: { gegner: 1100, held: 850 }. */
export interface Staerkevergleich {
  readonly gegner: number;
  readonly held: number;
}

/**
 * Eine Revanche aus der Gegnergalerie (Wunsch des Autors, 6.12.2026; regeln/revanche.ts): eine
 * freie Partie ohne Folgen für die Geschichte. Sie steht nicht im Protokoll, weil Münzen,
 * Überheblichkeit, Sammlung und Rückblick das Protokoll lesen; hier zählt sie nur für Bilanz und
 * Erfolge.
 */
export interface Revanche {
  /** Kennung des Gegnerprofils, etwa „ironwood.bigJoe“ oder „herausforderer.tom“. */
  readonly gegner: string;
  readonly ausgang: Ausgang;
  /** Ende der Partie (ISO). */
  readonly beendet: string;
  readonly staerkevergleich?: Staerkevergleich;
}
