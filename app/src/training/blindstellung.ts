/**
 * Blindschach, Übung „Stellung merken“: Stellung kurz zeigen, dann Fragen ohne Brett.
 *
 * Rolle im Gesamtbild: Zweite von drei Übungen des Trainers „blindschach“. Die Stellungen kommen
 * aus den Abbildungen des Buches (Regel 1, training/buchstellungen.ts); die Stufe richtet sich
 * nach der Zahl der Steine. Je Stellung drei Fragen verschiedener Art: Was steht auf einem Feld?
 * Wo steht eine Figur? Greift eine Figur eine andere an? Wie viele Bauern hat eine Seite? Jede
 * Frage hat Antworten zum Antippen, damit sie mit Bildschirmleser und auf dem Handy gleich gut
 * geht. Reine Funktionen.
 * Abhängigkeiten: chessops, training/buchstellungen.ts (Typ), training/blindfelder.ts,
 * training/stufen.ts, training/zufall.ts.
 * Buchbezug: Kapitel 0, „Wie die Figuren ziehen“; Kapitel 1, Angreifer und Verteidiger.
 */
import { attacks } from "chessops/attacks";
import type { Board } from "chessops/board";
import { SquareSet } from "chessops/squareSet";
import type { Piece, Role } from "chessops/types";
import { makeSquare } from "chessops/util";
import type { Buchstellung } from "./buchstellungen";
import { JA_NEIN } from "./blindfelder";
import { rundeNachStufe, type Trainerstufe } from "./stufen";
import { mische, waehle, zahlBis, type Zufall } from "./zufall";

/** Eine Figur als Kürzel aus Farbe und FEN-Buchstabe („wn“: weißer Springer), oder „leer“. */
export type Figurkuerzel = `${"w" | "b"}${"k" | "q" | "r" | "b" | "n" | "p"}` | "leer";

/** Eine Frage zur gemerkten Stellung; `optionen` sind die Antworten zum Antippen. */
export type Merkfrage = { readonly optionen: readonly string[]; readonly antwort: string } & (
  | { readonly art: "figurAuf"; readonly feld: string }
  | { readonly art: "wo"; readonly figur: Figurkuerzel }
  | {
      readonly art: "angriff";
      readonly von: string;
      readonly figur: Figurkuerzel;
      readonly nach: string;
      readonly ziel: Figurkuerzel;
    }
  | { readonly art: "bauern"; readonly farbe: "w" | "b" }
);
export type Merkfrageart = Merkfrage["art"];

/** Eine Aufgabe „Stellung merken“: Stellung, Merkzeit und drei Fragen. */
export interface Merkaufgabe {
  readonly nummer: string;
  readonly fen: string;
  readonly stufe: Trainerstufe;
  readonly fragen: readonly Merkfrage[];
}

/** Fragen je Stellung. */
export const FRAGEN_JE_STELLUNG = 3;
/** Antworten zum Antippen bei Auswahlfragen (die richtige und drei andere). */
const OPTIONEN = 4;
/** Grenzen der Stufen nach der Zahl der Steine. */
const LEICHT_BIS_STEINE = 8;
const MITTEL_BIS_STEINE = 16;
/** Merkzeit: Grundzeit und je Stein eine Sekunde, nie weniger und nie mehr als die Grenzen. */
const MERK_GRUND = 4;
const MERK_JE_STEIN = 1;
const MERK_MINDESTENS = 6;
const MERK_HOECHSTENS = 30;
/** Anteil der Fragen „Was steht auf …?“, die nach einem besetzten Feld fragen. */
const ANTEIL_BESETZT = 0.7;
/** Ja-Nein-Fragen kommen je zur Hälfte mit „ja“. */
const HALB = 0.5;
/** Ablenkfelder bei „Wo steht …?“: höchstens so weit vom richtigen Feld entfernt. */
const NAHE = 2;
/** Felder des Brettes und Felder je Reihe. */
const FELDER = 64;
const BREITE = 8;

const ROLLEN: readonly Role[] = ["king", "queen", "rook", "bishop", "knight", "pawn"];
const FEN_BUCHSTABE: Readonly<Record<Role, "k" | "q" | "r" | "b" | "n" | "p">> = {
  king: "k",
  queen: "q",
  rook: "r",
  bishop: "b",
  knight: "n",
  pawn: "p",
};

/** Das Kürzel einer Figur. Beispiel: weißer Springer → „wn“. */
export function figurkuerzel(figur: Piece): Figurkuerzel {
  return `${figur.color === "white" ? "w" : "b"}${FEN_BUCHSTABE[figur.role]}`;
}

/** Die Stufe einer Stellung nach der Zahl der Steine. Beispiel: 6 Steine → leicht. */
export function merkstufe(steine: number): Trainerstufe {
  if (steine <= LEICHT_BIS_STEINE) return "leicht";
  return steine <= MITTEL_BIS_STEINE ? "mittel" : "schwer";
}

