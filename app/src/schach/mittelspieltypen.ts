/**
 * Merkmale einer Mittelspielstellung nach Bauernstruktur und Figuren: Isolani, hängende Bauern,
 * Karlsbader Struktur, Maroczy, Igel, Stonewall, französische und königsindische Bauernkette,
 * offenes und geschlossenes Zentrum, Könige auf verschiedenen Flügeln, Läuferpaar, ungleichfarbige
 * Läufer; je mit der Seite, der das Merkmal gehört.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (6.11.2026, Q15-1): die Mittelspielkarte der Auswertung
 * (spiel/phasenkarte.ts) nennt die Struktur, mit der das Mittelspiel beginnt. Nur, was eine
 * Rechnung sicher trifft; keine Pläne aus Figurenstellungen.
 * Schachliche Prüfung (4.12.2026): Isolani verlangt eine halboffene d-Linie für den Gegner (sonst
 * blockiert ein d-Bauer, eine andere Struktur), hängende Bauern verlangen halboffene c- und
 * d-Linie für den Gegner; Karlsbad gilt auch spiegelbildlich (Caro-Kann-Abtausch: Schwarz führt
 * den Minoritätsangriff); Maroczy verlangt einen schwarzen d-Bauern, Igel keinen weißen d-Bauern;
 * „entgegengesetzte Rochaden“ nur mit Königen auf den eigenen ersten zwei Reihen.
 * Abhängigkeiten: chessops (Board), phasentypen.ts (Hilfen).
 * Buchbezug: Kapitel 5 (Bauernstrukturen: Isolani 5.4, hängende Bauern 5.4, Carlsbad-Struktur und
 * Minderheitsangriff 5.5, Bauernkette 5.5, offene und geschlossene Stellung, Läuferpaar 5.6),
 * Kapitel 6 (entgegengesetzte Rochaden 6.3, königsindisches Wettrennen 6.6).
 */
import type { Board } from "chessops/board";
import type { Color } from "chessops/types";
import { squareFile, squareRank } from "chessops/util";
import { aufLinie, bauer, FARBEN, laeuferfarben } from "./phasentypen";

/** Mittelspielmerkmale nach Bauernstruktur und Figuren. */
export type Mittelspielmerkmal =
  | "isolani"
  | "haengendeBauern"
  | "karlsbad"
  | "maroczy"
  | "igel"
  | "stonewall"
  | "franzoesischeKette"
  | "koenigsindischeKette"
  | "offenesZentrum"
  | "geschlossenesZentrum"
  | "entgegengesetzteRochaden"
  | "ungleichfarbigeLaeufer"
  | "laeuferpaar";

/** Ein Merkmal mit der Seite, der es gehört (null: beiden, etwa eine Kette oder Rochaden). */
export interface Mittelspielbefund {
  readonly merkmal: Mittelspielmerkmal;
  readonly seite: Color | null;
}

/** Linien a bis h als Zahlen 0 bis 7 (chessops). */
const LINIE_B = 1;
const LINIE_C = 2;
const LINIE_D = 3;
const LINIE_E = 4;
/** König auf diesen Linien: Damenflügel (a bis c) bzw. Königsflügel (g, h). */
const DAMENFLUEGEL_BIS = 2;
const KOENIGSFLUEGEL_AB = 6;
/** Der König steht nach der Rochade auf der ersten oder zweiten eigenen Reihe. */
const ROCHADEREIHEN = 2;
const LETZTE_REIHE = 7;

const anders = (farbe: Color): Color => (farbe === "white" ? "black" : "white");

/** Isolani: d-Bauer ohne eigene c- und e-Bauern, der Gegner ohne d-Bauern (Kapitel 5, 5.4). */
function isolani(brett: Board, farbe: Color): boolean {
  return (
    aufLinie(brett, farbe, LINIE_D) &&
    !aufLinie(brett, farbe, LINIE_C) &&
    !aufLinie(brett, farbe, LINIE_E) &&
    !aufLinie(brett, anders(farbe), LINIE_D)
  );
}

/**
 * Hängende Bauern: c- und d-Bauer nebeneinander auf der 4. Reihe (Schwarz: 5.), ohne eigene b-
 * und e-Bauern, der Gegner ohne c- und d-Bauern (Kapitel 5, 5.4, Abb. 5.20).
 */
