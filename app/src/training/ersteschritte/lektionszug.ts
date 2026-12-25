/**
 * Züge und Prüfung der „Ersten Schritte“ (lektionen.ts).
 *
 * Rolle im Gesamtbild: In den ersten Lektionen steht nur eine Figur am Brett, ohne Könige; die
 * Zugregeln von chessops verlangen aber beide. Ohne Könige gilt deshalb allein die Gangart
 * (Kapitel 0, „Wie ziehen die Figuren?“), der König meidet angegriffene Felder. Mit Königen gelten
 * alle Regeln. Reine Funktionen; die Oberfläche hält nur den Stand (Lektionsaufgabe.tsx).
 * Abhängigkeiten: chessops, schach/weiterspielen.ts.
 */
import { attacks } from "chessops/attacks";
import type { Board } from "chessops/board";
import { Chess } from "chessops/chess";
import { makeFen, parseFen } from "chessops/fen";
import { SquareSet } from "chessops/squareSet";
import type { Color, Piece } from "chessops/types";
import { makeSquare, opposite, parseSquare, squareRank } from "chessops/util";
import { legaleZiele, spieleZug } from "../../schach/weiterspielen";
import type { Lektionsaufgabe, Sammelaufgabe, Zugaufgabe } from "./lektionen";

const LINIEN = 8;
const LETZTE_REIHE = 7;
const STARTREIHE_WEISS = 1;

/** Stehen beide Könige am Brett (dann gelten alle Regeln)? */
function mitKoenigen(fen: string): boolean {
  const feld = fen.split(" ")[0] ?? "";
  return feld.includes("K") && feld.includes("k");
}

/** Alle Felder, die eine Farbe angreift; der gegnerische König verdeckt dabei nichts. */
function angegriffen(brett: Board, von: Color): SquareSet {
  const besetzt = brett.occupied.diff(brett.pieces(opposite(von), "king"));
  let felder = SquareSet.empty();
  for (const feld of brett[von]) {
    const figur = brett.get(feld);
    if (figur) felder = felder.union(attacks(figur, feld, besetzt));
  }
  return felder;
}

/** Felder eines weißen Bauern: geradeaus, vom Startfeld auch zwei, schräg nur zum Schlagen. */
function bauernfelder(brett: Board, feld: number, figur: Piece): SquareSet {
  let ziele = attacks(figur, feld, brett.occupied).intersect(brett.black);
  const eins = feld + LINIEN;
  if (squareRank(feld) === LETZTE_REIHE || brett.occupied.has(eins)) return ziele;
  ziele = ziele.with(eins);
  const zwei = eins + LINIEN;
  const amStart = squareRank(feld) === STARTREIHE_WEISS;
  return amStart && !brett.occupied.has(zwei) ? ziele.with(zwei) : ziele;
}

/** Zielfelder nach der Gangart, für Stellungen ohne beide Könige. */
function gangartziele(fen: string, von: string): string[] {
  const setup = parseFen(fen);
  const feld = parseSquare(von);
  if (setup.isErr || feld === undefined) return [];
  const brett = setup.value.board;
  const figur = brett.get(feld);
  if (!figur || figur.color !== "white") return [];
  if (figur.role === "pawn") return [...bauernfelder(brett, feld, figur)].map(makeSquare);
  const frei = attacks(figur, feld, brett.occupied).diff(brett.white);
  const ziele = figur.role === "king" ? frei.diff(angegriffen(brett, "black")) : frei;
  return [...ziele].map(makeSquare);
}

/**
 * Wohin die weiße Figur auf `von` ziehen darf.
 * Beispiel: nur ein Turm auf a2 → die ganze a-Linie und die zweite Reihe. König d4, schwarzer
 * Turm e8 → c3, c4, c5, d3 und d5, nicht die e-Linie (Abb. 0.4).
 */
export function lektionsziele(fen: string, von: string): string[] {
  return mitKoenigen(fen) ? legaleZiele(fen, von) : gangartziele(fen, von);
}

/** Alle weißen Figuren mit mindestens einem Zug (für das Ziehen mit dem Finger). */
export function beweglicheFelder(fen: string): string[] {
  const setup = parseFen(fen);
  if (setup.isErr) return [];
  return [...setup.value.board.white]
    .map(makeSquare)
    .filter((f) => lektionsziele(fen, f).length > 0);
}

/** Setzt die Figur um, Weiß bleibt am Zug; ein Bauer auf der letzten Reihe wird zur Dame. */
function setzeUm(fen: string, von: string, nach: string): string {
  const setup = parseFen(fen).unwrap();
  const brett = setup.board;
  const figur = brett.take(parseSquare(von) ?? 0);
  const ziel = parseSquare(nach) ?? 0;
  if (!figur) return fen;
  const wirdDame = figur.role === "pawn" && squareRank(ziel) === LETZTE_REIHE;
  brett.set(ziel, wirdDame ? { role: "queen", color: "white" } : figur);
  return makeFen({ ...setup, board: brett, turn: "white" });
}

