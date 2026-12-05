/**
 * Ansage des letzten Zuges für Bildschirmleser: „Schwarz: Sf6“, „White: Qxf7, checkmate“.
 *
 * Rolle im Gesamtbild: Brettbereich.tsx sagt jeden neuen Zug in einer Live-Region an. Vorher
 * erfuhr, wer nicht sieht, nicht, was der Bot gezogen hatte; die Statuszeile blieb bei „Du bist am
 * Zug.“ (Prüfung rv2, 12/2026). Der Zug steht in der Notation der Sprache (Kapitel 0, „Wie liest
 * man Schachzüge?“: K, D, T, L, S auf Deutsch, K, Q, R, B, N auf Englisch).
 * Abhängigkeiten: chessops, schach/notation.ts, i18n.
 */
import { Chess, normalizeMove } from "chessops/chess";
import { makeBoardFen, parseFen } from "chessops/fen";
import { makeSanAndPlay } from "chessops/san";
import type { Role } from "chessops/types";
import { parseSquare } from "chessops/util";
import { sprache, t } from "../i18n/sprache";
import { ohneZugzeichen, sanInSprache } from "./notation";

/** Was über einen Zug angesagt wird. */
export interface Zugansage {
  /** Wer gezogen hat. */
  readonly farbe: "w" | "b";
  /** Der Zug in englischer Kurznotation ohne „+“ und „#“, etwa „Nf6“. */
  readonly san: string;
  /** Ob der Zug Schach bietet oder mattsetzt. */
  readonly ende: "schach" | "matt" | null;
}

/** Stellung aus einer FEN, oder null, wenn chessops sie nicht liest (etwa Märchenfiguren). */
function stellung(fen: string): Chess | null {
  const setup = parseFen(fen);
  if (setup.isErr) return null;
  const pos = Chess.fromSetup(setup.value);
  return pos.isErr ? null : pos.value;
}

/**
 * Bestimmt die Ansage zu einem Zug zwischen zwei Stellungen.
 *
 * Warum: Das Brett kennt nur die Felder des letzten Zuges; Figur, Schlag, Umwandlung, Schach und
 * Matt ergeben sich aus der Stellung davor und danach.
 * Eingaben: FEN vorher und nachher, Start- und Zielfeld (Rochade als König e1 nach g1).
 * Ausgabe: Ansage, oder null, wenn der Zug nicht von der einen zur anderen Stellung führt (etwa
 * ein Sprung im Buch zu einer anderen Abbildung) oder die Stellung kein normales Schach ist.
 * Beispiel: Grundstellung, e2 → e4 → { farbe: "w", san: "e4", ende: null };
 * Abb. 1.26: vor 5... Db6 die Dame d8 → b6 → { farbe: "b", san: "Qb6", ende: null }.
 * Sonderfall: Bei einer Umwandlung liest die Funktion die neue Figur aus der Stellung danach.
 */
export function zugansage(
  vorherFen: string,
  nachherFen: string,
  von: string,
  nach: string,
): Zugansage | null {
  const vorher = stellung(vorherFen);
  const nachher = stellung(nachherFen);
  const start = parseSquare(von);
  const ziel = parseSquare(nach);
  if (!vorher || !nachher || start === undefined || ziel === undefined) return null;
  const figur = vorher.board.get(start);
  const neu = nachher.board.get(ziel);
  if (!figur || figur.color !== vorher.turn) return null;
  const umwandlung: Role | undefined =
    figur.role === "pawn" && neu && neu.role !== "pawn" ? neu.role : undefined;
  const zug = normalizeMove(vorher, { from: start, to: ziel, promotion: umwandlung });
  if (!vorher.isLegal(zug)) return null;
  const farbe = vorher.turn === "white" ? "w" : "b";
  // makeSanAndPlay führt den Zug aus: Danach ist „vorher“ die Stellung nach dem Zug.
  const san = makeSanAndPlay(vorher, zug);
  if (makeBoardFen(vorher.board) !== makeBoardFen(nachher.board)) return null;
  const ende = vorher.isCheckmate() ? "matt" : vorher.isCheck() ? "schach" : null;
  return { farbe, san: ohneZugzeichen(san), ende };
}

/**
 * Der Satz der Ansage in der Sprache der Oberfläche.
 * Beispiel: { farbe: "b", san: "Nf6", ende: "schach" } → „Schwarz: Sf6, Schach“ (Deutsch),
 * „Black: Nf6, check“ (Englisch).
 */
export function zugansageText(ansage: Zugansage): string {
  const werte = { farbe: t(`farbe.${ansage.farbe}`), zug: sanInSprache(ansage.san, sprache()) };
  if (ansage.ende === "matt") return t("brett.ansageMatt", werte);
  if (ansage.ende === "schach") return t("brett.ansageSchach", werte);
  return t("brett.ansage", werte);
}