function haengend(brett: Board, farbe: Color): boolean {
  const reihe = farbe === "white" ? "4" : "5";
  const gegner = anders(farbe);
  return (
    bauer(brett, farbe, `c${reihe}`) &&
    bauer(brett, farbe, `d${reihe}`) &&
    !aufLinie(brett, farbe, LINIE_B) &&
    !aufLinie(brett, farbe, LINIE_E) &&
    !aufLinie(brett, gegner, LINIE_C) &&
    !aufLinie(brett, gegner, LINIE_D)
  );
}

/**
 * Karlsbader Struktur: d4 gegen d5, die eine Seite ohne c-Bauern (sie führt den
 * Minoritätsangriff), die andere ohne e-Bauern und mit c-Bauern zu Hause oder einen Schritt vor.
 * Regel: Kapitel 5, Carlsbad-Struktur und Minderheitsangriff (Abb. 5.32: Vorstoß b2–b4).
 * Ausgabe: die Seite mit dem Minoritätsangriff oder null.
 */
function karlsbad(b: Board): Color | null {
  if (!bauer(b, "white", "d4") || !bauer(b, "black", "d5")) return null;
  const weiss =
    !aufLinie(b, "white", LINIE_C) &&
    aufLinie(b, "white", LINIE_E) &&
    (bauer(b, "black", "c6") || bauer(b, "black", "c7")) &&
    !aufLinie(b, "black", LINIE_E);
  const schwarz =
    !aufLinie(b, "black", LINIE_C) &&
    aufLinie(b, "black", LINIE_E) &&
    (bauer(b, "white", "c3") || bauer(b, "white", "c2")) &&
    !aufLinie(b, "white", LINIE_E);
  return weiss ? "white" : schwarz ? "black" : null;
}

/** Feste Muster aus Bauernfeldern; `seite` sagt, wem das Merkmal gehört. */
const MUSTER: readonly {
  readonly merkmal: Mittelspielmerkmal;
  readonly seite: (b: Board) => Color | null | undefined;
}[] = [
  { merkmal: "karlsbad", seite: (b) => karlsbad(b) ?? undefined },
  {
    merkmal: "igel",
    seite: (b) =>
      ["a6", "b6", "d6", "e6"].every((f) => bauer(b, "black", f)) &&
      !aufLinie(b, "black", LINIE_C) &&
      !aufLinie(b, "white", LINIE_D)
        ? "black"
        : undefined,
  },
  {
    merkmal: "maroczy",
    seite: (b) =>
      bauer(b, "white", "c4") &&
      bauer(b, "white", "e4") &&
      !aufLinie(b, "white", LINIE_D) &&
      !aufLinie(b, "black", LINIE_C) &&
      aufLinie(b, "black", LINIE_D)
        ? "white"
        : undefined,
  },
  {
    merkmal: "stonewall",
    seite: (b) =>
      ["c3", "d4", "e3", "f4"].every((f) => bauer(b, "white", f))
        ? "white"
        : ["c6", "d5", "e6", "f5"].every((f) => bauer(b, "black", f))
          ? "black"
          : undefined,
  },
  {
    merkmal: "franzoesischeKette",
    seite: (b) =>
      ["d4", "e5"].every((f) => bauer(b, "white", f)) &&
      ["d5", "e6"].every((f) => bauer(b, "black", f))
        ? null
        : undefined,
  },
  {
    merkmal: "koenigsindischeKette",
    seite: (b) =>
      ["d5", "e4"].every((f) => bauer(b, "white", f)) &&
      ["d6", "e5"].every((f) => bauer(b, "black", f))
        ? null
        : undefined,
  },
];

/** Steht ein weißer Bauer dieser Linie direkt vor einem schwarzen (gesperrt)? */
function gesperrt(brett: Board, linie: number): boolean {
  for (const w of brett.pieces("white", "pawn")) {
    if (squareFile(w) !== linie || squareRank(w) >= LETZTE_REIHE) continue;
    if (brett.pieces("black", "pawn").has(w + 8)) return true;
  }
  return false;
}

