/**
 * Feine Bilder der Möbel: Bilder in `fein`-facher Auflösung (Katalogfeld `quelle_fein`), die die
 * App mit 1/fein zeichnet; Zuschnitt, Teilbereiche und Dachzeilen kommen in Spielpixeln und werden
 * hier in ganze Bildpunkte umgerechnet.
 *
 * Warum: Die Gemini-Teile kommen mit fein 1,5 (Entscheidung des Autors, 10.12.2026; vorher 2).
 * Bei Zoom 3 (weltmassstab.ts) wird ein Bildpunkt dann genau 2 Bildschirmpixel breit; bei fein 2
 * waren es 1,5 und die Spalten ungleich breit. Mit 1,5 fallen Kanten aber oft zwischen zwei
 * Bildpunkte (3 Spielpixel → 4,5); ungerundet zeigte ein Zuschnitt eine halbe Spalte des Nachbarn.
 * Rolle im Gesamtbild: moebel.ts (Rahmen, Zuschnitt, Dach), teilbereiche.ts (inBildpixeln).
 */
import { type Dachangabe, istFlaechenliste, type Schneeflaeche } from "./winter";

/** Bildpunkte je Spielpixel eines Möbels (moebel.json `fein`, jede Zahl über 0), sonst 1. */
export function feinheit(angabe: { readonly fein?: number }): number {
  return typeof angabe.fein === "number" && angabe.fein > 0 ? angabe.fein : 1;
}

/** Spielpixel in ganze Bildpunkte. Beispiel: 3 bei fein 1,5 → 5 (4,5 gerundet); bei fein 2 → 6. */
export function bildpunkte(spielpixel: number, fein: number): number {
  return Math.round(spielpixel * fein);
}

/**
 * Katalogfeld `dach` in Zeilen der feinen Textur (Zahl, jede Stützstelle, jede Kante einer
 * Schneefläche). Beispiel: 7, fein 1,5 → 11; [[0, 4, 48, 20]] → [[0, 6, 72, 30]].
 */
export function dachfein(dach: Dachangabe, fein: number): Dachangabe {
  if (typeof dach === "number") return bildpunkte(dach, fein);
  if (istFlaechenliste(dach)) {
    return dach.map(
      ([x0, y0, x1, y1]): Schneeflaeche => [
        bildpunkte(x0, fein),
        bildpunkte(y0, fein),
        bildpunkte(x1, fein),
        bildpunkte(y1, fein),
      ],
    );
  }
  return (dach as readonly number[]).map((d) => bildpunkte(d, fein));
}

/**
 * Zuschnitt (links, oben, rechts, unten in Spielpixeln, Editor 1.5) als Rahmen in Bildpunkten
 * innerhalb des Rahmens `basis` (Bildpunkte des Bogens). Mindestens 1 × 1.
 * Beispiel: Rahmen (0, 0, 46 × 30), Zuschnitt (1, 0, 3, 0), fein 1,5 → (2, 0, 40 × 30).
 */
export function zugeschnitten(
  basis: {
    readonly x: number;
    readonly y: number;
    readonly breite: number;
    readonly hoehe: number;
  },
  zuschnitt: readonly [number, number, number, number],
  fein: number,
): { readonly x: number; readonly y: number; readonly breite: number; readonly hoehe: number } {
  const [links, oben, rechts, unten] = zuschnitt.map((z) => bildpunkte(z, fein));
  const l = links ?? 0;
  const o = oben ?? 0;
  return {
    x: basis.x + l,
    y: basis.y + o,
    breite: Math.max(1, basis.breite - l - (rechts ?? 0)),
    hoehe: Math.max(1, basis.hoehe - o - (unten ?? 0)),
  };
}
