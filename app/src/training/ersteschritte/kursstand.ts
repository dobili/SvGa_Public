/**
 * Welche Lektionen der „Ersten Schritte“ geschafft sind.
 *
 * Rolle im Gesamtbild: Der Kursstand liegt wie der Startweg nur als Merker auf dem Gerät: Er
 * steuert Vorschläge und Häkchen, geht er verloren, wiederholt man höchstens ein paar Minuten. So
 * bleibt das Speicherformat der Leser unverändert (feste Regel seit dem Erscheinen des Buchs).
 * Abhängigkeiten: app/merker.ts, lektionen.ts.
 */
import { liesMerker, schreibeMerker } from "../../app/merker";
import { LEKTIONSKENNUNGEN, type Lektionskennung } from "./lektionen";

/** Merker der geschafften Lektionen, Kennungen mit Komma. */
export const MERKER_KURS = "ersteSchritte";

/** Die geschafften Lektionen in Kursreihenfolge; Unbekanntes fällt weg. */
export function geschaffteLektionen(): readonly Lektionskennung[] {
  const gemerkt = (liesMerker(MERKER_KURS) ?? "").split(",");
  return LEKTIONSKENNUNGEN.filter((kennung) => gemerkt.includes(kennung));
}

/** Merkt eine geschaffte Lektion. Beispiel: „turm“ gemerkt, dann „dame“ → „turm,dame“. */
export function merkeLektion(kennung: Lektionskennung): void {
  const neu = LEKTIONSKENNUNGEN.filter(
    (k) => k === kennung || geschaffteLektionen().includes(k),
  );
  schreibeMerker(MERKER_KURS, neu.join(","));
}

/** Die erste offene Lektion; null, wenn alle geschafft sind. */
export function naechsteLektion(
  geschafft: readonly Lektionskennung[] = geschaffteLektionen(),
): Lektionskennung | null {
  return LEKTIONSKENNUNGEN.find((k) => !geschafft.includes(k)) ?? null;
}
