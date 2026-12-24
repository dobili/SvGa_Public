/**
 * Zugerraten im Halbfinale (Story-Bibel, Szene 106 und Technikliste 34.3; Wunsch des Haupt-Chats,
 * 13.11.2026): Im geführten Moment sieht der Held den Turmzug selbst. Der Spieler soll ihn finden,
 * ob er die Karte Mentor-Zug spielt oder nicht. Solange er sucht, steht seine Uhr.
 * Niemand bleibt hängen (Browserdurchgang 24.12.2026: 16 abgelehnte Züge hintereinander): Ein Zug,
 * der fast so gut ist wie der beste, zählt auch; nach drei Fehlversuchen kommt ein Hinweis ohne Zug,
 * nach sechs die Figur mit ihrem Feld, nach zehn gilt jeder Zug.
 *
 * Rolle im Gesamtbild: reine Regeln ohne React für anbindung/useZugerraten.ts. Welcher Moment das
 * Zugerraten auslöst, steht in begegnungen.json (`zugerraten: true` am Moment). Gesucht ist der
 * beste Zug der Engine in der Stellung, in der der Held nach dem Moment am Zug ist: Die Partie
 * beginnt in der Grundstellung, der Turmzug ist also nicht vorher bekannt.
 * Abhängigkeiten: regeln/partiemomente.ts, spiel/zuege.ts, schach/stellung.ts.
 */
import { parseSquare } from "chessops/util";
import type { Wert } from "../../engine/uci";
import { stellungAusFen } from "../../schach/stellung";
import { sanZuUci } from "../../spiel/zuege";
import {
  gesprocheneMomente,
  materialbilanz,
  type Partiemoment,
  type Partieverlauf,
} from "./partiemomente";

/** Nach so vielen Fehlversuchen erscheint der Hinweis. */
export const FEHLVERSUCHE_BIS_HINWEIS = 3;

/** Nach so vielen Fehlversuchen nennt der Hinweis die Figur und ihr Feld. */
export const FEHLVERSUCHE_BIS_FIGUR = 6;
/** Nach so vielen Fehlversuchen gilt jeder Zug. */
export const FEHLVERSUCHE_BIS_FREI = 10;
/** So viele Bauern schlechter als der beste darf ein Zug sein und zählt trotzdem. */
export const FAST_SO_GUT = 0.3;
/** Ab diesem Vorsprung (Bauern) gewinnt ein Zug „wie der beste“, auch wenn der Abstand größer ist. */
export const GEWINNT_AB = 5;
/** Ein Matt zählt im Vergleich mehr als jeder Vorsprung in Bauern. */
const MATTWERT = 1000;
/** Rundungsrest beim Vergleich zweier Werte mit zwei Nachkommastellen. */
const RUNDUNG = 0.001;

/** Textschlüssel der Zeilen: Aufgabe, daneben, jeder Zug gilt. */
export const ZEILE_AUFGABE = "zugerraten.aufgabe";
export const ZEILE_DANEBEN = "zugerraten.daneben";
export const ZEILE_FREI = "zugerraten.frei";
/** Anfang der Schlüssel, die eine Figur nennen („zugerraten.hinweis.figur.rook“, mit {feld}). */
export const HINWEIS_FIGUR = "zugerraten.hinweis.figur";
/** Textschlüssel der Hinweise: für einen Turmzug und für jeden anderen Zug. */
export const HINWEIS_TURM = "zugerraten.hinweis.turm";
export const HINWEIS_ALLGEMEIN = "zugerraten.hinweis.allgemein";

/**
 * Läuft das Zugerraten? Ja, wenn ein Moment mit `zugerraten` gesprochen hat und der Held seitdem
 * noch nicht gezogen hat. Ob der Held gerade am Zug ist, prüft der Aufrufer.
 * Beispiel: Moment mit `abZug: 21` spricht nach dem 21. Zug des Helden; bis zu seinem 22. Zug
 * läuft das Zugerraten, danach nie wieder in dieser Partie.
 */
export function zugerratenLaeuft(
  momente: readonly Partiemoment[],
  verlauf: Partieverlauf,
): boolean {
  return gesprocheneMomente(momente, verlauf).some(
    ({ index, halbzug }) =>
      momente[index]?.zugerraten === true && !verlauf.vomHelden.slice(halbzug).some(Boolean),
  );
}

/**
 * Trifft der Versuch den gesuchten Zug? Verglichen wird in UCI, damit Schreibweisen wie „Txf7+“
 * und „Txf7“ gleich zählen. Beispiel: Stellung mit Turm f1, gesucht „f1f7“, Versuch „Txf7+“ → ja.
 */
export function versuchTrifft(fen: string, gesuchtUci: string, san: string): boolean {
  return sanZuUci(fen, san) === gesuchtUci;
}