/**
 * Wie lange die Stellung zu sehen ist, in Sekunden.
 *
 * Warum: Eine Stellung mit drei Steinen merkt man sich schneller als eine volle. Wer mehr Zeit
 * braucht, verlängert mit „Mehr Zeit“; wer fertig ist, blendet früher aus (die Oberfläche).
 * Beispiele: 3 Steine → 7 s; 32 Steine → 30 s; 1 Stein → 6 s.
 */
export function merksekunden(steine: number): number {
  return Math.min(MERK_HOECHSTENS, Math.max(MERK_MINDESTENS, MERK_GRUND + steine * MERK_JE_STEIN));
}

/** Alle Figuren mit ihrem Feld. */
function figurenMitFeld(brett: Board): { feld: number; figur: Piece }[] {
  return [...brett.occupied].flatMap((feld) => {
    const figur = brett.get(feld);
    return figur ? [{ feld, figur }] : [];
  });
}

/** Bis zu `anzahl` verschiedene Werte außer dem richtigen, gemischt mit ihm. */
function mitAblenkern(richtig: string, kandidaten: readonly string[], zufall: Zufall): string[] {
  const andere = mische([...new Set(kandidaten)].filter((k) => k !== richtig), zufall);
  return mische([richtig, ...andere.slice(0, OPTIONEN - 1)], zufall);
}

/** „Was steht auf f6?“: meist ein besetztes Feld, sonst ein leeres. */
function figurAuf(brett: Board, zufall: Zufall): Merkfrage | null {
  const besetzt = figurenMitFeld(brett);
  const leer = Array.from({ length: FELDER }, (_, i) => i).filter((i) => !brett.has(i));
  const nimmBesetzt = zufall() < ANTEIL_BESETZT || leer.length === 0;
  const feld = nimmBesetzt ? waehle(besetzt, zufall)?.feld : waehle(leer, zufall);
  if (feld === undefined) return null;
  const figur = brett.get(feld);
  const antwort: Figurkuerzel = figur ? figurkuerzel(figur) : "leer";
  const kandidaten = ["leer", ...besetzt.map((b) => figurkuerzel(b.figur))];
  return { art: "figurAuf", feld: makeSquare(feld), optionen: mitAblenkern(antwort, kandidaten, zufall), antwort };
}

/** Abstand zweier Felder in Königszügen. */
function abstand(a: number, b: number): number {
  const linie = Math.abs((a % BREITE) - (b % BREITE));
  return Math.max(linie, Math.abs(Math.floor(a / BREITE) - Math.floor(b / BREITE)));
}

/** „Wo steht der weiße König?“: nur Figuren, die es auf ihrer Seite einmal gibt. */
function wo(brett: Board, zufall: Zufall): Merkfrage | null {
  const alle = figurenMitFeld(brett).filter(({ figur }) => figur.role !== "pawn");
  const einzeln = alle.filter(
    (a) => alle.filter((b) => figurkuerzel(b.figur) === figurkuerzel(a.figur)).length === 1,
  );
  const gewaehlt = waehle(einzeln, zufall);
  if (!gewaehlt) return null;
  const nah = Array.from({ length: FELDER }, (_, i) => i).filter(
    (i) => i !== gewaehlt.feld && abstand(i, gewaehlt.feld) <= NAHE,
  );
  const antwort = makeSquare(gewaehlt.feld);
  const optionen = mitAblenkern(antwort, nah.map(makeSquare), zufall);
  return { art: "wo", figur: figurkuerzel(gewaehlt.figur), optionen, antwort };
}

/** Ein Paar Angreifer und gegnerische Figur, und ob der Angriff besteht. */
interface Angriffspaar {
  readonly von: number;
  readonly nach: number;
  readonly greiftAn: boolean;
}

/**
 * Paare für „Greift … an?“: Angreifer ist eine Leicht- oder Schwerfigur; das Ziel steht auf
 * ihrer Linie (auf dem leeren Brett erreichbar). „Nein“ heißt dann: Der Weg ist verstellt.
 * Regel: Kapitel 1, Angreifer: Eine Figur greift an, was sie im nächsten Zug schlagen könnte.
 */
function angriffspaare(brett: Board): Angriffspaar[] {
  const angreifer = figurenMitFeld(brett).filter(
    ({ figur }) => figur.role !== "pawn" && figur.role !== "king",
  );
  return angreifer.flatMap(({ feld, figur }) => {
    const frei = attacks(figur, feld, SquareSet.empty());
    const echt = attacks(figur, feld, brett.occupied);
    const gegner = brett[figur.color === "white" ? "black" : "white"];
    return [...frei.intersect(gegner)].map((nach) => ({ von: feld, nach, greiftAn: echt.has(nach) }));
  });
}

