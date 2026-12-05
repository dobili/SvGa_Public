/**
 * Blindschach, Übung „Blind ziehen“: kurze Taktikaufgaben, gelöst ohne Brett.
 *
 * Rolle im Gesamtbild: Dritte Übung des Trainers „blindschach“. Die Aufgaben kommen aus dem
 * Taktiktrainer (daten/trainerdaten.ts, ladeTaktik), nur kurze mit einem oder zwei eigenen
 * Zügen. Die Stellung ist erst zu sehen, dann nicht mehr; der Leser schreibt seinen Zug in der
 * Notation der Sprache (deutsch Sf3, englisch Nf3) oder tippt ihn aus Bausteinen zusammen. Die
 * Prüfung ist die des Taktiktrainers (training/taktiktrainer.ts: alsZugaufgabe,
 * pruefeTaktikzug), also gelten auch dort jede akzeptierte Alternative und jedes gleich schnelle
 * Matt. Reine Funktionen.
 * Abhängigkeiten: chessops, training/taktiktrainer.ts, training/uebungsaufgabe.ts,
 * training/stufen.ts, spiel/zuege.ts.
 * Buchbezug: Kapitel 0, „Wie liest man Schachzüge?“; Kapitel 7, Taktik.
 */
import { makeSan, parseSan } from "chessops/san";
import type { Role } from "chessops/types";
import { parseSquare } from "chessops/util";
import type { Taktikaufgabe } from "../daten/trainerdaten";
import { legaleZuege } from "../schach/drohungen";
import { regelstellung } from "../spiel/zuege";
import { rundeNachStufe, type Trainerstufe } from "./stufen";
import { alsZugaufgabe, type Taktikzugaufgabe } from "./taktiktrainer";
import { zuegeAusText } from "./uebungsaufgabe";
import type { Zufall } from "./zufall";

/** Höchstens so viele Halbzüge hat die Lösung (zwei eigene Züge, dazwischen eine Antwort). */
const HOECHSTENS_HALBZUEGE = 3;
/** Bis zu so vielen Steinen gilt eine Aufgabe als übersichtlich. */
const WENIGE_STEINE = 12;
/** Ab so vielen Steinen ist eine Stellung voll. */
const VOLLE_STEINE = 20;

/** Eine Aufgabe „Blind ziehen“: die Taktikaufgabe, ihre Zugaufgabe und die Stufe. */
export interface Blindaufgabe {
  readonly aufgabe: Taktikaufgabe;
  readonly zugaufgabe: Taktikzugaufgabe;
  readonly stufe: Trainerstufe;
}

/** Zahl der Steine einer FEN. Beispiel: „6k1/5ppp/8/8/8/8/5PPP/3R2K1 w“ → 9. */
export function steine(fen: string): number {
  return (fen.split(" ")[0] ?? "").replace(/[^a-zA-Z]/g, "").length;
}

/** Eigene Züge der Lösung. Beispiel: [„Rh1+“, „Kd2“, „Rxa1“] → 2. */
export function eigeneZuege(loesung: readonly string[]): number {
  return Math.ceil(loesung.length / 2);
}

/**
 * Die Stufe einer Aufgabe ohne Brett.
 *
 * Warum: Blind zählt, wie viel man im Kopf behalten muss: Steine und Züge. Leicht: ein Zug in
 * einer nicht vollen Stellung oder höchstens 12 Steine; schwer: zwei Züge in einer vollen
 * Stellung (mehr als 20 Steine); dazwischen mittel.
 * Beispiel: Grundreihenmatt Td8# mit 9 Steinen → leicht.
 */
export function blindstufe(aufgabe: Taktikaufgabe): Trainerstufe {
  const zahl = steine(aufgabe.fen);
  const zuege = eigeneZuege(aufgabe.loesung);
  if (zahl <= WENIGE_STEINE || (zuege === 1 && zahl <= VOLLE_STEINE)) return "leicht";
  return zuege > 1 && zahl > VOLLE_STEINE ? "schwer" : "mittel";
}

