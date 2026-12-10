/**
 * Zeitklasse einer Partie aus ihrer Bedenkzeit (R51, Anzeigeteil).
 *
 * Rolle im Gesamtbild: Wunsch des Autors (23.10.2026): Partien nach Bullet, Blitz, Schnellschach
 * und klassisch unterscheiden. Die Klasse wird nur aus der gespeicherten Bedenkzeit abgeleitet
 * (kein neues Speicherformat); Wertung und „besiegt“ je Zeitklasse stehen in spiel/wertung.ts
 * und speicher/besiegt.ts.
 * Regel wie bei Lichess: geschätzte Dauer = Grundzeit + 40 × Zuschlag; unter 3 Minuten Bullet,
 * unter 8 Blitz, unter 25 Schnellschach, sonst klassisch.
 * Abhängigkeiten: spiel/uhr.ts (Uhreinstellung), abenteuer/regeln/zeitwertung.ts (Grenzen und
 * Klassen; seit der Durchsicht der Doppelstrukturen 10.12.2026 nur dort, vorher hier kopiert).
 */
import {
  klasseDerBedenkzeit,
  ZEITWERTUNG_KLASSEN,
  type Zeitwertungsklasse,
} from "../abenteuer/regeln/zeitwertung";
import type { Uhreinstellung } from "./uhr";

/** Die Zeitklassen nach Lichess, von der schnellsten zur langsamsten. */
export const ZEITKLASSEN = ZEITWERTUNG_KLASSEN;
export type Zeitklasse = Zeitwertungsklasse;

/**
 * Die Zeitklasse einer Bedenkzeit; null ohne Uhr.
 * Beispiel: 3 + 2 → 3 Minuten + 80 Sekunden = 260 s → Blitz; 10 + 0 → 600 s → Schnellschach;
 * 60 + 0 → klassisch.
 */
export function zeitklasse(uhr: Uhreinstellung | null | undefined): Zeitklasse | null {
  return uhr ? klasseDerBedenkzeit(uhr.grundzeitMs, uhr.zuschlagMs) : null;
}
