/**
 * Uhrstand und Bedenkzeit je Zug einer Partie mit Uhr.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (8.12.2026): Wer eine alte Partie nachspielt, soll sehen,
 * wie viel Zeit bei einem Zug noch auf der Uhr war und wie lange er nachgedacht hat („den habe ich
 * ja ohne Nachdenken gezogen“). Jeder Zug trägt dafür seit 0.3 die Restzeit des Ziehenden beim
 * Ziehen (`Partiezug.uhrMs`, gesetzt in spiel/ablauf.ts, zieheMitUhr). Diese Datei rechnet daraus
 * die Uhr beim Nachspielen (ui/komponenten/partie/Partieuhr.tsx), die Bedenkzeit in den
 * Momentkarten der Auswertung (auswertung/Zugzeit.tsx) und den Uhrstand im PGN-Export
 * ([%clk], spiel/pgn.ts). Partien von vorher haben keine Zeiten; dann bleibt alles wie bisher.
 * Regel der Uhr (spiel/uhr.ts): Nach jedem Zug kommt der Zuschlag dazu, außer beim ersten Zug der
 * Partie (die Uhr stand noch).
 * Abhängigkeiten: spiel/partie.ts (Typ), spiel/uhr.ts (Typ).
 */
import type { Color } from "chessops/types";
import type { Partie } from "./partie";
import type { Uhrstand } from "./uhr";

/** Die Partieteile, die die Rechnung braucht. */
type Zeitpartie = Pick<Partie, "einstellung" | "zuege">;

/**
 * Restzeit des Ziehenden nach seinem Zug samt Zuschlag (wie Lichess „%clk“); null ohne Angabe.
 * Beispiel: 3 + 2, Weiß zieht im 5. Halbzug bei 2:41 → 2:43.
 */
export function uhrNachZug(partie: Zeitpartie, index: number): number | null {
  const zug = partie.zuege[index];
  const uhr = partie.einstellung.uhr;
  if (zug?.uhrMs === undefined || !uhr) return null;
  return zug.uhrMs + (index > 0 ? uhr.zuschlagMs : 0);
}

/**
 * Wie lange der Ziehende über diesen Zug nachgedacht hat (ms); null ohne Angabe und beim ersten
 * Zug der Partie (seine Uhr lief noch nicht).
 * Beispiel: 15 + 10, Schwarz hatte nach seinem letzten Zug 12:30 und zieht bei 12:27 → 3 s.
 * Sonderfall: Nach einer Rücknahme kann die Rechnung kurz daneben liegen; nie unter null.
 */
export function bedenkzeit(partie: Zeitpartie, index: number): number | null {
  const zug = partie.zuege[index];
  const uhr = partie.einstellung.uhr;
  if (index === 0 || zug?.uhrMs === undefined || !uhr) return null;
  const vorher = index >= 2 ? uhrNachZug(partie, index - 2) : uhr.grundzeitMs;
  return vorher === null ? null : Math.max(0, vorher - zug.uhrMs);
}

/** Wer den Halbzug mit diesem Index zieht (nach der Farbe am Zug in der Startstellung). */
function farbeDesZuges(partie: Zeitpartie, index: number): Color {
  const weissBeginnt = partie.einstellung.startFen.split(" ")[1] !== "b";
  return (index % 2 === 0) === weissBeginnt ? "white" : "black";
}

/** Restzeit einer Seite nach den ersten `stelle` Halbzügen; null, wenn ein Zug ohne Zeit ist. */
function restBei(partie: Zeitpartie, farbe: Color, stelle: number): number | null {
  const uhr = partie.einstellung.uhr;
  if (!uhr) return null;
  for (let index = stelle - 1; index >= 0; index -= 1) {
    if (farbeDesZuges(partie, index) === farbe) return uhrNachZug(partie, index);
  }
  return uhr.grundzeitMs;
}

/**
 * Die stehende Uhr an einer Stelle der Partie (nach `stelle` Halbzügen) für das Nachspielen;
 * null, wenn die Partie dort keine Zeiten hat.
 * Beispiel: 3 + 2, nach 1. e4 (Weiß bei 3:00) e5 (Schwarz bei 2:55) → Weiß 3:00, Schwarz 2:57.
 */
export function uhrBeiStelle(partie: Zeitpartie, stelle: number): Uhrstand | null {
  const white = restBei(partie, "white", stelle);
  const black = restBei(partie, "black", stelle);
  if (white === null || black === null) return null;
  return { restMs: { white, black }, laeuft: null, seitMs: 0 };
}