/** Die kurzen, spielbaren Aufgaben als Blindaufgaben. */
export function blindaufgaben(aufgaben: readonly Taktikaufgabe[]): Blindaufgabe[] {
  return aufgaben.flatMap((aufgabe) => {
    if (aufgabe.loesung.length > HOECHSTENS_HALBZUEGE) return [];
    const zugaufgabe = alsZugaufgabe(aufgabe);
    return zugaufgabe ? [{ aufgabe, zugaufgabe, stufe: blindstufe(aufgabe) }] : [];
  });
}

/**
 * Eine Runde „Blind ziehen“.
 *
 * Eingaben: alle Taktikaufgaben, Zahl der Aufgaben, Zufall, Stufe (null: gemischt).
 * Ausgabe: kurze Aufgaben der Stufe, aufgefüllt aus den Nachbarstufen (training/stufen.ts).
 */
export function blindrunde(
  aufgaben: readonly Taktikaufgabe[],
  anzahl: number,
  zufall: Zufall,
  stufe: Trainerstufe | null,
): Blindaufgabe[] {
  return rundeNachStufe(blindaufgaben(aufgaben), stufe, anzahl, zufall);
}

/** Ergebnis beim Lesen eines eingegebenen Zuges. */
export type Blindzug =
  | { readonly art: "zug"; readonly san: string }
  | { readonly art: "leer" }
  /** Mehrere Figuren derselben Art können dorthin ziehen („Td1“ bei zwei Türmen). */
  | { readonly art: "mehrdeutig" }
  /** Nicht lesbar oder in dieser Stellung nicht möglich. */
  | { readonly art: "unmoeglich" };

const ROLLE_ZU_BUCHSTABE: Readonly<Record<Role, string>> = {
  king: "K",
  queen: "Q",
  rook: "R",
  bishop: "B",
  knight: "N",
  pawn: "",
};

/**
 * Ist der Zug nur deshalb nicht lesbar, weil mehrere gleiche Figuren das Zielfeld erreichen?
 * Beispiel: Türme a1 und f1, Eingabe „Rd1“ → ja.
 */
function istMehrdeutig(fen: string, san: string): boolean {
  const treffer = /^([KQRBN])x?([a-h][1-8])/.exec(san);
  const pos = regelstellung(fen);
  const ziel = treffer?.[2] ? parseSquare(treffer[2]) : undefined;
  if (!treffer || !pos || ziel === undefined) return false;
  const passend = legaleZuege(pos).filter((zug) => {
    const figur = pos.board.get(zug.from);
    return zug.to === ziel && figur !== undefined && ROLLE_ZU_BUCHSTABE[figur.role] === treffer[1];
  });
  return passend.length > 1;
}

/**
 * Liest einen Zug, den der Leser ohne Brett eingegeben hat.
 *
 * Warum: Blind soll nicht die Schreibweise scheitern lassen. Deutsche (Sf3) und englische (Nf3)
 * Buchstaben gelten beide (Kapitel 0: „Nf3 ist also dasselbe wie unser Sf3“), „x“ und „+“ dürfen
 * fehlen, Rochade als 0-0 oder O-O; Zugnummern und Zeichen wie „!“ stören nicht.
 * Eingaben: Stellung (FEN) und Eingabe. Ausgabe: der Zug in englischer Kurznotation, wie
 * chessops ihn schreibt, oder warum er nicht geht.
 * Beispiele: Grundreihenmatt, „Td8“ → „Rd8#“; „Txd8“ → „Rd8#“; „Th8“ → unmöglich; „“ → leer.
 * Sonderfall: Zwei Türme können nach d1 → mehrdeutig (die Oberfläche bittet um die Linie).
 */
export function leseBlindzug(fen: string, eingabe: string): Blindzug {
  const text = eingabe.trim();
  if (text === "") return { art: "leer" };
  const pos = regelstellung(fen);
  const san = zuegeAusText(text)[0] ?? "";
  const zug = pos && san ? parseSan(pos, san) : undefined;
  if (pos && zug) return { art: "zug", san: makeSan(pos, zug) };
  return istMehrdeutig(fen, san) ? { art: "mehrdeutig" } : { art: "unmoeglich" };
}
