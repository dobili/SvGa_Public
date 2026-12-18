/**
 * Zugfolge für die Zuganimation: erkennt, welcher Zug oder welche zwei Züge zwischen zwei
 * gezeigten Stellungen liegen, und zeigt bei zwei Zügen erst den eigenen, dann die Antwort.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (11.12.2026): In allen Trainern und Übungen soll der
 * Antwortzug (Engine, nächster Zug der Eröffnung, Fortsetzung der Lösung) über das Brett gleiten
 * wie in der Partie gegen die Bots, statt hinzuspringen. Die Trainer setzen den Zug des Lesers
 * und die Antwort meist in einem Schritt (Taktik: „[...zuege, zug, antwort]“); das Brett sah dann
 * zwei Züge auf einmal, und useZuganimation.ts ließ beide Figuren springen. Viele Trainerbretter
 * (ui/trainer/Trainerbrett.tsx) nennen zudem keinen letzten Zug. Dieser Hook sitzt vor der
 * Animation in Brett.tsx: Er sucht von der vorigen Stellung aus den einen Zug oder die zwei Züge,
 * die zur neuen führen, zeigt bei zwei Zügen kurz die Stellung dazwischen und gibt jeweils den
 * Zug an die Animation weiter. So gilt die Regel für alle Trainer auf einmal, ohne jeden
 * einzeln umzubauen.
 * Abhängigkeiten: chessops, useZuganimation.ts (Dauer), React.
 */
import { useEffect, useState } from "react";
import { Chess } from "chessops/chess";
import { makeBoardFen, makeFen, parseFen } from "chessops/fen";
import type { Move, Role } from "chessops/types";
import { makeSquare } from "chessops/util";
import { ZUG_ANIMATION_MS } from "./useZuganimation";

/** Start- und Zielfeld eines Zuges, wie Brett.tsx sie kennt. */
export interface Zugfelder {
  readonly von: string;
  readonly nach: string;
}

/** Ein Schritt der Folge: der Zug und die Stellung danach (volle FEN). */
export interface Folgeschritt {
  readonly zug: Zugfelder;
  readonly fen: string;
}

/**
 * Pause nach dem Gleiten des eigenen Zuges, bevor die Antwort losgleitet (ms). Mit der Dauer der
 * Animation zusammen gut eine halbe Sekunde: lang genug, um den eigenen Zug zu sehen, kurz
 * genug, dass niemand wartet.
 */
export const ANTWORT_PAUSE_MS = 280;
/** Ab dem Zeigen des eigenen Zuges bis zur Antwort (ms). */
export const ANTWORT_VERZUG_MS = ZUG_ANIMATION_MS + ANTWORT_PAUSE_MS;

/** Figuren, in die ein Bauer umwandeln kann. */
const UMWANDLUNGEN: readonly Role[] = ["queen", "rook", "bishop", "knight"];

/** Die Stellung einer FEN oder null (fremde Regeln, kaputte FEN). */
function stellung(fen: string): Chess | null {
  const setup = parseFen(fen);
  if (setup.isErr) return null;
  const pos = Chess.fromSetup(setup.value);
  return pos.isOk ? pos.value : null;
}

/** Figuren und Zugrecht einer Stellung zum Vergleich (ohne Rochaderechte und Zugzahlen). */
function kern(brett: string, amZug: string): string {
  return `${brett.replaceAll("~", "")} ${amZug}`;
}

/** Kern einer FEN-Zeichenkette. */
function kernAusFen(fen: string): string {
  const [brett = "", amZug = "w"] = fen.split(" ");
  return kern(brett, amZug);
}

/** Alle legalen Züge einer Stellung, Umwandlungen in jede Figur. */
function alleZuege(pos: Chess): Move[] {
  const zuege: Move[] = [];
  for (const [from, ziele] of pos.allDests()) {
    const bauer = pos.board.get(from)?.role === "pawn";
    for (const to of ziele) {
      const letzteReihe = to < 8 || to >= 56;
      if (bauer && letzteReihe)
        for (const promotion of UMWANDLUNGEN) zuege.push({ from, to, promotion });
      else zuege.push({ from, to });
    }
  }
  return zuege;
}

/** Die Stellung nach einem Zug. */
function nach(pos: Chess, zug: Move): Chess {
  const danach = pos.clone();
  danach.play(zug);
  return danach;
}

/** Kern einer Stellung (schneller als die ganze FEN; für die Suche). */
function kernAusStellung(pos: Chess): string {
  return kern(makeBoardFen(pos.board), pos.turn === "white" ? "w" : "b");
}

/**
 * Start- und Zielfeld eines Zuges, wie die Animation sie erwartet. chessops schreibt die Rochade
 * als König auf den eigenen Turm (e1–h1); Brett und Animation kennen sie als e1–g1.
 */
function felder(pos: Chess, zug: Move): Zugfelder {
  if (!("from" in zug)) return { von: "", nach: makeSquare(zug.to) };
  const von = makeSquare(zug.from);
  const figur = pos.board.get(zug.from);
  const ziel = pos.board.get(zug.to);
  const rochade = figur?.role === "king" && ziel?.role === "rook" && ziel.color === figur.color;
  if (!rochade) return { von, nach: makeSquare(zug.to) };
  const kurz = zug.to > zug.from;
  return { von, nach: `${kurz ? "g" : "c"}${von.charAt(1)}` };
}

