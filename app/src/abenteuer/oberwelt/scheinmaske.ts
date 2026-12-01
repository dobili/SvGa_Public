/**
 * Schein endet an Wänden (Abendfotos 1.12.2026, Version 0.3.68: In der Bibliothek von Cedar Creek
 * und in Zimmern mit Innenwänden schien der Lampenschein durch die Wand in den Nachbarraum).
 *
 * Wie: Für jede Lichtquelle innen wird einmal je Karte gerechnet, welche Kacheln in ihrem Quadrat
 * das Licht sieht. Eine Bodenkachel ist hell, wenn von der Lampe aus eine gerade Linie zu ihrer
 * Mitte oder einer ihrer Ecken keine Wandkachel kreuzt (Kacheln der Ebene „waende“ mit
 * Kollision). So fällt Licht durch eine Türöffnung als Kegel in den Flur, aber nicht durch die
 * Wand. Wandkacheln bekommen Schein nur als Wandfläche bis zu drei Kacheln über einer hellen
 * Bodenkachel, nach oben schwächer (WAND_ANTEILE) (die Nordwand eines Raums ist in der Draufsicht drei Kacheln hoch zu sehen). Seiten-
 * und Südwände bleiben ohne Schein: Sie sind in der Draufsicht nur Kante und leere Fläche um die
 * Räume (Kartenfoto der Bibliothek um 22 Uhr, 1.12.2026: ein Wandrand mit Schein leuchtete als
 * heller Streifen neben dem Haus).
 * Hängt die Lampe an der Wand (Lichtpunkt in einer Wandkachel), sieht das Licht vom ersten
 * Boden darunter aus in den Raum.
 * Ausgabe sind die dunklen Kacheln als Rechtecke im Bild des Scheins (ganze Pixel, ein Texel je
 * Kartenpixel wie in lampenschein.ts), damit der Schein im Raster der Pixelgrafik bleibt.
 * Rolle im Gesamtbild: reine Logik ohne Phaser für lampenschein.ts, getestet in
 * scheinmaske.test.ts. Abhängigkeiten: lichtquellen.ts (nur der Typ).
 * Beispiel: Lampe im rechten Lesezimmer der Bibliothek, Wand dazwischen → die Kacheln links der
 * Wand sind dunkel, die Nordwand über dem eigenen Boden bekommt Schein.
 */
import type { Lichtquelle } from "./lichtquellen";

/** Die Wände einer Karte in Kacheln; außerhalb der Karte gilt alles als Wand. */
export interface Wandkarte {
  readonly breite: number;
  readonly hoehe: number;
  /** Kantenlänge einer Kachel in Pixeln. */
  readonly kachel: number;
  readonly wand: (x: number, y: number) => boolean;
}

/** Ein Rechteck in Pixeln im Bild des Scheins (links oben 0, 0). */
export interface Scheinrechteck {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
  /** Wie viel Schein bleibt: 0 dunkel, sonst ein Anteil (Wandfläche über dem Boden). */
  readonly rest: number;
}

/**
 * Schein der Wandfläche je Kachel über dem hellen Boden (erste, zweite, dritte Reihe): nach oben
 * schwächer, so leuchtet eine leere Fläche über einer Wand nicht als heller Streifen.
 */
const WAND_ANTEILE = [0.6, 0.35, 0.15] as const;
/** Hängt die Lampe in der Wand: so weit nach unten wird der erste Boden gesucht. */
const BODEN_SUCHE = 4;
/** Abstand der Eckpunkte vom Kachelrand in Pixeln (Linie nicht genau durch die Ecke). */
const ECKE_INNEN = 1;
/** Ein Punkt in Kartenpixeln. */
type Punkt = readonly [number, number];
/** Die vier Nachbarn einer Kachel. */
const NACHBARN = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** Wand oder außerhalb der Karte? */
function istWand(w: Wandkarte, x: number, y: number): boolean {
  return x < 0 || y < 0 || x >= w.breite || y >= w.hoehe || w.wand(x, y);
}

/**
 * Von wo das Licht in den Raum sieht (Pixel): der Lichtpunkt selbst, steckt er in einer Wand, der
 * erste Boden darunter, sonst eine freie Nachbarkachel. Null: rundum Wand (dann keine Maske).
 * Beispiel: Wandlampe mit Lichtpunkt in Zeile 2 der Nordwand, Boden ab Zeile 3 → Mitte von Zeile 3.
 */
export function lichtursprung(l: Lichtquelle, w: Wandkarte): Punkt | null {
  const kachel = w.kachel;
  const [tx, ty] = [Math.floor(l.x / kachel), Math.floor(l.y / kachel)];
  if (!istWand(w, tx, ty)) return [l.x, l.y];
  for (let d = 1; d <= BODEN_SUCHE; d++) {
    if (!istWand(w, tx, ty + d)) return [l.x, (ty + d + 0.5) * kachel];
  }
  for (const [dx, dy] of NACHBARN) {
    if (!istWand(w, tx + dx, ty + dy)) return [(tx + dx + 0.5) * kachel, (ty + dy + 0.5) * kachel];
  }
  return null;
}

