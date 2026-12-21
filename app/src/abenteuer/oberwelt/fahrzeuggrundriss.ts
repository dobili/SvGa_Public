/**
 * Grundriss der Fahrzeuge: die Fläche, die ein Wagen auf der Karte einnimmt und durch die niemand
 * gehen oder fahren darf (Befund des Autors 21.12.2026, Foto 6: Juno stand mitten im fahrenden Bus;
 * „von keiner Richtung darf man durch ein Fahrzeug, egal ob es steht oder fährt“).
 *
 * Warum der ganze sichtbare Umriss: Die Bögen von S3 zeigen Autos, Busse und Züge fast von oben
 * (Dach sichtbar); was man vom Fahrzeug sieht, ist seine Fläche am Boden. Bisher sperrte ein Streifen
 * von einer Kachel Breite auf der Routenreihe; das Bild lag aber nach der Spur versetzt und war bei
 * Bussen fast zwei Kacheln hoch, in Kurven sperrte nur die mittlere Kachel. Jetzt misst die Schicht
 * je Bogen und Blickrichtung (acht Spalten der ersten Reihe) die deckenden Pixel und legt sie mit
 * Lage und Dichte des Bildes auf die Karte. In den Schrägen sperren auch die leeren Ecken des
 * Rechtecks (Arcade kennt nur achsparallele Körper); „nie durch“ geht vor.
 * Rolle im Gesamtbild: reine Rechnung für fahrzeugkoerper.ts und verkehrsschicht.ts; Messen braucht
 * Phaser (nur zur Laufzeit). Abhängigkeiten: fahrzeugbogen.ts, sitzumriss.ts, heldkoerper.ts.
 * Beispiel: Bus nach rechts, Umriss 89 × 34 Bildpunkte ab (14, 51) in der Zelle 116, Dichte 1,45,
 * Bildmitte (400, 300) → Rechteck (369,6; 294,8) mit 61,4 × 23,4 Kartenpixeln.
 */
