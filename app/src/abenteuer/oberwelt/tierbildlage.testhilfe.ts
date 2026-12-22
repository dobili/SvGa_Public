/**
 * Tierbilder in echter Größe entlang ihres Laufwegs (Verifizierer und Haupt-Chat, 22.12.2026).
 *
 * Warum: Die Prüfung weidetiere.karten.test.ts sieht nur Felder. Als die Kühe realistisch groß
 * wurden, standen sie in Crossroads übereinander und eine halb auf der Fahrbahn, und alle
 * Prüfungen waren grün. Hier zählt das gezeichnete Bild: Länge und Höhe aus tierarten.json mal
 * Maßstab, Füße an der Unterkante des Felds (tiere.ts, tierAnsicht), dazu die Streuung der Schar.
 * Gemeldet wird, was der Fußstreifen des Bildes seitlich berührt (Zaun, Wand, Möbel, Wasser,
 * Fahrbahn, bei Schwimmern das Ufer), und zwei Tiere, deren Bilder sich zu weit decken können.
 * Nach oben darf ein Bild ragen: Wer vor einem Zaun steht, verdeckt ihn, wie es sein soll.
 * Dazu Schwimmer jeder Größe (Enten im Park, 22.12.2026): Eine Schar mit einem Weg startet versetzt,
 * schwimmt aber zum selben Feld und liegt dort aufeinander (schwimmziele).
 * Rolle im Gesamtbild: nur für tierbild.karten.test.ts. Abhängigkeiten: scharwahl.ts, tiere.ts.
 */
import type { Belebung, Feld } from "./belebung";
import { betreteneFelder, scharplaetze, type Freiabfrage } from "./scharwahl";
import { scharGroesse, scharstreuung, tierartVon, TIERBILDER } from "./tiere";
import roh from "./tierarten.json";

const KACHEL = 16;
/** Ab dieser Bildlänge (Pixel) ragt ein Tier spürbar über sein Feld hinaus; kleinere prüft die Liste nicht. */
export const GROSS_AB = 20;
/** Höhe des Fußstreifens: Nur er steht am Boden, der Rest des Bildes ragt nach oben. */
const FUSSSTREIFEN = 6;
/** So weit darf der Fußstreifen seitlich in ein fremdes Feld reichen (Beine stehen weiter innen). */
const SPIELRAUM = 4;
/** Von vorn ist ein Vierbeiner schmaler als von der Seite (Kuh 19 zu 32 Pixel, Pferd ähnlich). */
const ANTEIL_VORN = 0.65;
/** Ein Schwimmer ist etwa halb so breit wie lang (Alligator 58 × 30, Delfin 56 × 32). */
const SCHWIMMER_QUER = 0.5;
/** Zwei Tiere stehen übereinander, wenn sie mehr als diesen Teil des kleineren Bildes teilen. */
const DECKUNG_HOECHSTENS = 0.25;

const MASSE = roh.arten as Record<string, { gemessen?: number; gemessen_laenge?: number }>;

/** Ein Rechteck in Kartenpixeln. */
interface Bild {
  readonly x: number;
  readonly y: number;
  readonly b: number;
  readonly h: number;
}

/** Ein einzelnes Tier (jedes einer Schar für sich) mit allen Bildern entlang seines Wegs. */
export interface Tierweg {
  readonly name: string;
  readonly nr: number;
  readonly schwimmt: boolean;
  readonly bilder: readonly Bild[];
}

/** Die Abfragen der Karte: frei für Tiere am Boden, Fahrbahn, Wasser. */
export interface Untergrund {
  readonly frei: Freiabfrage;
  readonly fahrbahn: Freiabfrage;
  readonly wasser: Freiabfrage;
}

/**
 * Bild eines Schwimmers: Die Mitte seiner Wasserfläche liegt auf der Feldmitte (tiere.ts,
 * schwimmUrsprungY). Senkrecht sieht man ihn von oben, dann ist er so hoch, wie er lang ist.
 */
