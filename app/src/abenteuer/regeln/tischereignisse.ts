/**
 * Ereignisse des Tischgesprächs (docs/spiel/29_Tischgespraech.md, Abschnitt 3): Was ist mit einem
 * Halbzug der Partie geschehen, worüber der Gegner oder Ambrose etwas sagen könnte?
 *
 * Rolle im Gesamtbild: reine Regeln ohne React, nur aus dem Verlauf der Partie (Stellungen und wer
 * zog), ohne Bewertung der Engine. regeln/tischgespraech.ts entscheidet, ob und wer spricht;
 * anbindung/Tischgespraech.tsx zeigt die Zeile in der Sprechblase.
 * Warum ohne Engine: Die Zeilen sollen sofort kommen und dürfen nie einen Zug verraten; Material,
 * Schach, Rochade und Umwandlung sieht jeder am Brett.
 * Buchbezug: Kapitel 1, Faustwerte der Figuren (Leichtfigur 3 Bauerneinheiten).
 * Abhängigkeiten: regeln/partiemomente.ts (Verlauf, Stellungspaare, Material).
 */
import type { Color } from "chessops/types";
import { gegner, type Stellung } from "../../schach/stellung";
import {
  bilanzen,
  material,
  stellungspaar,
  unterschiedHaelt,
  type Partieverlauf,
} from "./partiemomente";

/** Ereignisse der Partie, nach Wichtigkeit geordnet (das erste zutreffende zählt je Halbzug). */
export const PARTIEEREIGNISSE = [
  "falle",
  "hinten",
  "vorne",
  "umwandlung",
  "flaggt",
  "schlaegtFigur",
  "verliertFigur",
  "gibtSchach",
  "schach",
  "rochade",
  "premove",
  "beginn",
] as const;

export type Partieereignis = (typeof PARTIEEREIGNISSE)[number];

/**
 * Varianten ohne Schach: Im Räuberschach darf der König geschlagen werden, ein Schachgebot gibt es
 * nicht (Regel: docs/spiel/10_Sprueche_Schauplaetze_Varianten.md, Räuberschach). Im Königsrennen ist Schach verboten und
 * kommt deshalb nie vor.
 */
const VARIANTEN_OHNE_SCHACH: ReadonlySet<string> = new Set(["raeuberschach"]);

/** Kennt die Variante (Kennung oder undefined für gewöhnliches Schach) ein Schachgebot? */
export function kenntSchach(variante: string | undefined): boolean {
  return variante === undefined || !VARIANTEN_OHNE_SCHACH.has(variante);
}

/** Ereignisse außerhalb der Halbzüge: Uhr und Ende der Partie. */
export type Randereignis = "zeitnot" | "sieg" | "remis" | "niederlage" | "zeitsieg";

/** Ereignisse der Rätsel (Abschnitt 3). */
export type Raetselereignis = "richtig" | "falsch" | "hinweis" | "serie" | "letzte";

export type Tischereignis = Partieereignis | Randereignis | Raetselereignis;

/** Ab so viel Material (Bauerneinheiten) zählt ein Schlag als Figur: eine Leichtfigur. */
const LEICHTFIGUR = 3;
/** Vorsprung oder Rückstand in Bauerneinheiten für `vorne` und `hinten`. */
const VORSPRUNG = 3;
/** Ein rochierender König geht zwei Linien weit. */
const ROCHADEWEITE = 2;
const LINIEN = 8;
/**
 * Bis zu diesem Halbzug gilt ein Rückstand gegen einen Fallensteller als Eröffnungsfalle: zehn Züge
 * je Seite, so lang wie die üblichen Fallen (Stafford, Englund, Wayward Queen, Halloween), und zwei
 * Halbzüge, bis der Rückstand zählt.
 */
const FALLE_BIS_HALBZUG = 22;

/** Wie viel Material verlor `farbe` mit dem Halbzug (Bauerneinheiten)? */
function verlust(vor: Stellung, nach: Stellung, farbe: Color): number {
  return material(vor, farbe) - material(nach, farbe);
}

/** Zog der König der Seite zwei Linien weit (Rochade)? */
function rochiert(vor: Stellung, nach: Stellung, farbe: Color): boolean {
  const a = vor.brett.kingOf(farbe);
  const b = nach.brett.kingOf(farbe);
  if (a === undefined || b === undefined) return false;
  return (
    Math.abs((a % LINIEN) - (b % LINIEN)) === ROCHADEWEITE && a - (a % LINIEN) === b - (b % LINIEN)
  );
}

/**
 * Wurde ein Bauer der ziehenden Seite zur Dame? Ein Bauer weniger und eine Dame mehr.
 * Warum beides: Im Atomschach verschwindet auch der schlagende Bauer, und die Sätze zur Umwandlung
 * sprechen von der Dame; ein neuer Springer oder Turm bleibt deshalb ohne Satz.
 */
