/**
 * Zurückgestellte Partie der App (Befund des Schach-App-Chats, 4.12.2026): Beginnt der Leser im
 * Schach-Abenteuer eine Partie, während in der App noch eine eigene Partie läuft, ging diese bisher
 * verloren (legePartieAn schrieb die Abenteuerpartie einfach nach `laufend`). Jetzt wandert die
 * App-Partie mit angehaltener Uhr nach `zurueckgestellt` und kommt zurück, sobald `laufend` wieder
 * frei ist: Partie beendet und abgelegt, abgebrochen oder beim nächsten Lesen des Spielstands.
 *
 * Warum ein eigenes Feld statt einer Rückfrage: Im Spiel unterbricht eine Rückfrage zur App die
 * Geschichte, und beide Android-Apps teilen den Speicher; der Leser der Spiel-App kennt die
 * App-Partie oft gar nicht. Warum die Uhr anhält: Die Zeit im Abenteuer ist keine Bedenkzeit.
 */
import { halte } from "../spiel/uhr";
import type { Partie } from "../spiel/partie";

/** Der Teil des Spielstands, den das Zurückstellen braucht. */
interface MitLaufender {
  readonly laufend: Partie | null;
  readonly zurueckgestellt?: Partie | null;
}

/** Eine eigene, noch offene Partie der App (keine Abenteuerpartie, nicht beendet). */
function istOffeneApppartie(partie: Partie | null): partie is Partie {
  return partie !== null && partie.ende === null && !partie.einstellung.abenteuer;
}

/**
 * Stellt die laufende App-Partie zurück, bevor eine Abenteuerpartie `laufend` übernimmt.
 * Eingaben: Spielstand, Zeitpunkt in ms (für die Uhr). Ausgabe: Spielstand mit freiem `laufend`.
 * Beispiel: laufend = App-Partie 15 + 10, Weiß am Zug seit 30 s → zurueckgestellt mit Weiß 14:30,
 * Uhr steht. Sonderfälle: Abenteuerpartie, beendete Partie oder schon eine zurückgestellte
 * Partie → unverändert (die ältere zurückgestellte Partie bleibt, die neue Abenteuerpartie ersetzt
 * eine alte Abenteuerpartie wie bisher).
 */
export function stelleZurueck<T extends MitLaufender>(stand: T, jetztMs: number): T {
  const partie = stand.laufend;
  if (!istOffeneApppartie(partie) || stand.zurueckgestellt) return stand;
  const uhr = partie.uhr ? halte(partie.uhr, jetztMs) : null;
  return { ...stand, laufend: null, zurueckgestellt: { ...partie, uhr } };
}

/**
 * Holt die zurückgestellte Partie zurück, wenn `laufend` frei ist.
 * Beispiel: laufend = null, zurueckgestellt = App-Partie → laufend = App-Partie.
 * Sonderfall: Läuft noch eine Partie (die Abenteuerpartie), bleibt alles, wie es ist.
 */
/**
 * Kann die laufende Partie einer Abenteuerpartie weichen, ohne verloren zu gehen?
 * Nein nur, wenn eine offene App-Partie läuft und der Platz für die zurückgestellte schon belegt
 * ist (Durchsicht des Schach-App-Chats, 4.12.2026); dann darf nichts überschrieben werden.
 */
export function kannWeichen(stand: MitLaufender): boolean {
  return !istOffeneApppartie(stand.laufend) || !stand.zurueckgestellt;
}

/**
 * Höchstens eine offene App-Partie: Beginnt der Leser in der App eine neue eigene Partie (nach der
 * Rückfrage „ersetzen?“), entfällt eine zurückgestellte. Abenteuerpartien und die zurückgestellte
 * Partie selbst ändern nichts.
 * Beispiel: zurueckgestellt = Partie gegen Lotte, neue App-Partie gegen Tom → zurueckgestellt null.
 */
export function ohneZweiteApppartie<T extends MitLaufender>(stand: T, partie: Partie): T {
  const alt = stand.zurueckgestellt;
  if (!alt || partie.einstellung.abenteuer || partie.id === alt.id) return stand;
  return { ...stand, zurueckgestellt: null };
}

export function holeZurueck<T extends MitLaufender>(stand: T): T {
  if (stand.laufend !== null || !stand.zurueckgestellt) return stand;
  return { ...stand, laufend: stand.zurueckgestellt, zurueckgestellt: null };
}
