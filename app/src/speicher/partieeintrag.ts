/**
 * Eine beendete Partie mit ihrer Auswertung, so wie sie im Speicher liegt.
 *
 * Rolle im Gesamtbild: Der Typ gehört zu speicher/partien.ts (Konzept 4.7 „Partien“), wird aber
 * auch von spiel/wertung.ts gebraucht, das die Wertung des Lesers aus diesen Einträgen rechnet.
 * Steht er in einer eigenen Datei, benutzen sich speicher/partien.ts und spiel/wertung.ts nicht
 * mehr gegenseitig (Ordnung im Code, docs/codefuehrer/8-verbesserungen.md). Von außen geht der
 * Import weiter über speicher/partien.ts, das den Typ weiterreicht.
 * Abhängigkeiten: spiel/partie.ts, spiel/buchkuerzel.ts (Typen).
 */
import type { Buchkuerzelstand } from "../spiel/buchkuerzel";
import type { Partie } from "../spiel/partie";

/** Eine beendete Partie mit ihrer Auswertung. */
export interface Partieeintrag {
  readonly partie: Partie;
  /** Wert je Stellung aus Sicht von Weiß in Bauerneinheiten; leer, solange nicht ausgewertet. */
  readonly werte: readonly number[];
  /** Bester Zug der Engine je Stellung (UCI, „“ in Endstellungen); leer wie „werte“. */
  readonly beste: readonly string[];
  /**
   * Abstand des besten zum zweitbesten Zug je Stellung in Bauerneinheiten (für das „!“ des
   * einzigen guten Zuges); leer bei Auswertungen aus älteren Versionen.
   */
  readonly abstaende: readonly number[];
  /**
   * Hauptvariante der Engine je Stellung (UCI, bis sechs Halbzüge, beginnt mit dem besten Zug;
   * für „Danach etwa …“ in der Rückblickkarte, Empfehlung R5); leer bei älteren
   * Auswertungen.
   */
  readonly varianten: readonly (readonly string[])[];
  /**
   * Kürzel „Fehler mit Buchbezug“ je Zug des Lesers (seit Format 10, spiel/buchkuerzel.ts), einmal
   * nach der Auswertung gerechnet; fehlt bei älteren Partien und wird dann nachgerechnet.
   */
  readonly buchbezug?: Buchkuerzelstand;
}

/**
 * Kürzt die Liste auf `grenze` Einträge, Abenteuerpartien zuerst (Bericht des Schach-App-Chats,
 * 4.12.2026: viele kurze Begegnungen verdrängten sonst die eigenen Partien des Lesers samt
 * Auswertung, „Muster aus Partien“ und Phasenschwäche).
 * Eingaben: Liste, neueste zuerst; Grenze. Ausgabe: höchstens `grenze` Einträge in alter Reihenfolge.
 * Beispiel: 50 Einträge, davon 30 Begegnungen, eine neue eigene Partie → die älteste Begegnung fällt.
 * Sonderfall: Ohne Abenteuerpartien fallen wie bisher die ältesten eigenen.
 */
export function gekuerzt(
  liste: readonly Partieeintrag[],
  grenze: number,
): readonly Partieeintrag[] {
  let zuViel = liste.length - grenze;
  if (zuViel <= 0) return liste;
  const weg = new Set<Partieeintrag>();
  for (let i = liste.length - 1; i >= 0 && zuViel > 0; i--) {
    const eintrag = liste[i];
    if (eintrag?.partie.einstellung.abenteuer) {
      weg.add(eintrag);
      zuViel--;
    }
  }
  return liste.filter((e) => !weg.has(e)).slice(0, grenze);
}
