/**
 * Der gespeicherte Vermerk über eine gezeigte Seite „Akt N geschafft“ (5: der Abspann).
 *
 * Warum: Mit dem Zeitpunkt zählen Funde und Nebenaufgaben zum richtigen Akt. Orte, Clubnadeln und
 * Aufgaben haben keinen Zeitpunkt; für sie steht hier, wie viele es beim Zeigen waren. Seiten aus
 * Ständen vor diesem Vermerk haben keine Zahlen.
 * Rolle im Gesamtbild: Feld `aktseiten` in spielstand.ts, gerechnet in regeln/aktseite.ts, gelesen in
 * speicher/abenteuerstandLesen.ts.
 */

/** Eine gezeigte Seite: Akt, Zeitpunkt (ISO) und Zwischenstand für den nächsten Akt. */
export interface GezeigteAktseite {
  readonly akt: number;
  readonly gezeigt: string;
  readonly orte?: number;
  readonly nadeln?: number;
  readonly aufgaben?: number;
}