/** Wie ein Zug ausging: neue Stellung, noch offene Sterne, gelöst, oder der Grund für „noch nicht“. */
export interface Lektionsergebnis {
  readonly fen: string;
  readonly offen: readonly string[];
  readonly geloest: boolean;
  /** Bei „patt“ sagt die App ausdrücklich, dass die Partie remis wäre. */
  readonly fehler: "falsch" | "patt" | "vorbei" | null;
}

/** Stehen nur weiße Bauern am Brett? Sie gehen nie zurück und können an einem Stern vorbeiziehen. */
function nurBauern(fen: string): boolean {
  return /^[^A-Z]*P[^A-OQ-Z]*$/.test(fen.split(" ")[0] ?? "");
}

/** Ein Zug in einer Sammelaufgabe: Der Stern auf dem Zielfeld ist eingesammelt. */
function sammle(offen: readonly string[], fen: string, von: string, nach: string) {
  const rest = offen.filter((stern) => stern !== nach);
  return {
    fen: setzeUm(fen, von, nach),
    offen: rest,
    geloest: rest.length === 0,
    fehler: null,
  } as const;
}

/** Hat der Zug sein Ziel erreicht? */
function erfuellt(aufgabe: Zugaufgabe, san: string, danach: Chess): boolean {
  if (aufgabe.ziel === "schach") return danach.isCheck();
  if (aufgabe.ziel === "matt") return danach.isCheckmate();
  if (aufgabe.ziel === "ausSchach") return true;
  return (aufgabe.zuege ?? []).includes(san.replace(/[+#]$/, ""));
}

/** Ein Zug in einer Zugaufgabe; ein falscher Zug zeigt seinen Grund und lässt sich wiederholen. */
function pruefeZug(aufgabe: Zugaufgabe, von: string, nach: string): Lektionsergebnis | null {
  const versuch = spieleZug(aufgabe.fen, von, nach, "queen");
  if (versuch.art !== "gespielt") return null;
  const danach = parseFen(versuch.fen)
    .chain((setup) => Chess.fromSetup(setup))
    .unwrap();
  const geloest = erfuellt(aufgabe, versuch.san, danach);
  const fehler = geloest ? null : danach.isStalemate() ? "patt" : "falsch";
  return { fen: versuch.fen, offen: [], geloest, fehler };
}

/** Die Sterne am Anfang einer Aufgabe; Zugaufgaben haben keine. */
export function sterneVon(aufgabe: Lektionsaufgabe): readonly string[] {
  return aufgabe.art === "sammeln" ? aufgabe.sterne : [];
}

/**
 * Führt einen Zug in einer Lektionsaufgabe aus.
 *
 * Eingaben: Aufgabe, gezeigte Stellung, noch offene Sterne, Zug von Feld zu Feld.
 * Ausgabe: das Ergebnis, oder null für einen Zug, den die Figur nicht darf.
 * Beispiel: Lektion „Turm“, a2 nach a7 → Stern a7 weg, g7 offen; dann a7 nach g7 → gelöst.
 * Sonderfälle: Df7 in der dritten Mattaufgabe → `fehler: "patt"`; der Bauer e2 zieht nach e3 am
 * schwarzen Bauern d3 vorbei → `fehler: "vorbei"`.
 */
export function lektionszug(
  aufgabe: Lektionsaufgabe,
  stand: { readonly fen: string; readonly offen: readonly string[] },
  von: string,
  nach: string,
): Lektionsergebnis | null {
  if (!lektionsziele(stand.fen, von).includes(nach)) return null;
  if (aufgabe.art === "zug") return pruefeZug(aufgabe, von, nach);
  const neu = sammle(stand.offen, stand.fen, von, nach);
  const vorbei =
    !neu.geloest &&
    nurBauern(neu.fen) &&
    kuerzesterWeg({ art: "sammeln", fen: neu.fen, sterne: neu.offen }) === null;
  return vorbei ? { ...neu, fehler: "vorbei" } : neu;
}

/** Kürzeste Zahl von Zügen, um alle Sterne zu holen; null, wenn es nicht geht (Prüfhilfe). */
export function kuerzesterWeg(aufgabe: Sammelaufgabe, hoechstens = 6): number | null {
  let staende = [{ fen: aufgabe.fen, offen: aufgabe.sterne }];
  for (let zuege = 1; zuege <= hoechstens; zuege += 1) {
    const naechste = new Map<string, { fen: string; offen: readonly string[] }>();
    for (const stand of staende) {
      for (const von of beweglicheFelder(stand.fen)) {
        for (const nach of lektionsziele(stand.fen, von)) {
          const neu = sammle(stand.offen, stand.fen, von, nach);
          if (neu.geloest) return zuege;
          naechste.set(`${neu.fen}|${neu.offen.join()}`, neu);
        }
      }
    }
    staende = [...naechste.values()];
  }
  return null;
}

/** Startfelder der Züge, die eine Zugaufgabe lösen (für den Tipp); bei Sammelaufgaben leer. */
export function tippfelder(aufgabe: Lektionsaufgabe): string[] {
  if (aufgabe.art === "sammeln") return [];
  return beweglicheFelder(aufgabe.fen).filter((von) =>
    lektionsziele(aufgabe.fen, von).some((nach) => pruefeZug(aufgabe, von, nach)?.geloest),
  );
}
