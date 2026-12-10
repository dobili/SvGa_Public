/**
 * Farbausgleich (Befund des Autors, 10.12.2026: „fast immer Weiß“). Partien mit Farbe „zufall“
 * würfelten bisher jedes Mal neu; zusammen mit den fest weißen Begegnungen (Stellungen des Buches
 * haben meist Weiß am Zug) spielte der Held deutlich öfter Weiß, auch in Serien.
 * Jetzt zählt der Spielstand die Farben aller begonnenen Partien (`farbbilanz`: Weiß minus Schwarz),
 * und „zufall“ gleicht aus: Je mehr Weiß vorn liegt, desto wahrscheinlicher Schwarz; ab
 * GRENZE Partien Vorsprung sicher die andere Farbe. So wechseln sich die Farben mit etwas Zufall
 * ab, ohne lange Serien. Feste Farben bleiben, wo die Geschichte sie verlangt, und zählen mit.
 * Abhängigkeiten: keine.
 */
import type { Color } from "chessops/types";

/** Ab so viel Vorsprung einer Farbe kommt sicher die andere. */
export const GRENZE = 2;

/**
 * Die Farbe einer Partie mit „zufall“. Eingaben: Bilanz (Weiß minus Schwarz), Zufall in [0, 1).
 * Beispiel: Bilanz 0 → je zur Hälfte; +1 → Weiß mit 25 %; +2 → sicher Schwarz.
 */
export function ausgleichsfarbe(bilanz: number, zufall: () => number): Color {
  const weiss = Math.min(1, Math.max(0, 0.5 - bilanz / (2 * GRENZE)));
  return zufall() < weiss ? "white" : "black";
}

/** Die Bilanz nach einer begonnenen Partie in dieser Farbe. Beispiel: (1, „black“) → 0. */
export function bilanzNach(bilanz: number | undefined, farbe: Color): number {
  return (bilanz ?? 0) + (farbe === "white" ? 1 : -1);
}
