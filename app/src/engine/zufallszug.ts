/**
 * Zufallszüge der Spaß-Bots: ein beliebiger legaler Zug statt des Zuges der Stufe.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (18.10.2026 abends): eine Spaßkategorie unter den
 * Einsteigern mit vier Bots um 500 bis 1000, „richtig schlecht“. Stufe 1 liegt auf der Skala von
 * „Deine Spielstärke“ bei etwa 1200 (engine/botstaerke-daten.ts); schwächer wird ein Bot am
 * einfachsten wie die schwächsten Bots von chess.com: In einem Teil der Züge zieht er irgendeinen
 * legalen Zug. Den Rest spielt er wie Stufe 1, damit er nicht nur Unsinn zieht. engine/zugwahl.ts
 * würfelt vor allem anderen (auch vor dem Buch) und ruft dann `zufallszug`.
 * Gewichtet seit der Schlussrunde (Gesamtspieltest Akt 1, 8.12.2026): Gleichverteilt zogen die
 * Spaß-Bots in 46 von 62 Herausfordererpartien früh den König (1. e4 e5 2. Sf3 Ke7), das wirkte
 * nicht schwach, sondern unglaubwürdig. Jetzt zählen Königszüge ohne Not kaum, Entwicklung,
 * Rochade und Schlagzüge mehr (GEWICHT); die Stärke bleibt etwa gleich (zufallszug.messung.ts).
 * Abhängigkeiten: chessops, engine/spielbewerter.ts (Typ Zugwahl).
 */
import { Chess } from "chessops/chess";
import { parseFen } from "chessops/fen";
import type { NormalMove } from "chessops/types";
import { makeUci, squareRank } from "chessops/util";
import type { Zugwahl } from "./spielbewerter";

/** Grundreihen, auf denen ein Bauer umwandelt (Reihe 8 für Weiß, Reihe 1 für Schwarz). */
const LETZTE_REIHE_WEISS = 7;
const LETZTE_REIHE_SCHWARZ = 0;

/**
 * Gewichte der Zugarten. Warum diese Werte: Ein Königszug ohne Schach und ohne Rochade ist bei
 * Menschen unter 800 selten (König bleibt stehen, „hinsehen“ fehlt bei anderen Figuren); Leichtfiguren
 * von der Grundreihe holen und Figuren schlagen sind ihre häufigsten Züge. Ein Schlagzug ist dabei
 * oft ein Fehler (gedeckte Figur), deshalb hält das die Stärke etwa gleich.
 */
export const GEWICHT = {
  koenigOhneNot: 0.02,
  rochade: 3,
  entwicklung: 3,
  schlag: 3,
  sonst: 1,
} as const;

/** Ab so wenigen Figuren außer Bauern und Königen (beide Seiten) gilt das Endspiel. */
const ENDSPIEL_FIGUREN = 4;

/** Endspiel: höchstens ENDSPIEL_FIGUREN Figuren außer Bauern und Königen auf dem Brett. */
function istEndspiel(pos: Chess): boolean {
  const figuren = pos.board.occupied.size() - pos.board.pawn.size() - pos.board.king.size();
  return figuren <= ENDSPIEL_FIGUREN;
}

/** Grundreihe einer Farbe. */
function grundreihe(farbe: "white" | "black"): number {
  return farbe === "white" ? LETZTE_REIHE_SCHWARZ : LETZTE_REIHE_WEISS;
}

/**
 * Gewicht eines Zuges. Beispiel: nach 1. e4 e5 2. Sf3 ist Ke7 „koenigOhneNot“ (0,02), Sc6
 * „entwicklung“ (3), a6 „sonst“ (1). Sonderfälle: Im Schach und im Endspiel (Regel: Kapitel 9, der
 * König wird im Endspiel aktiv) zählt ein Königszug wie jeder andere.
 */
export function zuggewicht(pos: Chess, zug: NormalMove): number {
  const figur = pos.board.get(zug.from);
  if (!figur) return GEWICHT.sonst;
  const ziel = pos.board.get(zug.to);
  if (figur.role === "king") {
    const rochade =
      (ziel?.role === "rook" && ziel.color === figur.color) ||
      Math.abs((zug.to % 8) - (zug.from % 8)) === 2;
    if (rochade) return GEWICHT.rochade;
    if (pos.isCheck() || istEndspiel(pos)) return ziel ? GEWICHT.schlag : GEWICHT.sonst;
    return GEWICHT.koenigOhneNot;
  }
  if (ziel && ziel.color !== figur.color) return GEWICHT.schlag;
  const leicht = figur.role === "knight" || figur.role === "bishop";
  if (leicht && squareRank(zug.from) === grundreihe(figur.color)) return GEWICHT.entwicklung;
  return GEWICHT.sonst;
}

/**
 * Alle legalen Züge der Seite am Zug, Umwandlungen immer in eine Dame (ein Zufallszug soll den
 * Bauern nicht zum Springer machen, das wäre Absicht, kein Zufall).
 */
function legaleZuegeMitUmwandlung(pos: Chess): NormalMove[] {
  const zuege: NormalMove[] = [];
  for (const [von, ziele] of pos.allDests()) {
    const bauer = pos.board.get(von)?.role === "pawn";
    for (const nach of ziele) {
      const reihe = squareRank(nach);
      const wandelt = bauer && (reihe === LETZTE_REIHE_WEISS || reihe === LETZTE_REIHE_SCHWARZ);
      zuege.push(wandelt ? { from: von, to: nach, promotion: "queen" } : { from: von, to: nach });
    }
  }
  return zuege;
}

/** Zug nach Gewicht: Zufall in [0, 1) über die Summe der Gewichte gelegt. */
function gewichteteWahl(
  pos: Chess,
  zuege: readonly NormalMove[],
  zufall: number,
): NormalMove | null {
  const gewichte = zuege.map((zug) => zuggewicht(pos, zug));
  let rest = zufall * gewichte.reduce((summe, g) => summe + g, 0);
  for (const [i, zug] of zuege.entries()) {
    rest -= gewichte[i] ?? 0;
    if (rest < 0) return zug;
  }
  return zuege.at(-1) ?? null;
}

/**
 * Ein zufälliger legaler Zug, gewichtet nach Zugart (GEWICHT).
 *
 * Warum: Spaß-Bots spielen einen Teil ihrer Züge ohne jeden Gedanken (Wunsch des Autors), aber
 * glaubwürdig schwach: kein Königsspaziergang ohne Not.
 * Eingaben: Stellung als FEN, Zufallsquelle (für Tests fest). Ausgabe: der Zug als Fehlerzug
 * ohne Fehlerart (er passt zu keiner Fehlerart der Bücher), Verlust unbekannt und deshalb 0;
 * null ohne legalen Zug oder bei unlesbarer Stellung.
 * Beispiel: Grundstellung, Zufall 0 → der erste legale Zug (a3); Springerzüge sind dreimal so
 * wahrscheinlich wie Bauernzüge.
 */
export function zufallszug(fen: string, zufall: () => number): Zugwahl | null {
  const setup = parseFen(fen);
  if (setup.isErr) return null;
  const regeln = Chess.fromSetup(setup.value);
  if (regeln.isErr) return null;
  const zuege = legaleZuegeMitUmwandlung(regeln.value);
  const zug = gewichteteWahl(regeln.value, zuege, zufall());
  return zug ? { uci: makeUci(zug), quelle: "fehler", fehler: null, verlust: 0 } : null;
}