/** Passt der Zug zum bekannten letzten Zug, auch in der Schreibweise von chessops (e1–h1)? */
function passtZug(pos: Chess, zug: Move, letzter: Zugfelder | null): boolean {
  if (letzter === null) return true;
  const roh = "from" in zug ? { von: makeSquare(zug.from), nach: makeSquare(zug.to) } : null;
  return passt(felder(pos, zug), letzter) || (roh !== null && passt(roh, letzter));
}

/** Ein Schritt der Folge mit voller FEN. */
function folgeschritt(pos: Chess, zug: Move, danach: Chess): Folgeschritt {
  return { zug: felder(pos, zug), fen: makeFen(danach.toSetup()) };
}

/** Passt der Zug zum bekannten letzten Zug (oder ist keiner bekannt)? */
function passt(zug: Zugfelder, letzter: Zugfelder | null): boolean {
  return letzter === null || (zug.von === letzter.von && zug.nach === letzter.nach);
}

/**
 * Die Züge von einer Stellung zur nächsten: einer oder zwei; [] wenn mehr, rückwärts oder fremd.
 *
 * Eingaben: vorige und neue FEN, der letzte Zug der neuen Stellung, falls bekannt (dann muss der
 * letzte Schritt ihn treffen; das spart Suche und schließt Doppeldeutigkeiten aus).
 * Ausgabe: Schritte in Spielreihenfolge, jeder mit der Stellung danach.
 * Beispiel: Grundstellung → nach 1. e4 e5 mit letztem Zug e7–e5 → [e2–e4, e7–e5]; Grundstellung
 * → nach 1. e4 ohne letzten Zug → [e2–e4]. Sonderfall: Gibt es mehrere Wege, gilt der erste
 * gefundene; für die Animation reicht das.
 */
export function zugfolge(
  vorher: string,
  nachher: string,
  letzter: Zugfelder | null,
): Folgeschritt[] {
  if (vorher === nachher) return [];
  const start = stellung(vorher);
  if (!start) return [];
  const ziel = kernAusFen(nachher);
  const erste = alleZuege(start).map((zug) => ({ zug, danach: nach(start, zug) }));
  const direkt = erste.find(
    (e) => kernAusStellung(e.danach) === ziel && passtZug(start, e.zug, letzter),
  );
  if (direkt) return [folgeschritt(start, direkt.zug, direkt.danach)];
  for (const e of erste) {
    for (const zug of alleZuege(e.danach)) {
      if (!passtZug(e.danach, zug, letzter)) continue;
      const danach = nach(e.danach, zug);
      if (kernAusStellung(danach) === ziel)
        return [folgeschritt(start, e.zug, e.danach), folgeschritt(e.danach, zug, danach)];
    }
  }
  return [];
}

/** Was das Brett gerade zeigt: Stellung, Zug für die Animation und ob die Antwort noch aussteht. */
export interface Zuganzeige {
  readonly fen: string;
  readonly zug: Zugfelder | null;
  readonly wartet: boolean;
  /** Antwort sofort zeigen (ein Tipp in der Pause wartet nicht, Brett.tsx). */
  readonly abkuerzen: () => void;
}

/** Verlauf: die zuletzt eingetroffene Stellung, ihre Folge und ob der zweite Schritt läuft. */
interface Verlauf {
  readonly fen: string;
  readonly folge: readonly Folgeschritt[];
  readonly zweiter: boolean;
}

/**
 * Die Anzeige vor der Animation (Brett.tsx). Eingaben: neue FEN, letzter Zug (oder null), ob
 * Zugfolgen erkannt werden (bedienbare Bretter mit Animation). Ausgabe: zu zeigende Stellung und
 * Zug; bei zwei Zügen erst die Stellung nach dem eigenen Zug, nach ANTWORT_VERZUG_MS die neue.
 * Beispiel: Taktiktrainer, Leser zieht Sf7+, die Lösung antwortet Kg8 → erst Sf7+ (gleitet, wenn
 * getippt), eine halbe Sekunde später gleitet der König nach g8.
 * Sonderfall: Ohne Erkennung oder ohne Weg bleibt alles wie bisher (Stellung und letzter Zug).
 */
export function useZugfolge(
  fen: string,
  letzter: Zugfelder | null,
  an: boolean,
  verzug: number = ANTWORT_VERZUG_MS,
): Zuganzeige {
  const [verlauf, setzeVerlauf] = useState<Verlauf>({ fen, folge: [], zweiter: false });
  let aktuell = verlauf;
  if (verlauf.fen !== fen) {
    // Anpassen im Zeichnen (Muster „vorige Eigenschaft merken“): Die Animation darunter sieht so
    // nie die neue Stellung ohne ihre Folge.
    aktuell = { fen, folge: an ? zugfolge(verlauf.fen, fen, letzter) : [], zweiter: false };
    setzeVerlauf(aktuell);
  }
  const doppelt = aktuell.folge.length === 2 && !aktuell.zweiter;
  useEffect(() => {
    if (!doppelt) return undefined;
    const uhr = setTimeout(
      () => setzeVerlauf((v) => (v.fen === fen ? { ...v, zweiter: true } : v)),
      verzug,
    );
    return () => clearTimeout(uhr);
  }, [doppelt, fen, verzug]);
  const abkuerzen = () => setzeVerlauf((v) => (v.zweiter ? v : { ...v, zweiter: true }));
  const [eins, zwei] = aktuell.folge;
  if (doppelt && eins) return { fen: eins.fen, zug: eins.zug, wartet: true, abkuerzen };
  const zuletzt = zwei ?? eins;
  return { fen, zug: zuletzt ? zuletzt.zug : letzter, wartet: false, abkuerzen };
}