function schwimmbildAuf(f: Feld, laenge: number, senkrecht: boolean): Bild {
  const quer = laenge * SCHWIMMER_QUER;
  const [b, h] = senkrecht ? [quer, laenge] : [laenge, quer];
  return { x: (f.x + 0.5) * KACHEL - b / 2, y: (f.y + 0.5) * KACHEL - h / 2, b, h };
}

function bildAuf(f: Feld, laenge: number, hoehe: number, s: { dx: number; dy: number }): Bild {
  const mitte = (f.x + 0.5) * KACHEL + s.dx;
  return { x: mitte - laenge / 2, y: (f.y + 1) * KACHEL + s.dy - hoehe, b: laenge, h: hoehe };
}

/**
 * Die großen Tiere eines Belebungsobjekts mit ihren Bildern (Plätze wie in der App, scharwahl.ts).
 * Beispiel: „kuehe“ auf der Landstraße → vier Kühe zu je einem Bild (sie liegen).
 * Sonderfälle: kleine Tiere und Arten ohne Messung → leer; Flieger prüft die Liste nicht.
 */
export function tierwege(v: Belebung, frei: Freiabfrage): Tierweg[] {
  const art = tierartVon(v.name, v.bild);
  const bild = art ? TIERBILDER[art] : undefined;
  const mass = art ? MASSE[art] : undefined;
  if (!bild || !mass?.gemessen || !mass.gemessen_laenge || v.verhalten === "fliegen") return [];
  const laenge = mass.gemessen_laenge * bild.massstab;
  if (laenge < GROSS_AB) return [];
  const schwimmt = v.verhalten === "schwimmen";
  const weite = Math.ceil((bild.breite * bild.massstab) / KACHEL);
  return scharplaetze(v, scharGroesse(v.name), weite, frei).map((platz, i) => {
    const felder = betreteneFelder(platz);
    const quer = felder.some((f) => f.y === platz.bis.y && f.x !== platz.bis.x);
    const breite = felder.some((f) => f.x !== platz.feld.x) ? laenge : laenge * ANTEIL_VORN;
    const hoehe = (mass.gemessen ?? 0) * bild.massstab;
    const streuung = scharstreuung(v.name, i, schwimmt);
    return {
      name: v.name,
      nr: i + 1,
      schwimmt,
      bilder: felder.map((f) =>
        schwimmt ? schwimmbildAuf(f, laenge, !quer) : bildAuf(f, breite, hoehe, streuung),
      ),
    };
  });
}

/**
 * Schwimmer einer Schar, die alle zum selben Feld schwimmen (tiere.ts, scharplatz: gleiches `bis`).
 * Ausgabe: „enten: ziel“ oder null. Beispiel: fünf Enten im Parkteich, Ziel (27, 27) → „enten: ziel“;
 * fünf Objekte „ente1“ bis „ente5“ mit eigenen Bahnen → null.
 * Sonderfall: Eine kleine Art ohne Messung zählt mit, denn es geht nur um das Feld.
 */
export function schwimmziele(v: Belebung): string | null {
  if (v.verhalten !== "schwimmen") return null;
  const ziele = scharplaetze(v, scharGroesse(v.name), 1).map((p) => `${p.bis.x},${p.bis.y}`);
  return new Set(ziele).size < ziele.length ? `${v.name}: ziel` : null;
}

/** Berührt der Fußstreifen des Bildes ein Feld, für das `trifft` gilt? */
function amFuss(b: Bild, trifft: Freiabfrage): boolean {
  const unten = b.y + b.h - 1;
  for (const y of [unten - FUSSSTREIFEN, unten]) {
    for (let x = b.x + SPIELRAUM; x <= b.x + b.b - SPIELRAUM; x++) {
      if (trifft(Math.floor(x / KACHEL), Math.floor((y - SPIELRAUM) / KACHEL))) return true;
    }
  }
  return false;
}