/** Anteil der Strecke bis zur ersten Kachelgrenze in einer Richtung (Infinity ohne Bewegung). */
function ersteGrenze(p: number, d: number, kachel: number): number {
  if (d === 0) return Infinity;
  const rand = (Math.floor(p / kachel) + (d > 0 ? 1 : 0)) * kachel;
  return (rand - p) / d;
}

/**
 * Kreuzt die Strecke von a nach b eine Wandkachel (ohne Anfangs- und Endkachel)? Schritt von
 * Kachel zu Kachel entlang der Strecke (Verfahren von Amanatides und Woo).
 */
function verdeckt(w: Wandkarte, a: Punkt, b: Punkt): boolean {
  const kachel = w.kachel;
  let [x, y] = [Math.floor(a[0] / kachel), Math.floor(a[1] / kachel)];
  const [zx, zy] = [Math.floor(b[0] / kachel), Math.floor(b[1] / kachel)];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  let [tx, ty] = [ersteGrenze(a[0], dx, kachel), ersteGrenze(a[1], dy, kachel)];
  const schrittX = dx === 0 ? Infinity : kachel / Math.abs(dx);
  const schrittY = dy === 0 ? Infinity : kachel / Math.abs(dy);
  const schritte = Math.abs(zx - x) + Math.abs(zy - y);
  for (let i = 0; i < schritte; i++) {
    if (tx < ty) [x, tx] = [x + Math.sign(dx), tx + schrittX];
    else [y, ty] = [y + Math.sign(dy), ty + schrittY];
    if (x === zx && y === zy) return false;
    if (istWand(w, x, y)) return true;
  }
  return false;
}

/** Sieht das Licht von `o` aus die Bodenkachel (x, y), an ihrer Mitte oder einer Ecke? */
function siehtKachel(w: Wandkarte, o: Punkt, x: number, y: number): boolean {
  const kachel = w.kachel;
  const [links, oben] = [x * kachel + ECKE_INNEN, y * kachel + ECKE_INNEN];
  const [rechts, unten] = [(x + 1) * kachel - ECKE_INNEN, (y + 1) * kachel - ECKE_INNEN];
  const punkte: Punkt[] = [
    [(x + 0.5) * kachel, (y + 0.5) * kachel],
    [links, oben],
    [rechts, oben],
    [links, unten],
    [rechts, unten],
  ];
  return punkte.some((p) => !verdeckt(w, o, p));
}

/** Kachelbereich (einschließlich) des Quadrats um eine Lichtquelle. */
interface Bereich {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

/** Die hellen Kacheln im Bereich als „x,y“ → Anteil: sichtbarer Boden (1), Wandfläche darüber. */
function helleKacheln(w: Wandkarte, o: Punkt, b: Bereich): Map<string, number> {
  const hell = new Map<string, number>();
  const boden: [number, number][] = [];
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      if (istWand(w, x, y) || !siehtKachel(w, o, x, y)) continue;
      hell.set(`${x},${y}`, 1);
      boden.push([x, y]);
    }
  }
  for (const [x, y] of boden) {
    for (let d = 1; d <= WAND_ANTEILE.length && istWand(w, x, y - d); d++) {
      const schluessel = `${x},${y - d}`;
      hell.set(schluessel, Math.max(hell.get(schluessel) ?? 0, WAND_ANTEILE[d - 1] ?? 0));
    }
  }
  return hell;
}

/**
 * Die dunklen Kacheln im Bild des Scheins einer Lichtquelle (Halbmesser gerundet wie in
 * lampenschein.ts, linke obere Ecke bei Lichtpunkt minus Halbmesser), auf das Bild beschnitten.
 * Leere Liste: Der Schein bleibt ganz (kein Raum dahinter, oder die Lampe steckt rundum in Wand).
 * Beispiel: Lampe bei (320, 100), Halbmesser 48, Wandspalte bei x = 18 Kacheln → ein Rechteck
 * links ab x = 0 bis zur Wand ist dunkel (siehe scheinmaske.test.ts).
 */
export function dunkleRechtecke(l: Lichtquelle, w: Wandkarte): readonly Scheinrechteck[] {
  const kachel = w.kachel;
  const o = lichtursprung(l, w);
  if (!o) return [];
  const r = Math.round(l.halbmesser);
  const [x0, y0] = [Math.round(l.x) - r, Math.round(l.y) - r];
  const b: Bereich = {
    x0: Math.floor(x0 / kachel),
    y0: Math.floor(y0 / kachel),
    x1: Math.floor((x0 + 2 * r - 1) / kachel),
    y1: Math.floor((y0 + 2 * r - 1) / kachel),
  };
  const hell = helleKacheln(w, o, b);
  const dunkel: Scheinrechteck[] = [];
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      const rest = hell.get(`${x},${y}`) ?? 0;
      if (rest >= 1) continue;
      const links = Math.max(0, x * kachel - x0);
      const oben = Math.max(0, y * kachel - y0);
      const rechts = Math.min(2 * r, (x + 1) * kachel - x0);
      const unten = Math.min(2 * r, (y + 1) * kachel - y0);
      dunkel.push({ x: links, y: oben, breite: rechts - links, hoehe: unten - oben, rest });
    }
  }
  return dunkel;
}
