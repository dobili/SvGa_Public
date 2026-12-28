/**
 * Warteziele und die Meldung der Oberwelt, ob die Welt gerade frei ist (Spieluhr, 22.11.2026).
 *
 * Warum ein eigener kleiner Speicher: Das Spielmenü liegt in der Hülle (anbindung/), die Oberwelt
 * darunter; beide kennen einander nicht. „Speichern“ im Menü (Sicherungsknopf.tsx) geht nur in freier
 * Welt und liest das hier. Gewartet wird seit dem 28.12.2026 im Zeitfenster (Warteauswahl.tsx).
 * Rolle im Gesamtbild: Bindeglied ohne React-Kontext. Abhängigkeiten: React (useSyncExternalStore).
 */
import { useSyncExternalStore } from "react";

/** Wie lange oder bis wann gewartet wird (regeln/spieluhr.ts, nachWarten). */
export type Warteziel = "stunde" | "zweiStunden" | "morgen" | "mittag" | "abend" | "nacht";
/** In der Reihenfolge der Knöpfe: erst die kurzen Spannen, dann die Tageszeiten. */
export const WARTEZIELE: readonly Warteziel[] = [
  "stunde",
  "zweiStunden",
  "morgen",
  "mittag",
  "abend",
  "nacht",
];

/** Ist die Welt frei (kein Gespräch, kein Fenster)? */
export interface Wartelage {
  readonly moeglich: boolean;
}

let lage: Wartelage | null = null;
const zuhoerer = new Set<() => void>();

/** Die Oberwelt meldet ihre Lage (null: keine Oberwelt). */
export function meldeWartelage(neu: Wartelage | null): void {
  if (neu?.moeglich === lage?.moeglich) return;
  lage = neu;
  for (const z of zuhoerer) z();
}

/** Die aktuelle Lage für React. */
export function useWartelage(): Wartelage | null {
  return useSyncExternalStore(
    (z) => {
      zuhoerer.add(z);
      return () => zuhoerer.delete(z);
    },
    () => lage,
  );
}
