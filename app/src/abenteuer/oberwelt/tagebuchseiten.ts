/**
 * Die Kategorien des Clubtagebuchs (Seiten und Lesezeichen) und die Kennungen ihrer Elemente.
 *
 * Warum: Tagebuch als Buch mit Lesezeichen (Wunsch des Autors, 29.11.2026); die Reihenfolge hier
 * ist die Reihenfolge der Lesezeichen. „Sammlung“ (Erweiterung K, 5.12.2026) steht gleich hinter den
 * Funden, weil sie deren Fortschritt fortführt. Eigene Datei, weil Komponenten-Dateien nur Komponenten
 * ausführen sollen (schnelles Neuladen beim Entwickeln).
 * Rolle im Gesamtbild: gelesen von oberwelt/Tagebuch.tsx und oberwelt/Tagebuchreiter.tsx.
 * Abhängigkeiten: keine.
 */

/** Die Kategorien des Tagebuchs in der Reihenfolge der Lesezeichen. */
export const TAGEBUCHSEITEN = [
  "aufgaben",
  "geschichte",
  "clubs",
  "karten",
  "gegner",
  "funde",
  "sammlung",
  "notizen",
  "partien",
] as const;

export type Tagebuchseitenname = (typeof TAGEBUCHSEITEN)[number];

/** Kennung der Seite für `aria-controls` und `aria-labelledby`. */
export const seitenId = (seite: Tagebuchseitenname) => `abenteuer-tagebuch-seite-${seite}`;
export const reiterId = (seite: Tagebuchseitenname) => `abenteuer-tagebuch-reiter-${seite}`;
