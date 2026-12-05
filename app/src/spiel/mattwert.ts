/**
 * Mattwerte in den gespeicherten Bewertungen: eine Schreibweise für Matt in n, für die Mattstellung
 * auf dem Brett und für die Anzeige „M“.
 *
 * Rolle im Gesamtbild: Die Auswertung speichert je Stellung einen Wert aus Sicht von Weiß in
 * Bauerneinheiten. Matt in n steht dort als 100 − n (engine/spielbewerter.ts, wertFuer), die
 * Mattstellung selbst als 100 (endwert, hier; Matt in 0). Bis 0.3.110 stand die
 * Mattstellung als 10, und die Anzeige nannte jeden Wert ab 10 Bauern „M“, auch einen Mehrturm ohne
 * Matt (Prüfung RV2, Befund 2). Jetzt gilt: „M“ erst ab 50 Bauern; so viel erreicht keine Bewertung
 * ohne Matt. Gespeicherte Auswertungen mit dem alten Endwert ±10 hebt `mattendeNachgefuehrt` beim
 * Lesen an, damit ein echtes Matt nicht als „+10,0“ erscheint.
 * Abhängigkeiten: engine/spielbewerter.ts (MATTWERT), spiel/zuege.ts (regelstellung).
 * Buchbezug: Kapitel 0, „Wie endet eine Partie?“ (Matt).
 */
import { MATTWERT } from "../engine/spielbewerter";
import { regelstellung } from "./zuege";

export { MATTWERT };

/** Ab diesem Betrag (Bauern) ist ein Wert ein Matt; Bewertungen ohne Matt bleiben weit darunter. */
export const MATT_ANZEIGE_AB = MATTWERT / 2;
/** So stand die Mattstellung bis 0.3.110 im Speicher (damalige Wertgrenze). */
const ALTER_MATT_ENDWERT = 10;

/**
 * Ist der Wert ein Matt (Matt in n oder die Mattstellung)?
 * Beispiel: 98 (Matt in 2) → ja; −100 (Weiß ist matt) → ja; 12,5 (Mehrturm) → nein.
 */
export function istMattwert(wert: number): boolean {
  return Math.abs(wert) >= MATT_ANZEIGE_AB;
}

/**
 * Hebt den alten Endwert ±10 einer Mattstellung auf ±100 (Matt in 0).
 *
 * Warum: Gespeicherte Auswertungen von vor 0.3.111 trugen für die Mattstellung 10; mit der Grenze
 * 50 für „M“ sähe das echte Matt sonst wie „+10,0“ aus.
 * Eingaben: Werte je Stellung (aus Sicht von Weiß), ob die letzte Stellung ein Matt ist.
 * Ausgabe: dieselbe Liste oder eine Kopie mit angehobenem letzten Wert.
 * Beispiel: Narrenmatt, Werte […, −10] → […, −100]. Sonderfall: Kein Matt oder schon ±100 → unverändert.
 */
export function mattendeNachgefuehrt(werte: readonly number[], mattAmEnde: boolean): number[] {
  const letzter = werte.at(-1);
  if (!mattAmEnde || letzter === undefined || Math.abs(letzter) !== ALTER_MATT_ENDWERT) {
    return [...werte];
  }
  return [...werte.slice(0, -1), Math.sign(letzter) * MATTWERT];
}

/**
 * Wert einer Endstellung ohne Engine aus Sicht von Weiß: Matt ±100 (Matt in 0, wie wertFuer),
 * Patt und zu wenig Material 0; sonst null.
 *
 * Warum: In einer Mattstellung gibt die Engine keinen Zug und keinen Wert her. Bis 0.3.110 stand
 * hier ±10, also dieselbe Zahl wie ein Mehrturm ohne Matt (Prüfung RV2, Befund 2).
 * Regel: Kapitel 0, „Wie endet eine Partie?“. Beispiel: nach 1. f3 e5 2. g4 Dh4# → −100.
 * Sonderfall: Wiederholung und 50 Züge erkennt die Stellung allein nicht (dafür werteAus).
 */
export function endwert(fen: string): number | null {
  const pos = regelstellung(fen);
  if (!pos || !pos.isEnd()) return null;
  if (pos.isCheckmate()) return pos.turn === "white" ? -MATTWERT : MATTWERT;
  return 0;
}
