/**
 * Echtzeit der Bots in Bully-Partien: Der Bot wartet wirklich so lange, wie seine Uhr abgerechnet
 * wird, statt sofort zu ziehen.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (10.12.2026, Bullies): „In Bully-Partien wartet der Bot
 * tatsächlich so lange, wie seine Uhr vorgestellt würde. In dieser Zeit darf der Spieler premoven,
 * wie bei chess.com.“ Sonst ziehen Bots sofort, und nur ihre Uhr wird um die simulierte
 * Bedenkzeit (spiel/botzeit.ts) vorgestellt; das bleibt für alle anderen Partien so. Die
 * Bedenkzeit selbst kommt unverändert aus dem Lichess-Modell (engine/bedenkzeit.ts) oder, beim
 * Flaggen, aus spiel/flaggen.ts. Die Rechenzeit der Engine zählt schon mit: Gewartet wird nur der
 * Rest bis zur Bedenkzeit.
 * Abhängigkeiten: spiel/partie.ts (Einstellung der Partie).
 */
import type { Partie } from "../../../spiel/partie";

/**
 * Spielt der Bot dieser Partie in Echtzeit? Gilt für Bully-Partien (Gegner mit Bully-Modus,
 * `einstellung.abenteuer.flaggen`) mit Uhr.
 */
export function inEchtzeit(partie: Partie): boolean {
  return partie.einstellung.abenteuer?.flaggen === true && partie.einstellung.uhr !== null;
}

/**
 * Wie lange der Bot noch warten muss, bevor er zieht: Bedenkzeit minus schon verstrichene Zeit
 * seit Beginn seines Zuges, nie unter 0.
 *
 * Beispiel: Bedenkzeit 2400 ms, die Engine hat 900 ms gerechnet → noch 1500 ms warten; hat sie
 * 3000 ms gebraucht (langsames Gerät) → 0, er zieht sofort.
 */
export function restwarteMs(bedenkMs: number, startMs: number, jetztMs: number): number {
  return Math.max(0, Math.round(bedenkMs - (jetztMs - startMs)));
}

/** Wartet die Restzeit ab (in Partien ohne Echtzeit oder ohne Bedenkzeit sofort fertig). */
export async function warteEchtzeit(
  partie: Partie,
  bedenkMs: number | null,
  startMs: number,
): Promise<void> {
  if (bedenkMs === null || !inEchtzeit(partie)) return;
  const warten = restwarteMs(bedenkMs, startMs, Date.now());
  if (warten > 0) await new Promise((fertig) => setTimeout(fertig, warten));
}
