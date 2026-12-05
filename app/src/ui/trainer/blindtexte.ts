/**
 * Kleine Texthilfen des Blindschach-Trainers, getrennt von den Komponenten (schnelles Neuladen
 * beim Entwickeln verlangt Dateien, die nur Komponenten ausführen).
 *
 * Rolle im Gesamtbild: Namen der festen Antworten („hell“, „ja“ …) für „Feld sehen“ und
 * „Stellung merken“ (BlindFelder.tsx, BlindMerken.tsx).
 * Abhängigkeiten: i18n.
 */
import { t } from "../../i18n/sprache";

const FESTE_ANTWORTEN = ["hell", "dunkel", "ja", "nein"] as const;

/**
 * Der Name einer festen Antwort in der Sprache der Oberfläche; andere Werte (Zahlen, Felder)
 * bleiben, wie sie sind.
 *
 * Beispiele: „hell“ → „hell“ (englisch „light“); „ja“ → „ja“; „3“ → „3“; „e4“ → „e4“.
 */
export function antwortname(wert: string): string {
  const bekannt = FESTE_ANTWORTEN.find((w) => w === wert);
  return bekannt ? t(`blindschach.antwort.${bekannt}`) : wert;
}