/**
 * Das Zentrum: offen ohne jeden Bauern auf d- und e-Linie, geschlossen, wenn auf beiden Linien
 * Bauern einander sperren (Kapitel 5, offene und geschlossene Stellung). Eine Bauernkette ist
 * schon geschlossen; dann entfällt das Wort, die Kette sagt mehr.
 */
function zentrum(brett: Board, kette: boolean): Mittelspielmerkmal | null {
  const leer = FARBEN.every((f) => !aufLinie(brett, f, LINIE_D) && !aufLinie(brett, f, LINIE_E));
  if (leer) return "offenesZentrum";
  if (!kette && gesperrt(brett, LINIE_D) && gesperrt(brett, LINIE_E)) return "geschlossenesZentrum";
  return null;
}

/**
 * Stehen die Könige auf verschiedenen Flügeln (einer a bis c, der andere g oder h), je auf den
 * eigenen ersten zwei Reihen? Regel: Kapitel 6, 6.3 (entgegengesetzte Rochaden, Abb. 6.6).
 */
function entgegengesetzt(brett: Board): boolean {
  const lagen = FARBEN.map((f) => {
    const k = brett.kingOf(f);
    if (k === undefined) return null;
    const reihe = f === "white" ? squareRank(k) : LETZTE_REIHE - squareRank(k);
    return reihe < ROCHADEREIHEN ? squareFile(k) : null;
  });
  const [w, s] = lagen;
  if (w === null || s === null || w === undefined || s === undefined) return false;
  const dame = (l: number) => l <= DAMENFLUEGEL_BIS;
  const koenig = (l: number) => l >= KOENIGSFLUEGEL_AB;
  return (dame(w) && koenig(s)) || (koenig(w) && dame(s));
}

/**
 * Läufermerkmale: ungleichfarbige Einzelläufer, oder eine Seite mit Läufern auf beiden Farben
 * gegen eine ohne (Läuferpaar, Kapitel 5, 5.6).
 */
function laeufermerkmale(brett: Board): Mittelspielbefund[] {
  const [w = [], s = []] = FARBEN.map((f) => laeuferfarben(brett, f));
  const ergebnis: Mittelspielbefund[] = [];
  if (w.length === 1 && s.length === 1 && w[0] !== s[0])
    ergebnis.push({ merkmal: "ungleichfarbigeLaeufer", seite: null });
  const paar = (l: number[]) => new Set(l).size === 2;
  if (paar(w) !== paar(s))
    ergebnis.push({ merkmal: "laeuferpaar", seite: paar(w) ? "white" : "black" });
  return ergebnis;
}

/**
 * Die Merkmale einer Mittelspielstellung mit Seite, in fester Reihenfolge (Struktur vor Figuren).
 * Eingabe: Brett. Ausgabe: Liste, leer ohne Merkmal.
 * Beispiel: Damengambit, Abtauschvariante (W d4 e3, S c6 d5, ohne weißen c- und schwarzen
 * e-Bauern) → Karlsbad, Seite Weiß (Kapitel 5, Abb. 5.32).
 * Sonderfall: Ein Igel ist meist auch ein Maroczy; beide stehen dann in der Liste, der Igel zuerst.
 */
export function mittelspielbefunde(brett: Board): Mittelspielbefund[] {
  const ergebnis: Mittelspielbefund[] = [];
  for (const f of FARBEN) if (isolani(brett, f)) ergebnis.push({ merkmal: "isolani", seite: f });
  for (const f of FARBEN)
    if (haengend(brett, f)) ergebnis.push({ merkmal: "haengendeBauern", seite: f });
  for (const m of MUSTER) {
    const seite = m.seite(brett);
    if (seite !== undefined) ergebnis.push({ merkmal: m.merkmal, seite });
  }
  const kette = ergebnis.some((b) => b.merkmal.endsWith("Kette"));
  const mitte = zentrum(brett, kette);
  if (mitte) ergebnis.push({ merkmal: mitte, seite: null });
  if (entgegengesetzt(brett)) ergebnis.push({ merkmal: "entgegengesetzteRochaden", seite: null });
  return [...ergebnis, ...laeufermerkmale(brett)];
}

/** Nur die Namen der Merkmale (für Tests und Stellen ohne Seite). */
export function mittelspielmerkmale(brett: Board): Mittelspielmerkmal[] {
  return mittelspielbefunde(brett).map((b) => b.merkmal);
}