import type Phaser from "phaser";
import {
  SPALTEN,
  dichteVon,
  type Fahrzeugangabe,
  type Fahrzeugbild,
  type Himmel,
} from "./fahrzeugbogen";
import { KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";
import { pixelDesRahmens, umrissAusPixeln } from "./sitzumriss";
import type { Umriss } from "./sitzplatz";
import type { Lage } from "./verkehrsroute";

/** Achsparalleles Rechteck in Kartenpixeln. */
export interface Rechteck {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/** Gemessene Umrisse eines Bogens je Blickrichtung (Bildpunkte in der Zelle). */
export type Umrisse = Readonly<Partial<Record<Himmel, Umriss>>>;

/** Kantenlänge einer Zelle der feinen Sperren (sperrkarte.ts, zelle). */
const ZELLE_PX = 4;
/** So viele Pixel Luft hält der Ausweg zwischen Held und Fahrzeug. */
const LUFT_PX = 1;

/**
 * Misst je Bogen die deckenden Umrisse der acht Blickrichtungen (Rahmen 0 bis 7, erste Reihe der
 * Fahrbilder). Eingaben: Szene mit geladenen Texturen, Bögen nach Teil, Texturschlüssel je Teil.
 * Ausgabe: Teil → Umrisse; Bögen ohne Textur fehlen.
 */
export function misseUmrisse(
  szene: Phaser.Scene,
  boegen: Readonly<Record<string, Fahrzeugbild>>,
  schluessel: (teil: string) => string,
): Map<string, Umrisse> {
  const aus = new Map<string, Umrisse>();
  for (const teil of Object.keys(boegen)) {
    if (!szene.textures.exists(schluessel(teil))) continue;
    const umrisse: Partial<Record<Himmel, Umriss>> = {};
    SPALTEN.forEach((himmel, i) => {
      const rahmen = szene.textures.getFrame(schluessel(teil), i);
      const daten = rahmen ? pixelDesRahmens(rahmen) : null;
      const u = daten ? umrissAusPixeln(daten, rahmen.cutWidth, rahmen.cutHeight) : null;
      if (u) umrisse[himmel] = u;
    });
    aus.set(teil, umrisse);
  }
  return aus;
}

/**
 * Grundriss eines Wagens: sein Umriss der Blickrichtung, mit der Dichte verkleinert und um die
 * Bildmitte gelegt (das Bild steht mit Ursprung 0,5 auf `mitte`, verkehrsschicht.ts).
 */
export function grundriss(u: Umriss, a: Fahrzeugangabe, mitte: { x: number; y: number }): Rechteck {
  const d = dichteVon(a);
  const halb = a.zelle / 2;
  return {
    x: mitte.x + (u.x - halb) / d,
    y: mitte.y + (u.y - halb) / d,
    breite: u.breite / d,
    hoehe: u.hoehe / d,
  };
}

/**
 * Ersatz ohne Bogen (Katalogbild, Platzhalter): die Länge des Fahrzeugs in Fahrtrichtung, eine
 * Kachel quer, mit dem Fuß auf der Routenreihe; schräg ein Quadrat über die Länge.
 */
export function ersatzgrundriss(l: Lage, laenge: number, k: number): Rechteck {
  const mx = (l.x + 0.5) * k;
  const my = (l.y + 0.5) * k;
  const dx = Math.abs(Math.cos(l.winkel));
  const dy = Math.abs(Math.sin(l.winkel));
  const lang = laenge * k;
  const breite = Math.max(k, lang * dx + k * dy);
  const hoehe = Math.max(k, lang * dy + k * dx);
  return { x: mx - breite / 2, y: my - hoehe / 2, breite, hoehe };
}

/**
 * Körper zwischen zwei Wagen eines Zuges, wenn zwischen ihren Grundrissen ein Spalt bleibt (in einer
 * engen Kurve zeigt jeder Wagen das gerade Bild seiner Richtung; an der inneren Ecke klaffte im
 * Dauertest ein Spalt von 15 Pixeln, durch den ein Held schlüpfen konnte). Das Rechteck reicht über
 * den Spalt und ist mindestens so breit und hoch wie der Körper des Helden. Ohne Spalt null.
 */
export function kupplung(a: Rechteck, b: Rechteck): Rechteck | null {
  const strecke = (von1: number, bis1: number, von2: number, bis2: number) => {
    const von = Math.max(von1, von2);
    const bis = Math.min(bis1, bis2);
    return von <= bis ? [von, bis] : [Math.min(bis1, bis2), Math.max(von1, von2)];
  };
  const getrennt =
    a.x + a.breite < b.x || b.x + b.breite < a.x || a.y + a.hoehe < b.y || b.y + b.hoehe < a.y;
  if (!getrennt) return null;
  const [x0 = 0, x1 = 0] = strecke(a.x, a.x + a.breite, b.x, b.x + b.breite);
  const [y0 = 0, y1 = 0] = strecke(a.y, a.y + a.hoehe, b.y, b.y + b.hoehe);
  const mindest = 2 * KOERPER_HALB;
  const breite = Math.max(x1 - x0, mindest);
  const hoehe = Math.max(y1 - y0, mindest);
  return { x: (x0 + x1 - breite) / 2, y: (y0 + y1 - hoehe) / 2, breite, hoehe };
}

/** Überschneiden sich zwei Rechtecke (Berühren zählt nicht)? */
export function ueberschneiden(a: Rechteck, b: Rechteck): boolean {
  return a.x < b.x + b.breite && b.x < a.x + a.breite && a.y < b.y + b.hoehe && b.y < a.y + a.hoehe;
}

/** Fußstreifen einer Figur am Fußpunkt (wie der Körper des Helden, heldkoerper.ts). */
export function fusskoerper(punkt: { x: number; y: number }): Rechteck {
  return {
    x: punkt.x - KOERPER_HALB,
    y: punkt.y + KOERPER_OBEN,
    breite: 2 * KOERPER_HALB,
    hoehe: KOERPER_UNTEN - KOERPER_OBEN,
  };
}

/**
 * Kacheln, deren Mitte im Rechteck liegt, dazu die Kachel der Rechteckmitte (für Statisten, Tiere
 * und `#gehe`, verkehrsbelegung.ts). Beispiel: (16, 16, 40, 20), Kachel 16 → „1,1“, „2,1“.
 */
export function kachelnUnter(r: Rechteck, k: number): string[] {
  const felder = new Set([
    `${Math.floor((r.x + r.breite / 2) / k)},${Math.floor((r.y + r.hoehe / 2) / k)}`,
  ]);
  for (let y = Math.ceil(r.y / k - 0.5); (y + 0.5) * k < r.y + r.hoehe; y++) {
    for (let x = Math.ceil(r.x / k - 0.5); (x + 0.5) * k < r.x + r.breite; x++)
      felder.add(`${x},${y}`);
  }
  return [...felder];
}

/**
 * Kürzester Weg des Helden aus Fahrzeugen, in denen er steckt (er kam durch Einsetzen, Ankunft oder
 * Teleport hinein; Arcade trennt tief steckende Körper nicht). Probiert links, rechts, oben, unten,
 * den kürzesten zuerst, und nimmt den ersten, auf dem der Körper frei steht: alle Zellen begehbar
 * (`frei` in Zellen von 4 Pixeln) und in keinem Fahrzeug. Ausgabe: Verschiebung oder null.
 */
export function ausweg(
  held: Rechteck,
  sperren: readonly Rechteck[],
  frei: (zx: number, zy: number) => boolean,
): { dx: number; dy: number } | null {
  const drin = sperren.filter((s) => ueberschneiden(held, s));
  if (!drin.length) return null;
  const hulle = umschliessend(drin);
  const wege = [
    { dx: hulle.x - (held.x + held.breite) - LUFT_PX, dy: 0 },
    { dx: hulle.x + hulle.breite - held.x + LUFT_PX, dy: 0 },
    { dx: 0, dy: hulle.y - (held.y + held.hoehe) - LUFT_PX },
    { dx: 0, dy: hulle.y + hulle.hoehe - held.y + LUFT_PX },
  ].sort((a, b) => Math.abs(a.dx + a.dy) - Math.abs(b.dx + b.dy));
  for (const w of wege) {
    const neu = { ...held, x: held.x + w.dx, y: held.y + w.dy };
    if (sperren.some((s) => ueberschneiden(neu, s))) continue;
    if (zellenFrei(neu, frei)) return w;
  }
  return null;
}

/** Kleinstes Rechteck um alle. */
function umschliessend(liste: readonly Rechteck[]): Rechteck {
  const x = Math.min(...liste.map((r) => r.x));
  const y = Math.min(...liste.map((r) => r.y));
  const rechts = Math.max(...liste.map((r) => r.x + r.breite));
  const unten = Math.max(...liste.map((r) => r.y + r.hoehe));
  return { x, y, breite: rechts - x, hoehe: unten - y };
}

/** Sind alle Zellen unter dem Rechteck begehbar? */
function zellenFrei(r: Rechteck, frei: (zx: number, zy: number) => boolean): boolean {
  for (let zy = Math.floor(r.y / ZELLE_PX); zy * ZELLE_PX < r.y + r.hoehe; zy++) {
    for (let zx = Math.floor(r.x / ZELLE_PX); zx * ZELLE_PX < r.x + r.breite; zx++) {
      if (!frei(zx, zy)) return false;
    }
  }
  return true;
}
