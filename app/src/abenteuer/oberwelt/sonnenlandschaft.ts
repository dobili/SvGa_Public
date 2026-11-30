/**
 * Leinwand und Landschaft der Sonnenstandsanzeige (sonnenbild.ts): ferne Hügel im Dunst, nahe
 * grüne Hügel mit Grasskante, vier Tannen und ein Häuschen, dessen Fenster abends leuchtet.
 * Warum eine Landschaft (Wunsch des Autors, 30.11.2026: „realistischer“): Sonne und Mond gehen
 * hinter Hügeln auf und unter, und am Licht von Hügeln, Wolken und Fenster liest man die Stunde
 * auch ohne den Himmel. Die Farben gleiten mit der Helligkeit (0 Nacht, 1 Tag) und nehmen einen
 * Hauch der Horizontfarbe an (Morgenrot, Abendglühen).
 * Rolle im Gesamtbild: Teil von sonnenbild.ts, ausgelagert wegen der Dateigröße; dazu die
 * Leinwand (Punkte zeilenweise) und `streifen` für die Darstellung in Sonnenstand.tsx.
 * Abhängigkeiten: sonnenstand.ts (Typ der Lage), tageslicht.ts (Mischen).
 */
import type { Sonnenlage } from "./sonnenstand";
import { mische } from "./tageslicht";

/** Größe des Bildes in Bildpunkten (die Anzeige vergrößert jeden auf 2 × 2 Pixel). */
export const BILD_BREITE = 32;
export const BILD_HOEHE = 19;
/** Anteile beim Mischen: Dunst der fernen Hügel, ihre Kante, Hauch auf der Grasskante. */
const DUNST = 0.25;
const DUNST_KANTE = 0.3;
const KANTE_HAUCH = 0.2;
/** Häuschen: Breite und Höhe der Wand (das Dach steht je Seite einen Punkt über). */
const HAUS_BREITE = 4;
const HAUS_WAND = 3;

/** Farben der Landschaft bei Nacht und bei Tag (0xRRGGBB). */
const L = {
  fernNacht: 0x0e1426,
  fernTag: 0x7aa0b8,
  nahNacht: 0x08120e,
  nahTag: 0x3e7a3c,
  kanteNacht: 0x10201a,
  kanteTag: 0x74b052,
  baumNacht: 0x050c0a,
  baumTag: 0x285a34,
  stammNacht: 0x0a0806,
  stammTag: 0x5a3a24,
  wandNacht: 0x1e1820,
  wandTag: 0xe8dcc0,
  dachNacht: 0x160c0e,
  dachTag: 0xa8423a,
  fensterLicht: 0xffd070,
  fensterNacht: 0x2a3a50,
  fensterTag: 0x7fa8c8,
} as const;

/** Oberkante der fernen und der nahen Hügel je Spalte (Zeile des obersten Punkts). */
const FERN = [
  13, 13, 12, 12, 12, 12, 11, 11, 11, 12, 12, 13, 13, 12, 12, 11, 11, 10, 10, 11, 11, 12, 12, 12,
  13, 13, 12, 12, 12, 13, 13, 13,
];
const NAH = [
  15, 15, 15, 14, 14, 14, 15, 15, 16, 16, 16, 15, 15, 15, 14, 14, 14, 15, 15, 16, 16, 16, 16, 15,
  15, 14, 14, 14, 15, 15, 15, 15,
];
/** Tannen: Spalte der Mitte und Größe; bei Auf- und Untergang (Spalte 3
 * bis 6 und 26 bis 29) frei, damit man die tiefe Sonne sieht. */
const TANNEN: readonly { readonly x: number; readonly gross: boolean }[] = [
  { x: 1, gross: false },
  { x: 8, gross: true },
  { x: 24, gross: true },
  { x: 30, gross: false },
];
/** Form der Tannen von oben nach unten (# Nadeln, | Stamm auf der Grasskante), gestuft wie
 * Zweige. */
const TANNE_GROSS = ["..#..", ".###.", "..#..", ".###.", "#####", "..|.."];
const TANNE_KLEIN = [".#.", ".#.", "###", "###", ".|."];
/** Das Häuschen: linke Spalte und Bodenzeile. */
const HAUS = { x: 18, boden: 16 } as const;
/** Schein des leuchtenden Fensters auf die Nachbarpunkte. */
const FENSTERSCHEIN = 0.22;
/** Ab dieser Dunkelheit (1 − Helligkeit) leuchtet das Fenster. */
const FENSTER_AN = 0.45;
export type Leinwand = number[];

export function setze(bild: Leinwand, x: number, y: number, farbe: number): void {
  if (x < 0 || y < 0 || x >= BILD_BREITE || y >= BILD_HOEHE) return;
  bild[y * BILD_BREITE + x] = farbe;
}

