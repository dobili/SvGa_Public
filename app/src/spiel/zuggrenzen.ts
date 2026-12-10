/**
 * Grenzen der Zugklassen: ab welchem Verlust in Bauerneinheiten ein Zug „?!“, „?“ oder „??“ heißt.
 *
 * Warum eigene Datei: Die Grenzen standen viermal im Code (spiel/auswertung.ts, spiel/elomodell.ts,
 * abenteuer/anbindung/kipppunkt.ts und partieergebnis.ts). Liefen sie auseinander, nennte die
 * Auswertung einen Zug Patzer, den die Besprechung im Abenteuer nur Fehler nennt (Durchsicht der
 * Doppelstrukturen, 10.12.2026). Ohne Importe, damit auch Worker und das Spiel sie billig laden.
 * Regel: Konzept 8.3, Verlust ab 3 „??“, ab 1,2 „?“, ab 0,5 „?!“.
 * Abhängigkeiten: keine.
 */

/** Verlust in Bauern, ab dem ein Zug „??“ (Patzer) heißt. */
export const GRENZE_PATZER = 3;
/** Verlust in Bauern, ab dem ein Zug „?“ (Fehler) heißt. */
export const GRENZE_FEHLER = 1.2;
/** Verlust in Bauern, ab dem ein Zug „?!“ (ungenau) heißt. */
export const GRENZE_UNGENAU = 0.5;
