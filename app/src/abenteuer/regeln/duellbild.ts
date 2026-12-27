/**
 * Wann das Duellbild („Held gegen Gegner“) vor dem Brett erscheint.
 *
 * Warum: Jede ganze Partie beginnt mit einem Blick auf die beiden, die gleich spielen (Wunsch des
 * Autors, 26.12.2026). Gemeint sind nur Partien aus der Grundstellung. Rätsel, Aufgabenrunden,
 * Gedächtnisstellungen, Simultan und Vorführungen laufen nicht über die Spielhülle der Partie;
 * Stellungsduelle, Endspiele und Partien mit Vorspiel schließt die Regel hier aus.
 * Rolle im Gesamtbild: anbindung/Duellbild.tsx zeigt es. Gespeichert wird nichts, alte Spielstände
 * gelten also weiter.
 * Abhängigkeiten: spiel/partie.ts (Typ), spiel/varianten/variante.ts, anbindung/partiestart.ts.
 */
import type { Partie } from "../../spiel/partie";
import { varianteVon } from "../../spiel/varianten/variante";
import { GRUNDSTELLUNG } from "../anbindung/partiestart";

/** Figurenfeld einer FEN mit ausgeschriebenen Leerfeldern: „8“ → „        “. */
function felder(fen: string): string {
  return (fen.split(" ")[0] ?? "").replace(/\d/g, (n) => " ".repeat(Number(n)));
}

/** Die Grundstellung bis auf eine Figur des Gegners (Karten der Art „vorgabe“, etwa Bauernvorgabe). */
function mitVorgabe(startFen: string): boolean {
  const voll = [...felder(GRUNDSTELLUNG)];
  const da = [...felder(startFen)];
  const anders = voll.filter((figur, i) => figur !== da[i]);
  return da.length === voll.length && anders.length === 1 && !anders.includes(" ");
}

/**
 * Beginnt die Partie in der Grundstellung? Eine Vorgabe aus dem Deck ändert daran nichts. Varianten mit eigener Aufstellung (Schach960,
 * Königsrennen, Drache) beginnen in ihrer eigenen; oberwelt/auftraege.ts, startstellungDer.
 */
function ausGrundstellung(partie: Partie): boolean {
  const { startFen, abenteuer } = partie.einstellung;
  if (startFen === GRUNDSTELLUNG || mitVorgabe(startFen)) return true;
  const variante = abenteuer?.variante;
  return variante !== undefined && varianteVon(variante)?.startstellung !== undefined;
}

/**
 * Erscheint vor dieser Partie ein Duellbild?
 *
 * Beispiel: Clubkampf gegen Coach Delgado, Revanche oder Straßenspieler vor dem ersten Zug → ja;
 * Stellungsduell aus einer Abbildung → nein.
 * Sonderfälle: Nach dem ersten Zug (Neuladen mitten in der Partie), nach dem Ende, ohne
 * Porträt des Gegners und bei gewöhnlichen Partien der App nein.
 */
export function zeigtDuellbild(partie: Partie): boolean {
  const a = partie.einstellung.abenteuer;
  if (!a?.portraet || partie.zuege.length > 0 || partie.ende) return false;
  if (a.kurzform || a.vorspiel || a.vorgeschichte) return false;
  return ausGrundstellung(partie);
}
