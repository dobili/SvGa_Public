/**
 * Texte je Fassung der App (Auftrag des Autors 14.12.2026): In der Spielfassung Chessfare
 * (pwa/fassung.ts, nurSpiel) verweist nichts auf das Buch „Schach von Grund auf“. Statt an jeder
 * Stelle die Fassung abzufragen, hat ein Text mit Buchbezug eine Schwester „<schluessel>.ohneBuch“ in
 * den Sprachdateien, neutral formuliert; tFassung nimmt in der Spielfassung diese.
 *
 * Rolle im Gesamtbild: zentrale Abfrage für Oberflächentexte (Trainer im Spiel, Über die App,
 * App weitergeben, Lizenzen, Sicherung). Der Dauertest fassungstext.test.ts prüft, dass jede
 * Schwester in Deutsch und Englisch steht und kein Buchwort enthält.
 * Abhängigkeiten: i18n/sprache.ts, pwa/fassung.ts.
 * Beispiel: „fallentrainer.warnHinweis“ → in Chessfare „Warnsignale (Marken am Brett): …“ statt
 * „Warnsignale aus Kapitel 4 (Marken am Brett): …“.
 */
import { fassung, nurSpiel, type Fassung } from "../pwa/fassung";
import { istTextschluessel, t, type Textschluessel } from "./sprache";

/** Endung der Schwester für die Spielfassung. */
export const SPIELENDUNG = ".ohneBuch";

/**
 * Text zum Schlüssel in der Fassung: in Chessfare die Schwester „….ohneBuch“, wenn es sie gibt, sonst
 * der gewöhnliche Text. Eingaben wie t, dazu die Fassung (nur für Tests).
 */
export function tFassung(
  schluessel: Textschluessel,
  werte: Parameters<typeof t>[1] = {},
  f: Fassung = fassung(),
): string {
  const schwester = `${schluessel}${SPIELENDUNG}`;
  return nurSpiel(f) && istTextschluessel(schwester) ? t(schwester, werte) : t(schluessel, werte);
}