/**
 * Ist der gesuchte Zug ein Turmzug? Setzt vor dem Momentdialog die Ink-Variable zugerratenTurm,
 * damit der Text („Einen Turm …“) zum Zug passt (Wunsch des Haupt-Chats, 13.11.2026).
 * Beispiel: Turm f1, gesucht „f1f7“ → ja; „h2h3“ → nein; unlesbare Stellung → nein.
 */
export function istTurmzug(fen: string, gesuchtUci: string): boolean {
  return figurAuf(fen, gesuchtUci) === "rook";
}

/** Die Figur, die in `fen` mit diesem Zug zieht („knight“), oder null bei unlesbarer Stellung. */
function figurAuf(fen: string, uci: string): string | null {
  const gelesen = stellungAusFen(fen);
  const von = parseSquare(uci.slice(0, 2));
  if (!gelesen.ok || von === undefined) return null;
  return gelesen.wert.brett.get(von)?.role ?? null;
}

/** Wert als Zahl aus Sicht des Helden; ein Matt liegt über (oder unter) jedem Vorsprung. */
function ausHeldensicht(wert: Wert, heldWeiss: boolean): number {
  const weiss = wert.art === "bauern" ? wert.bauern : wert.zuege > 0 ? MATTWERT : -MATTWERT;
  return heldWeiss ? weiss : -weiss;
}

/**
 * Ist der versuchte Zug fast so gut wie der beste? Eingaben: beide Werte (Sicht von Weiß, wie die
 * Engine sie liefert) und ob der Held Weiß hat.
 * Beispiel: bester +1,2, Versuch +0,9 → ja; Versuch +0,8 → nein. Sonderfälle: Beide gewinnen
 * glatt (ab GEWINNT_AB oder mit Matt) → ja; der beste setzt matt, der Versuch gewinnt glatt → ja.
 */
export function fastSoGut(bester: Wert, versuch: Wert, heldWeiss: boolean): boolean {
  const b = ausHeldensicht(bester, heldWeiss);
  const v = ausHeldensicht(versuch, heldWeiss);
  return v >= b - FAST_SO_GUT - RUNDUNG || (b >= GEWINNT_AB && v >= GEWINNT_AB);
}

/** Gilt nach so vielen Fehlversuchen jeder Zug? Beispiel: 9 → nein, 10 → ja. */
export function jederZugGilt(fehlversuche: number): boolean {
  return fehlversuche >= FEHLVERSUCHE_BIS_FREI;
}

/** Ab so vielen Bauerneinheiten mehr Material steht der Held „klar vorn“ (zugerratenVorne). */
export const VORN_AB = 3;

/**
 * Steht der Held, der in `fen` am Zug ist, im Material klar vorn (mindestens VORN_AB)? Setzt vor
 * dem Momentdialog die Ink-Variable zugerratenVorne. Warum (Spieltest Akt 4, 268): Der Text sagte
 * „Keine Rettung“, als der Held mit zwei Türmen gegen einen glatt gewann.
 * Beispiel: Held mit Turm mehr → ja; gleiches Material → nein; unlesbare Stellung → nein.
 */
export function heldKlarVorn(fen: string): boolean {
  const gelesen = stellungAusFen(fen);
  if (!gelesen.ok) return false;
  const s = gelesen.wert;
  return materialbilanz(s, s.amZug) >= VORN_AB;
}

/** Der erste Hinweis: beim Turmzug die Frage nach dem Turm, sonst eine allgemeine; beide ohne Feld. */
export function hinweisschluessel(fen: string, gesuchtUci: string): string {
  return istTurmzug(fen, gesuchtUci) ? HINWEIS_TURM : HINWEIS_ALLGEMEIN;
}

/** Eine Zeile über dem Brett: Textschlüssel und Werte für die Platzhalter. */
export interface Ratezeile {
  readonly schluessel: string;
  readonly werte?: { readonly feld: string };
}

/**
 * Die Zeile über dem Brett. Eingaben: Fehlversuche, Stellung, gesuchter Zug (UCI) oder null,
 * solange er nicht feststeht. Beispiel: 0 → Aufgabe, 2 → „Nicht dieser“, 3 → erster Hinweis,
 * 6 mit gesucht „f1f7“ → „zugerraten.hinweis.figur.rook“ mit Feld f1, 10 → „jeder Zug zählt“.
 */
export function ratezeile(fehlversuche: number, fen: string, gesuchtUci: string | null): Ratezeile {
  if (jederZugGilt(fehlversuche)) return { schluessel: ZEILE_FREI };
  if (fehlversuche === 0) return { schluessel: ZEILE_AUFGABE };
  if (fehlversuche < FEHLVERSUCHE_BIS_HINWEIS || gesuchtUci === null)
    return { schluessel: ZEILE_DANEBEN };
  const figur = fehlversuche >= FEHLVERSUCHE_BIS_FIGUR ? figurAuf(fen, gesuchtUci) : null;
  if (figur === null) return { schluessel: hinweisschluessel(fen, gesuchtUci) };
  return { schluessel: `${HINWEIS_FIGUR}.${figur}`, werte: { feld: gesuchtUci.slice(0, 2) } };
}
