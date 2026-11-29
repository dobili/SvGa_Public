/**
 * Figurenblick für Tests: Wo stehen die Figuren der Karte gerade (Kachelfelder)? Ein Dialog kann sie
 * mit `#gehe` versetzt haben; die Szenendaten kennen nur den Startplatz.
 *
 * Warum: Der Spieler-Durchlauf (tests/durchlauf) suchte versetzte Figuren an ihrem Szenenplatz und
 * meldete „kein Aktionsknopf“ (Abe am Leuchtturm, Victor in der Halle, 29.11.2026). Er liest jetzt
 * `globalThis.__abenteuerFiguren()`, eine reine Lesefunktion ohne Wirkung auf das Spiel.
 * Rolle im Gesamtbild: gesetzt von oberwelt/useWeltladen.ts beim Start einer Karte; die Daten kommen
 * aus der Aufstellung der Szene (auftrittsschicht.ts, aufgestellteFiguren).
 * Abhängigkeiten: kern.ts (szeneAus).
 */
import type { Oberweltkern } from "./kern";
import { szeneAus } from "./kern";

/** Sichtbare Figuren der laufenden Karte nach Name, mit Feld; null ohne Szene. */
export type Figurenblick = () => Readonly<Record<string, { x: number; y: number }>> | null;

/** Meldet die Lesefunktion am globalen Objekt an (überschreibt die der vorigen Karte). */
export function meldeFigurenblick(k: Oberweltkern): void {
  const blick: Figurenblick = () => {
    const aufstellung = szeneAus(k.spiel)?.aufstellung();
    return aufstellung ? Object.fromEntries(aufstellung.figuren) : null;
  };
  (globalThis as { __abenteuerFiguren?: Figurenblick }).__abenteuerFiguren = blick;
}