/**
 * Liegt der Kopf auf einem Zaun, einer Wand oder einem Möbel hinter dem Tier (Verifizierer,
 * 22.12.2026: Pferd mit dem Kopf auf dem Weidezaun)? Geprüft wird die obere Kante des Bildes.
 */
function kopfDrauf(b: Bild, frei: Freiabfrage): boolean {
  const y = Math.floor((b.y + SPIELRAUM) / KACHEL);
  for (let x = b.x + SPIELRAUM; x <= b.x + b.b - SPIELRAUM; x++) {
    if (!frei(Math.floor(x / KACHEL), y)) return true;
  }
  return false;
}

/**
 * Schwimmer jeder Größe an einer Uferecke: Land seitlich und darüber oder darunter. Warum: Der
 * Zeichner rundet solche Ecken ab, das Wasserfeld ist dort halb Wiese (Enten im Park und in Cedar
 * Creek auf dem Ufer, Fotos vom 22.12.2026). Ausgabe: „ente3: uferecke“ oder null.
 */
export function uferecken(v: Belebung, wasser: Freiabfrage): string | null {
  if (v.verhalten !== "schwimmen") return null;
  const ecke = ({ x, y }: Feld) =>
    (!wasser(x - 1, y) || !wasser(x + 1, y)) && (!wasser(x, y - 1) || !wasser(x, y + 1));
  const felder = scharplaetze(v, scharGroesse(v.name), 1).flatMap(betreteneFelder);
  return felder.some(ecke) ? `${v.name}: uferecke` : null;
}

/** Ragt das Bild eines Schwimmers irgendwo über das Wasser hinaus (Rand der Wellen ausgenommen)? */
function ueberUfer(b: Bild, wasser: Freiabfrage): boolean {
  for (let y = b.y + SPIELRAUM; y <= b.y + b.h - SPIELRAUM; y += SPIELRAUM) {
    for (let x = b.x + SPIELRAUM; x <= b.x + b.b - SPIELRAUM; x += SPIELRAUM) {
      if (!wasser(Math.floor(x / KACHEL), Math.floor(y / KACHEL))) return true;
    }
  }
  return false;
}

/** Wie viel vom kleineren Bild das andere deckt (0 bis 1). */
export function deckung(a: Bild, b: Bild): number {
  const breite = Math.min(a.x + a.b, b.x + b.b) - Math.max(a.x, b.x);
  const hoehe = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (breite <= 0 || hoehe <= 0) return 0;
  return (breite * hoehe) / Math.min(a.b * a.h, b.b * b.h);
}

/**
 * Die Befunde einer Karte, je Objekt und Art der Berührung einmal: „rinder: tiere“.
 * Beispiel: Schar von drei Kühen, deren Wege sich kreuzen → „rinder: tiere“.
 */
export function tierbildbefunde(wege: readonly Tierweg[], u: Untergrund): string[] {
  const befunde = new Set<string>();
  for (const w of wege) {
    const melde = (art: string, trifft: Freiabfrage) => {
      if (w.bilder.some((b) => amFuss(b, trifft))) befunde.add(`${w.name}: ${art}`);
    };
    if (w.schwimmt) {
      if (w.bilder.some((b) => ueberUfer(b, u.wasser))) befunde.add(`${w.name}: ufer`);
    } else {
      melde("wand", (x, y) => !u.frei(x, y));
      melde("fahrbahn", u.fahrbahn);
      if (w.bilder.some((b) => kopfDrauf(b, (x, y) => u.frei(x, y) || u.wasser(x, y))))
        befunde.add(`${w.name}: kopf`);
    }
  }
  for (const [i, a] of wege.entries()) {
    for (const b of wege.slice(i + 1)) {
      const deckt = a.bilder.some((p) => b.bilder.some((q) => deckung(p, q) > DECKUNG_HOECHSTENS));
      if (deckt) befunde.add(`${[...new Set([a.name, b.name])].join("+")}: tiere`);
    }
  }
  return [...befunde].sort();
}