/** Legt eine Farbe mit Deckkraft über den Punkt. */
export function blende(
  bild: Leinwand,
  x: number,
  y: number,
  farbe: number,
  deckkraft: number,
): void {
  if (x < 0 || y < 0 || x >= BILD_BREITE || y >= BILD_HOEHE || deckkraft <= 0) return;
  const i = y * BILD_BREITE + x;
  bild[i] = mische(bild[i] ?? farbe, farbe, Math.min(1, deckkraft));
}

/** Ferne Hügel im Dunst (mit Horizontfarbe), davor die nahen Hügel mit heller Grasskante. */
function maleHuegel(bild: Leinwand, lage: Sonnenlage): void {
  const fern = mische(mische(L.fernNacht, L.fernTag, lage.hell), lage.horizont, DUNST);
  const fernKante = mische(fern, lage.horizont, DUNST_KANTE);
  const nah = mische(L.nahNacht, L.nahTag, lage.hell);
  const kante = mische(mische(L.kanteNacht, L.kanteTag, lage.hell), lage.horizont, KANTE_HAUCH);
  for (let x = 0; x < BILD_BREITE; x++) {
    const obenFern = FERN[x] ?? BILD_HOEHE;
    const obenNah = NAH[x] ?? BILD_HOEHE;
    for (let y = obenFern; y < BILD_HOEHE; y++)
      setze(bild, x, y, y === obenFern ? fernKante : fern);
    for (let y = obenNah; y < BILD_HOEHE; y++) setze(bild, x, y, y === obenNah ? kante : nah);
  }
}

/** Tannen als Dreieck aus Punkten mit Stamm; Häuschen mit Dach und Fenster. */
function maleBaeumeUndHaus(bild: Leinwand, lage: Sonnenlage): void {
  const baum = mische(L.baumNacht, L.baumTag, lage.hell);
  const stamm = mische(L.stammNacht, L.stammTag, lage.hell);
  for (const t of TANNEN) {
    const form = t.gross ? TANNE_GROSS : TANNE_KLEIN;
    const boden = NAH[t.x] ?? BILD_HOEHE;
    form.forEach((zeile, i) => {
      const y = boden - (form.length - 1) + i;
      [...zeile].forEach((zeichen, j) => {
        const x = t.x + j - Math.floor(zeile.length / 2);
        if (zeichen !== ".") setze(bild, x, y, zeichen === "|" ? stamm : baum);
      });
    });
  }
  const wand = mische(L.wandNacht, L.wandTag, lage.hell);
  const dach = mische(L.dachNacht, L.dachTag, lage.hell);
  const dunkel = 1 - lage.hell;
  const fenster =
    dunkel >= FENSTER_AN ? L.fensterLicht : mische(L.fensterNacht, L.fensterTag, lage.hell);
  const { x, boden } = HAUS;
  for (let dx = 0; dx < HAUS_BREITE; dx++) {
    for (let dy = 1; dy <= HAUS_WAND; dy++) setze(bild, x + dx, boden - dy, wand);
    // Dach in zwei Reihen: unten mit Überstand je Seite, oben so breit wie die Wand.
    setze(bild, x + dx, boden - HAUS_WAND - 2, dach);
  }
  for (let dx = -1; dx <= HAUS_BREITE; dx++) setze(bild, x + dx, boden - HAUS_WAND - 1, dach);
  setze(bild, x + 1, boden - 2, fenster);
  if (dunkel >= FENSTER_AN) {
    blende(bild, x - 1, boden - 2, L.fensterLicht, dunkel * FENSTERSCHEIN);
    blende(bild, x + 1, boden - 1, L.fensterLicht, dunkel * FENSTERSCHEIN);
  }
}

/** Hügel, Tannen und Häuschen über das Bild malen (zuletzt: Sonne und Mond gehen dahinter unter). */
export function maleLandschaft(bild: Leinwand, lage: Sonnenlage): void {
  maleHuegel(bild, lage);
  maleBaeumeUndHaus(bild, lage);
}

/** Ein waagrechter Streifen gleicher Farbe. */
export interface Streifen {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly farbe: number;
}

/**
 * Fasst gleiche Nachbarn jeder Zeile zu Streifen zusammen.
 * Beispiel: Zeile [A, A, B] → (0, A, Breite 2), (2, B, Breite 1).
 */
export function streifen(punkte: readonly number[]): Streifen[] {
  const ergebnis: Streifen[] = [];
  for (let y = 0; y < BILD_HOEHE; y++) {
    let beginn = 0;
    for (let x = 1; x <= BILD_BREITE; x++) {
      const farbe = punkte[y * BILD_BREITE + beginn] ?? 0;
      if (x < BILD_BREITE && punkte[y * BILD_BREITE + x] === farbe) continue;
      ergebnis.push({ x: beginn, y, breite: x - beginn, farbe });
      beginn = x;
    }
  }
  return ergebnis;
}
