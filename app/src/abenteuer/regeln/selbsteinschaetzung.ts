/**
 * Selbsteinschätzung beim ersten Gespräch mit Ambrose (Regelwerk R2, Wunsch des Autors,
 * 7.12.2026): Drei Fragen auf dem Dachboden (maple-falls-dachboden.ink, Knoten ambrose_fragt) geben
 * je 0 bis 2 Punkte; die Summe legt die Startstärke der Abenteuerwertung A fest, bevor die erste
 * Partie gegen Ambrose beginnt.
 *
 * Rolle im Gesamtbild: Reine Funktionen. Ink ruft `schaetzeStaerke(punkte)` (dialog/geschichte.ts),
 * die Oberwelt wendet `mitSelbsteinschaetzung` sofort auf den Spielstand an
 * (oberwelt/dialogwirkungen.ts), damit `beginnePartie` schon mit der neuen Stärke rechnet. Die
 * Eingangsphase (R3, zehn Partien mit K = 32) korrigiert eine falsche Einschätzung danach.
 * Beispiel: Regeln ganz (1), Verein (2), Matt mit Turm sicher (2) → 5 Punkte → A = 1400.
 * Sonderfälle: Eine App-Wertung geht immer vor (sie ist gemessen, die Antworten nur gesagt); nach
 * der ersten für A gezählten Partie ändert die Einschätzung nichts mehr. Eine später erstmals
 * gelesene App-Wertung überschreibt die Einschätzung (wertung.ts, mitAppWertung).
 */
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { A_START, EINGANG_PARTIEN } from "./spielstand";

/** Höchste Punktzahl: drei Fragen mit je 0, 1 oder 2 Punkten. */
export const SELBSTEINSCHAETZUNG_HOECHSTENS = 6;

/**
 * Startstärke je Punktzahl (Index = Punkte): 0 und 1 bleiben beim bisherigen Start 600, danach
 * je Punkt 200 mehr bis 1600 (etwa 600 Anfänger, 1000 regelmäßiger Freizeitspieler, ab 1400
 * Vereinsspieler).
 */
export const STAERKE_JE_PUNKTE: readonly number[] = [A_START, A_START, 800, 1000, 1200, 1400, 1600];

/**
 * Die Startstärke zu einer Punktzahl der Selbsteinschätzung.
 *
 * Eingaben: Punkte (Ink-Zahl; Kommazahlen werden abgerundet, Werte außerhalb 0 bis 6 begrenzt).
 * Ausgabe: Wertung A für den Start.
 * Beispiel: 3 → 1000; 0 → 600; 9 → 1600.
 */
export function staerkeNachSelbsteinschaetzung(punkte: number): number {
  const ganz = Number.isFinite(punkte) ? Math.floor(punkte) : 0;
  const begrenzt = Math.min(SELBSTEINSCHAETZUNG_HOECHSTENS, Math.max(0, ganz));
  return STAERKE_JE_PUNKTE[begrenzt] ?? A_START;
}

/**
 * Setzt A und E nach der Selbsteinschätzung, solange beide noch nichts Besseres wissen.
 *
 * Warum: Wer gut spielt, soll gleich in der ersten Partie einen passenden Gegner haben, statt sich
 * zehn Partien lang hochzuspielen (Wunsch des Autors, 7.12.2026).
 * Eingaben: Spielstand, Punkte aus Ink.
 * Ausgabe: neuer Stand, oder derselbe, wenn schon eine App-Wertung übernommen ist
 * (`appWertungZuletzt` gesetzt) oder schon eine Partie für A zählte (`wertungPartien` > 0).
 * Beispiel: neuer Stand ohne App-Wertung, 4 Punkte → wertung 1200, eingangswertung 1200.
 */
export function mitSelbsteinschaetzung(stand: Abenteuerstand, punkte: number): Abenteuerstand {
  if (stand.appWertungZuletzt !== null || stand.wertungPartien > 0) return stand;
  const wertung = staerkeNachSelbsteinschaetzung(punkte);
  if (wertung === stand.wertung) return stand;
  const eingangLaeuft = stand.eingangPartien < EINGANG_PARTIEN;
  return {
    ...stand,
    wertung,
    eingangswertung: eingangLaeuft ? wertung : stand.eingangswertung,
  };
}
