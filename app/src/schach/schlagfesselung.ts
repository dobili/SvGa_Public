/**
 * Absolute Fesselung: Welche Figur darf auf einem Feld nicht schlagen, weil sie vor ihrem König steht?
 *
 * Rolle im Gesamtbild: gemeinsame Grundlage der Drohungen (schach/drohungen.ts, schlagsperre) und des
 * Zählwerkzeugs (analyse/k1-zaehlen.ts), damit beide dieselbe Fesselung sehen.
 * Buchbezug: Kapitel 2, Abb. 2.25; Kapitel 7, Motiv Fesselung.
 * Abhängigkeiten: chessops, angreifer.ts.
 */
import { attacks, ray } from "chessops/attacks";
import type { Board } from "chessops/board";
import { SquareSet } from "chessops/squareSet";
import type { Square } from "chessops/types";
import { opposite } from "chessops/util";
import { direkteAngreifer } from "./angreifer";

/**
 * Die Figur, die eine Figur an den eigenen König fesselt, sodass sie nicht auf `ziel` schlagen
 * darf, oder null.
 *
 * Regel: Kapitel 2 (absolute Fesselung): Die Figur steht zwischen dem eigenen König und einer
 * gegnerischen Langschrittfigur. Schlagen darf sie nur entlang der Fesselungslinie.
 * Beispiel: Abb. 2.25: Der Springer c3 ist an den König e1 gefesselt (Lb4) und deckt e4 nicht,
 * deshalb gewinnt 7... Sxe4 den Bauern.
 */
export function fesselndeFigur(brett: Board, feld: Square, ziel: Square): Square | null {
  const figur = brett.get(feld);
  const koenig = figur ? brett.kingOf(figur.color) : undefined;
  if (!figur || koenig === undefined || figur.role === "king") return null;
  const linie = ray(koenig, feld);
  if (linie.isEmpty() || linie.has(ziel)) return null;
  const ohne = brett.occupied.without(feld);
  for (const stand of linie.intersect(brett[opposite(figur.color)])) {
    const fessler = brett.get(stand);
    if (fessler && attacks(fessler, stand, ohne).has(koenig)) return stand;
  }
  return null;
}

/**
 * Die direkten Angreifer und Verteidiger eines Feldes, die an ihren König gefesselt sind und dort
 * deshalb nicht schlagen dürfen, je mit der fesselnden Figur.
 *
 * Warum: Das Zählwerkzeug (k1-zaehlen) zählt sie mit, darf aber nicht behaupten, sie schlügen zurück.
 * Regel: Kapitel 2, Abb. 2.25: Der Springer c3 ist an den König e1 gefesselt, 7... Sxe4 geht.
 * Eingaben: Brett, Feld. Ausgabe: gefesselte Figur → Fessler; leer ohne Fesselung.
 * Sonderfall: Figuren in einer Batterie dahinter bleiben außen vor, wie in schlagsperre.
 */
export function gefesseltBeimSchlag(brett: Board, ziel: Square): ReadonlyMap<Square, Square> {
  const gefesselt = new Map<Square, Square>();
  for (const farbe of ["white", "black"] as const) {
    for (const { feld } of direkteAngreifer(
      brett,
      ziel,
      farbe,
      brett.occupied,
      SquareSet.empty(),
    )) {
      const fessler = fesselndeFigur(brett, feld, ziel);
      if (fessler !== null) gefesselt.set(feld, fessler);
    }
  }
  return gefesselt;
}
