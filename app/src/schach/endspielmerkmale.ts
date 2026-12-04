/**
 * Merkmale einer Endspielstellung, die sich sicher ablesen lassen: Mehrbauer, Freibauer,
 * entfernter Freibauer und (im Bauernendspiel) die direkte Opposition.
 *
 * Rolle im Gesamtbild: Die Endspielkarte der Auswertung (spiel/phasenkarte.ts, Q15-1) nennt
 * neben dem Typ nach Material (phasentypen.ts) diese Merkmale als kurze Marken.
 * Abhängigkeiten: chessops, quadrat.ts (Freibauern), opposition.ts, stellung.ts.
 * Buchbezug: Kapitel 8, Freibauern (8.7: „Freibauern: laufen lassen, schaffen, nutzen“,
 * entfernter Freibauer Abb. 8.47) und Opposition (8.2, Regel 2: „Die Opposition hat also der
 * Spieler, der nicht am Zug ist“).
 */
import type { Color } from "chessops/types";
import { squareFile } from "chessops/util";
import { oppositionDerStellung } from "./opposition";
import { FARBEN } from "./phasentypen";
import { freibauernBeider } from "./quadrat";
import { gegner, type Stellung } from "./stellung";

export type Endspielmerkmal = "mehrbauer" | "freibauer" | "entfernterFreibauer" | "opposition";

/** Ein Merkmal mit Seite und, beim Mehrbauern, der Zahl. */
export interface Endspielbefund {
  readonly merkmal: Endspielmerkmal;
  readonly seite: Color;
  readonly zahl: number;
}

/** So viele Linien Abstand zu jedem gegnerischen Bauern machen einen Freibauern „entfernt“. */
const ENTFERNT_AB = 3;

/** Bauern einer Seite. */
function bauern(stellung: Stellung, farbe: Color): number {
  return stellung.brett.pieces(farbe, "pawn").size();
}

/** Der Mehrbauer: die Seite mit mehr Bauern und die Differenz; null bei Gleichstand. */
function mehrbauer(stellung: Stellung): Endspielbefund | null {
  const differenz = bauern(stellung, "white") - bauern(stellung, "black");
  if (differenz === 0) return null;
  return {
    merkmal: "mehrbauer",
    seite: differenz > 0 ? "white" : "black",
    zahl: Math.abs(differenz),
  };
}

/**
 * Ist der Freibauer entfernt? Jeder gegnerische Bauer steht mindestens drei Linien weg, und der
 * Gegner hat Bauern (sonst ist jeder Freibauer „entfernt“, das Wort sagt dann nichts).
 * Regel: Kapitel 8, 8.7, Abb. 8.47 (a5 gegen Bauern auf f bis h).
 */
function entfernt(stellung: Stellung, feld: number, farbe: Color): boolean {
  const fremde = [...stellung.brett.pieces(gegner(farbe), "pawn")];
  if (fremde.length === 0) return false;
  return fremde.every((f) => Math.abs(squareFile(f) - squareFile(feld)) >= ENTFERNT_AB);
}

/** Freibauern je Seite; ein entfernter ersetzt den einfachen Eintrag dieser Seite. */
function freibauern(stellung: Stellung): Endspielbefund[] {
  const liste = freibauernBeider(stellung, "white");
  return FARBEN.flatMap((farbe) => {
    const eigene = liste.filter((f) => f.farbe === farbe);
    if (eigene.length === 0) return [];
    const weit = eigene.some((f) => entfernt(stellung, f.feld, farbe));
    return [
      { merkmal: weit ? "entfernterFreibauer" : "freibauer", seite: farbe, zahl: eigene.length },
    ];
  });
}

/**
 * Die Merkmale der Stellung zu Beginn des Endspiels.
 * Eingaben: Stellung, ob es ein reines Bauernendspiel ist (nur dort zählt die Opposition).
 * Ausgabe: Mehrbauer, Freibauern je Seite, Opposition, in dieser Reihenfolge.
 * Beispiel: Abb. 8.47 (W a5 g4 h2, S f6 g6 h7) → entfernter Freibauer Weiß, kein Mehrbauer.
 * Sonderfall: Opposition nur direkt (ein Feld zwischen den Königen); sie hat, wer nicht am Zug ist.
 */
export function endspielbefunde(stellung: Stellung, bauernendspiel: boolean): Endspielbefund[] {
  const ergebnis: Endspielbefund[] = [];
  const mehr = mehrbauer(stellung);
  if (mehr) ergebnis.push(mehr);
  ergebnis.push(...freibauern(stellung));
  const lage = bauernendspiel ? oppositionDerStellung(stellung) : null;
  if (lage?.art === "direkt")
    ergebnis.push({ merkmal: "opposition", seite: gegner(stellung.amZug), zahl: 0 });
  return ergebnis;
}