function wirdDame(vor: Stellung, nach: Stellung, farbe: Color): boolean {
  const zahl = (s: Stellung, rolle: "pawn" | "queen") => s.brett.pieces(farbe, rolle).size();
  return zahl(nach, "pawn") < zahl(vor, "pawn") && zahl(nach, "queen") > zahl(vor, "queen");
}

/**
 * Hält mit Halbzug `h` zum ersten Mal in der Partie ein so großer Vorsprung (oder Rückstand) des
 * Helden? Erst zwei Halbzüge nach dem Schlag, damit kein Abtausch zählt (partiemomente.ts,
 * unterschiedHaelt). Sonderfälle: Beginnt die Partie schon so, zählt es nie; im Räuberschach auch
 * nicht, dort ist weniger Material gut.
 */
function erstmals(verlauf: Partieverlauf, h: number, richtung: 1 | -1): boolean {
  if (verlauf.ohneSchach === true) return false;
  if (richtung * (bilanzen(verlauf)[0] ?? 0) >= VORSPRUNG) return false;
  const haelt = (i: number) => unterschiedHaelt(verlauf, i, { ab: VORSPRUNG, richtung });
  if (!haelt(h)) return false;
  for (let i = 1; i < h; i++) if (haelt(i)) return false;
  return true;
}

/**
 * Beginnt der Gegner mit Halbzug `h` auf Zeit zu spielen (Bully-Modus, spiel/flaggen.ts)? Nur der
 * erste Flaggzug einer Folge zählt, damit er nicht nach jedem Zug dasselbe sagt.
 */
function beginntZuFlaggen(verlauf: Partieverlauf, h: number): boolean {
  const merkmale = verlauf.merkmale ?? [];
  return merkmale[h - 1] === "flaggt" && merkmale[h - 1 - 2] !== "flaggt";
}

/** Ist dies der erste Halbzug des Gegners in der Partie? */
function ersterZugDesGegners(verlauf: Partieverlauf, h: number): boolean {
  return verlauf.vomHelden.findIndex((held) => !held) === h - 1;
}

/** Trifft das Ereignis auf Halbzug `h` zu? (Einzelprüfung, für den Test und tischereignis.) */
export function trifftZu(ereignis: Partieereignis, verlauf: Partieverlauf, h: number): boolean {
  const s = stellungspaar(verlauf, h);
  if (!s) return false;
  const heldZog = verlauf.vomHelden[h - 1] === true;
  const ziehend = heldZog ? verlauf.held : gegner(verlauf.held);
  const schach = verlauf.ohneSchach !== true && s.nach.regeln?.isCheck() === true;
  switch (ereignis) {
    case "falle":
      return (
        !heldZog &&
        verlauf.fallensteller === true &&
        h <= FALLE_BIS_HALBZUG &&
        erstmals(verlauf, h, -1)
      );
    case "hinten":
      return erstmals(verlauf, h, -1);
    case "vorne":
      return erstmals(verlauf, h, 1);
    case "umwandlung":
      return wirdDame(s.vor, s.nach, ziehend);
    case "schlaegtFigur":
      return !heldZog && verlust(s.vor, s.nach, verlauf.held) >= LEICHTFIGUR;
    case "verliertFigur":
      return heldZog && verlust(s.vor, s.nach, gegner(verlauf.held)) >= LEICHTFIGUR;
    case "gibtSchach":
      return !heldZog && schach;
    case "schach":
      return heldZog && schach;
    case "rochade":
      return heldZog && rochiert(s.vor, s.nach, verlauf.held);
    case "flaggt":
      return !heldZog && beginntZuFlaggen(verlauf, h);
    case "premove":
      return heldZog && verlauf.merkmale?.[h - 1] === "premove";
    case "beginn":
      return ersterZugDesGegners(verlauf, h);
  }
}

/**
 * Das wichtigste Ereignis des Halbzugs `h` (1-basiert) oder null.
 *
 * Warum nur eines: Je Halbzug spricht höchstens eine Figur; die Ordnung in PARTIEEREIGNISSE sagt,
 * was zählt (ein Rückstand ist wichtiger als ein Schach).
 * Beispiel: Der Gegner schlägt mit Sxe5 einen Springer → „schlaegtFigur“; der Held rochiert kurz →
 * „rochade“. Sonderfall: Gegner der Bilanz ist immer der Held (`vorne`: der Held liegt vorn). Gegen
 * einen Fallensteller wird ein Rückstand in den ersten zehn Zügen, den sein Zug bringt, zu „falle“.
 */
export function tischereignis(verlauf: Partieverlauf, h: number): Partieereignis | null {
  return PARTIEEREIGNISSE.find((e) => trifftZu(e, verlauf, h)) ?? null;
}
