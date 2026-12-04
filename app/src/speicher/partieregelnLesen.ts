/**
 * Regeln einer gespeicherten Partie beim Lesen des Speichers: Startstellung und Züge prüfen, ohne
 * dass fehlende Regeln einer Variante das Laden aller Nutzerdaten verhindern.
 *
 * Rolle im Gesamtbild: Teil von partienLesen.ts (Speicher, Konzept 6.4), ausgelagert am 4.12.2026.
 * Abhängigkeiten: spiel/partie.ts.
 */
import { ladbar, stellungen, type Partie } from "../spiel/partie";

/**
 * Lässt sich die gespeicherte Startstellung mit den Regeln ihrer Variante laden?
 *
 * Warum: Bis 4.12.2026 prüfte das Lesen jede Startstellung nach den Regeln des normalen Schachs;
 * eine Startstellung mit Märchenfiguren in der Tasche wäre so verloren gegangen (Speicherprüfung).
 * Sonderfall: Sind die Märchenregeln (ffish) beim Laden noch nicht geladen, werfen sie. Dann gilt
 * die gespeicherte Stellung als ladbar; die Spielhülle lädt die Regeln vor dem nächsten Zug.
 */
export function startLadbar(fen: string, variante: string | undefined): boolean {
  try {
    return ladbar(fen, variante);
  } catch (fehler) {
    console.warn("Startstellung ohne Regeln der Variante übernommen:", fehler);
    return true;
  }
}

/**
 * Wie viele Züge der Partie nach den Regeln ihrer Variante gelten; null, wenn die Regeln fehlen.
 *
 * Warum: Eine laufende Partie mit Märchenfiguren (Drache, Falke und Bison) braucht ffish, das beim
 * Laden des Speichers noch nicht geladen ist. Bis 4.12.2026 warf das Lesen dann, das Laden schlug
 * fehl und die nächste Änderung überschrieb alle Daten mit leeren (Speicherprüfung, Befund 1).
 * Jetzt bleiben die gespeicherten Züge, bis die Spielhülle die Regeln lädt.
 */
export function gespielteZuege(partie: Partie): number | null {
  try {
    return stellungen(partie).length - 1;
  } catch (fehler) {
    console.warn("Züge ohne Regeln der Variante übernommen:", fehler);
    return null;
  }
}
