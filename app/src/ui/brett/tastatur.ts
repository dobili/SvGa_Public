/**
 * Bedienung des Brettes mit der Tastatur: Pfeiltasten wechseln das Feld.
 *
 * Rolle im Gesamtbild: Das Brett ist für Tastatur und Bildschirmleser ein einziger Tabstopp
 * (roving tabindex, Knopfschicht.tsx); vorher führte Tab nacheinander über alle 64 Felder
 * (Prüfung rv2, 12/2026). Die Pfeile gehen in die Richtung, in die das Feld auf dem Bildschirm
 * liegt, auch bei gedrehtem Brett. Reine Rechenfunktionen, ohne React, damit sie testbar sind.
 * Abhängigkeiten: keine.
 */

const LINIEN = "abcdefgh";
const ERSTE_REIHE = 1;
const LETZTE_REIHE = 8;

/** Die Tasten, die das Feld wechseln, mit ihrer Richtung auf dem Bildschirm (rechts, oben). */
const RICHTUNGEN: Readonly<Record<string, readonly [number, number]>> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

/** Wechselt diese Taste das Feld? Beispiel: istFeldtaste("ArrowUp") → true, „Enter“ → false. */
export function istFeldtaste(taste: string): boolean {
  return taste in RICHTUNGEN;
}

/**
 * Das Nachbarfeld in Richtung einer Pfeiltaste, so wie das Brett gerade auf dem Bildschirm liegt.
 *
 * Eingaben: Feld wie „e4“, Taste (KeyboardEvent.key), ob das Brett aus Sicht von Schwarz steht.
 * Ausgabe: das Nachbarfeld; am Rand bleibt es beim selben Feld; null bei ungültigem Feld oder
 * einer anderen Taste.
 * Beispiel: („e4“, „ArrowUp“, normal) → „e5“; gedreht → „e3“; („h4“, „ArrowRight“) → „h4“.
 */
export function nachbarfeld(feld: string, taste: string, gedreht: boolean): string | null {
  const richtung = RICHTUNGEN[taste];
  const linie = LINIEN.indexOf(feld.charAt(0));
  const reihe = Number(feld.charAt(1));
  if (!richtung || feld.length !== 2 || linie < 0 || reihe < ERSTE_REIHE || reihe > LETZTE_REIHE)
    return null;
  const vorzeichen = gedreht ? -1 : 1;
  const neueLinie = Math.min(LINIEN.length - 1, Math.max(0, linie + richtung[0] * vorzeichen));
  const neueReihe = Math.min(LETZTE_REIHE, Math.max(ERSTE_REIHE, reihe + richtung[1] * vorzeichen));
  return `${LINIEN.charAt(neueLinie)}${neueReihe}`;
}

/**
 * Das Feld, auf dem der Tabstopp des Brettes liegt.
 *
 * Eingaben: zuletzt mit der Tastatur besuchtes Feld (oder null), ausgewählte Figur, Felder mit
 * ziehbaren Figuren, alle Felder in Bildschirmreihenfolge.
 * Ausgabe: das erste davon, das es gibt; zuletzt das Feld oben links.
 * Beispiel: (null, null, ["e2", "d2"], …) → „e2“: Wer mit Tab aufs Brett kommt, steht gleich
 * auf einer eigenen Figur.
 */
export function tabfeld(
  besucht: string | null,
  ausgewaehlt: string | null,
  greifbar: readonly string[],
  felder: readonly string[],
): string {
  return besucht ?? ausgewaehlt ?? greifbar[0] ?? felder[0] ?? "a8";
}
