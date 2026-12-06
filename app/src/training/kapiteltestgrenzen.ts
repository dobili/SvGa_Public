/**
 * Zahlen des Kapiteltests (Wunsch des Autors, 6.12.2026): Länge, Mindestzahl, Kapitel mit Test
 * und Bestehensgrenze 80 %.
 *
 * Rolle im Gesamtbild: Ohne Abhängigkeiten, damit Speicher (speicher/kapiteltests.ts), Lernpfad und
 * die Extras (extraliste.ts) sie lesen, ohne Schachcode zu laden; training/kapiteltest.ts reicht
 * alles weiter.
 * Abhängigkeiten: keine.
 */
/** So viele Aufgaben hat ein voller Test (Wunsch des Autors). */
export const TESTLAENGE = 10;
/**
 * Weniger Aufgaben ergeben keinen Test. Warum: Kapitel 0 (Notation) hat nur eine Übung mit Zug am
 * Brett und keine Warum-Frage; ein „Test“ aus einer Aufgabe wäre keine Prüfung. Sein Abschluss
 * bleiben die Übungen und der Koordinatentrainer (Entscheidung vom 6.12.2026).
 */
export const MINDESTAUFGABEN = 3;
/**
 * Kapitel mit Test, nach den Buchdaten (kapiteltest.test.ts prüft die Liste gegen testvorrat).
 * Warum fest: Lernpfad und Profil laden keine Kapiteldateien, sollen aber die Tests zählen.
 */
export const KAPITEL_MIT_TEST: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
/** Bestanden ab diesem Anteil in Prozent (8 von 10). */
export const BESTEHENSPROZENT = 80;
const HUNDERT = 100;

/**
 * Richtige Antworten, ab denen ein Test mit `gesamt` Aufgaben bestanden ist: 80 %, aufgerundet.
 * Beispiel: 10 → 8; 6 → 5; 3 → 3. Sonderfall: 0 Aufgaben → 0 (ein leerer Test besteht nie).
 */
export function bestehensgrenze(gesamt: number): number {
  return Math.ceil((gesamt * BESTEHENSPROZENT) / HUNDERT);
}

/** Bestanden? Beispiel: 8 von 10 → ja; 7 von 10 → nein; 0 von 0 → nein. */
export function istBestanden(richtig: number, gesamt: number): boolean {
  return gesamt > 0 && richtig >= bestehensgrenze(gesamt);
}