/** „Greift der Läufer c4 die Figur auf f7 an?“, ja und nein je zur Hälfte, wenn möglich. */
function angriff(brett: Board, zufall: Zufall): Merkfrage | null {
  const paare = angriffspaare(brett);
  const ja = paare.filter((p) => p.greiftAn);
  const nein = paare.filter((p) => !p.greiftAn);
  const wunsch = zufall() < HALB ? ja : nein;
  const paar = waehle(wunsch.length > 0 ? wunsch : paare, zufall);
  const figur = paar ? brett.get(paar.von) : undefined;
  const ziel = paar ? brett.get(paar.nach) : undefined;
  if (!paar || !figur || !ziel) return null;
  return {
    art: "angriff",
    von: makeSquare(paar.von),
    figur: figurkuerzel(figur),
    nach: makeSquare(paar.nach),
    ziel: figurkuerzel(ziel),
    optionen: JA_NEIN,
    antwort: paar.greiftAn ? "ja" : "nein",
  };
}

/** „Wie viele Bauern hat Schwarz?“: vier Zahlen nebeneinander, die richtige darunter. */
function bauern(brett: Board, zufall: Zufall): Merkfrage | null {
  const farbe = zufall() < HALB ? "w" : "b";
  const zahl = brett.pawn.intersect(brett[farbe === "w" ? "white" : "black"]).size();
  const start = Math.max(0, zahl - zahlBis(OPTIONEN, zufall));
  const optionen = Array.from({ length: OPTIONEN }, (_, i) => String(start + i));
  return { art: "bauern", farbe, optionen, antwort: String(zahl) };
}

const BAUER: Readonly<Record<Merkfrageart, (brett: Board, zufall: Zufall) => Merkfrage | null>> = {
  figurAuf,
  wo,
  angriff,
  bauern,
};

/**
 * Drei Fragen verschiedener Art zu einer Stellung.
 *
 * Eingaben: Brett, Zufall. Ausgabe: bis zu drei Fragen; jede Art höchstens einmal.
 * Beispiel: Abb. 0.12 (Rochade) → „Was steht auf h1?“, „Wo steht der schwarze König?“, „Wie
 * viele Bauern hat Weiß?“.
 * Sonderfall: Gibt eine Art nichts her (keine Leichtfigur für den Angriff), kommt eine andere.
 */
export function merkfragen(brett: Board, zufall: Zufall): Merkfrage[] {
  const arten = mische(Object.keys(BAUER) as Merkfrageart[], zufall);
  return arten
    .map((art) => BAUER[art](brett, zufall))
    .filter((f): f is Merkfrage => f !== null)
    .slice(0, FRAGEN_JE_STELLUNG);
}

/**
 * Eine Runde „Stellung merken“ aus den Abbildungen des Buches.
 *
 * Warum: Die Stufe misst die Zahl der Steine (bis 8 leicht, bis 16 mittel, darüber schwer);
 * reicht eine Stufe nicht, füllen die Nachbarstufen auf (training/stufen.ts).
 * Eingaben: Buchstellungen, Zahl der Aufgaben, Zufall, Stufe (null: gemischt).
 * Ausgabe: Aufgaben mit je drei Fragen; Stellungen ohne genug Fragen fallen weg.
 */
export function merkrunde(
  stellungen: readonly Buchstellung[],
  anzahl: number,
  zufall: Zufall,
  stufe: Trainerstufe | null,
): Merkaufgabe[] {
  const kandidaten = stellungen.map((b) => ({
    buch: b,
    stufe: merkstufe(b.stellung.brett.occupied.size()),
  }));
  return rundeNachStufe(kandidaten, stufe, anzahl * 2, zufall)
    .map(({ buch, stufe: s }) => ({
      nummer: buch.nummer,
      fen: buch.stellung.fen,
      stufe: s,
      fragen: merkfragen(buch.stellung.brett, zufall),
    }))
    .filter((a) => a.fragen.length === FRAGEN_JE_STELLUNG)
    .slice(0, anzahl);
}

/** Ob die gegebene Antwort stimmt. Beispiel: Frage mit Antwort „wn“, gewählt „wn“ → richtig. */
export function pruefeMerkantwort(frage: Merkfrage, gewaehlt: string): boolean {
  return frage.antwort === gewaehlt;
}

/**
 * Die Figuren einer Stellung als Liste je Seite, in der Notation der Sprache: König, Dame, Turm,
 * Läufer, Springer, dann die Bauern nur mit Feld (Kapitel 0, Notation).
 *
 * Warum: Wer mit Bildschirmleser übt, braucht die Stellung als Text, bevor sie verschwindet.
 * Beispiel: Grundreihenmatt (Weiß Kg1, Td1, f2, g2, h2) → weiß: ["Kg1", "Td1", "f2", "g2", "h2"].
 */
export function figurenliste(
  brett: Board,
  buchstaben: Readonly<Record<string, string>>,
): { readonly w: string[]; readonly b: string[] } {
  const liste = (farbe: "white" | "black") =>
    ROLLEN.flatMap((rolle) =>
      [...brett.pieces(farbe, rolle)].map((feld) => {
        const englisch = FEN_BUCHSTABE[rolle].toUpperCase();
        const buchstabe = rolle === "pawn" ? "" : (buchstaben[englisch] ?? englisch);
        return `${buchstabe}${makeSquare(feld)}`;
      }),
    );
  return { w: liste("white"), b: liste("black") };
}
