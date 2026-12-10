/**
 * Vorauszüge (Premoves) in schnellen Partien (Wunsch des Autors, 10.12.2026, Bullies): Während der
 * Gegner am Zug ist, merkt sich das Brett genau einen eigenen Zug; kommt der Gegenzug, wird er
 * sofort gespielt, wenn er dann legal ist, sonst verfällt er.
 *
 * Warum: Gegen die Bullies spielt der Held Blitz und Bullet 1+0. Ohne Vorauszüge kostet am Handy
 * jeder Zug ein bis zwei Sekunden; im Bullet ist das die halbe Zeit. Wie auf Lichess gibt es genau
 * einen Vorauszug (keine Kette): einfacher zu bedienen und zu sehen.
 * Ziele wie auf Lichess großzügig: Die Figur zieht in ihren Richtungen wie auf leerem Brett, auch
 * auf eigene Figuren (Wiederschlag: Der Gegner schlägt dort gleich), Bauern vorwärts und schräg.
 * Ob der Zug wirklich geht, entscheidet erst die Stellung nach dem Gegenzug.
 *
 * Rolle im Gesamtbild: reine Regeln ohne React; anbindung/useVorauszug.ts bedient das Brett.
 * Abhängigkeiten: chessops, schach/weiterspielen.ts.
 */
import { attacks, kingAttacks, pawnAttacks } from "chessops/attacks";
import { parseFen } from "chessops/fen";
import { SquareSet } from "chessops/squareSet";
import type { Color, Square } from "chessops/types";
import { makeSquare, parseSquare, squareRank } from "chessops/util";
import { spieleZug, type Zugversuch } from "../../schach/weiterspielen";

/** Vorauszüge nur in Partien mit weniger Grundzeit (Blitz und Bullet unter 5 Minuten). */
export const VORAUSZUG_UNTER_MS = 5 * 60_000;
/** Reihen (0 bis 7) der Grundreihen und der Bauernstartreihen. */
const GRUNDREIHE: Readonly<Record<Color, number>> = { white: 0, black: 7 };
const BAUERNREIHE: Readonly<Record<Color, number>> = { white: 1, black: 6 };
/** Schritt eines Bauern in Feldern je Farbe (a1 = 0, a2 = 8). */
const BAUERNSCHRITT: Readonly<Record<Color, number>> = { white: 8, black: -8 };
/** Felder der Rochade: König auf e1/e8 nach g und c. */
const ROCHADE_VON: Readonly<Record<Color, string>> = { white: "e1", black: "e8" };
const ROCHADE_ZIELE: Readonly<Record<Color, readonly string[]>> = {
  white: ["g1", "c1"],
  black: ["g8", "c8"],
};

/** Ein gemerkter Vorauszug. */
export interface Vorauszug {
  readonly von: string;
  readonly nach: string;
}

/**
 * Gibt es in dieser Partie Vorauszüge? Nur mit Uhr unter VORAUSZUG_UNTER_MS Grundzeit und ohne
 * Variante (Märchenfiguren, Tandem … haben eigene Regeln).
 * Beispiel: 1+0 → ja; 3+2 → ja; 10+5 → nein; ohne Uhr → nein.
 */
export function vorauszuegeErlaubt(grundzeitMs: number | null, variante?: string): boolean {
  return grundzeitMs !== null && grundzeitMs < VORAUSZUG_UNTER_MS && !variante;
}

/** Ziele eines Bauern: ein oder zwei Felder vor, dazu die beiden Schlagfelder. */
function bauernziele(farbe: Color, feld: Square): SquareSet {
  const schritt = BAUERNSCHRITT[farbe];
  let ziele = pawnAttacks(farbe, feld);
  const vor = feld + schritt;
  if (vor >= 0 && vor < 64) ziele = ziele.with(vor);
  if (squareRank(feld) === BAUERNREIHE[farbe]) ziele = ziele.with(feld + 2 * schritt);
  return ziele;
}

/**
 * Mögliche Ziele eines Vorauszugs der eigenen Figur auf `von` (großzügig, siehe Dateikopf); leer,
 * wenn dort keine eigene Figur steht. Beispiel: Grundstellung, Weiß, „g1“ → e2, f3, h3; „e2“ →
 * d3, e3, e4, f3; Turm „a1“ → die ganze a-Linie und erste Reihe.
 */
export function vorauszugsziele(fen: string, von: string, eigene: Color): string[] {
  const setup = parseFen(fen);
  const feld = parseSquare(von);
  if (setup.isErr || feld === undefined) return [];
  const figur = setup.value.board.get(feld);
  if (!figur || figur.color !== eigene) return [];
  let ziele: SquareSet;
  if (figur.role === "pawn") ziele = bauernziele(eigene, feld);
  else if (figur.role === "king") ziele = kingAttacks(feld);
  else ziele = attacks(figur, feld, SquareSet.empty());
  const liste = [...ziele].map(makeSquare);
  const rochade =
    figur.role === "king" && von === ROCHADE_VON[eigene] && squareRank(feld) === GRUNDREIHE[eigene];
  return rochade ? [...liste, ...ROCHADE_ZIELE[eigene]] : liste;
}

/**
 * Spielt den Vorauszug in der Stellung nach dem Gegenzug, wenn er dort legal ist (Umwandlung in
 * eine Dame). Ausgabe: der Versuch; „ungueltig“ heißt, er verfällt.
 * Beispiel: Vorauszug d4xe5 nach …e5 → gespielt; nach …Sc6 (e5 leer) → ungueltig.
 */
export function spieleVorauszug(fen: string, v: Vorauszug): Zugversuch {
  return spieleZug(fen, v.von, v.nach, "queen");
}
