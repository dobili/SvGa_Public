/**
 * Umriss verschneiter Dächer (Fund D6, 22.12.2026) und die Winterangaben eines Möbels.
 *
 * Warum: Schneehaube und Schneeflächen (winter.ts) färben auch den dunklen Rand eines Dachs weiß. Der
 * Wasserturm in Riverton steht vor Schnee und verlor so seine Form: Vom Dach blieb ein heller Fleck.
 * Wer im Katalog `dach_umriss: true` trägt, behält den Rand seiner Form, durch den Schnee scheinend.
 *
 * Rolle im Gesamtbild: jahreszeitfarben.ts ruft `umrissBewahrt` nach `dachschnee` auf, moebel.ts holt
 * hier die Winterangaben je Möbel. Dieselbe Regel steht in pipeline/abenteuer/schneeflaechen.py
 * (`umriss_bewahrt`); Änderungen gehören in beide.
 */
import { dachfein, feinheit } from "./feinbild";
import type { Moebelangabe } from "./moebel";
import { type Dachangabe, dachende, hls, inTextur, istFlaechenliste, schneeton } from "./winter";

const KANAELE = 4;
/** Nur dunkle Randpixel sind Umriss; helle Kanten (Blech, Licht) tragen weiter Schnee. */
const UMRISS_DUNKEL = 0.35;
/** So weit (Spielpixel) reicht der dunkle Rand über eine helle Lücke (Dachstreifen des Wohnwagens). */
const UMRISS_LUECKE = 6;

/** Anteil der Dachfarbe am Rand, der Rest ist Schnee: Der Rand scheint durch (Autor, 22.12.2026). */
const UMRISS_ANTEIL = 0.5;

type Farbe = readonly [number, number, number];
type Punkt = readonly [number, number];

/**
 * Liegt (x, y) nach dem Katalogfeld `dach` (in Zeilen der Textur) auf dem Dach? Ohne Angabe nein.
 * Beispiel: Schuppen [44, 28, 44], Spalte 0: Zeile 30 → true, Zeile 50 (Wand) → false.
 */
function aufDach(dach: Dachangabe | undefined, breite: number, x: number, y: number): boolean {
  if (dach === undefined) return false;
  if (istFlaechenliste(dach))
    return dach.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1);
  return x >= 0 && x < breite && y < dachende(dach, breite, x);
}

/** Dachfarbe unter dünnem Schnee: `UMRISS_ANTEIL` Farbe, der Rest Schneeton. Schwarz wird grau. */
function durchscheinend(farbe: Farbe): Farbe {
  const schnee = schneeton(...farbe);
  const misch = (k: 0 | 1 | 2): number =>
    Math.round(UMRISS_ANTEIL * farbe[k] + (1 - UMRISS_ANTEIL) * schnee[k]);
  return [misch(0), misch(1), misch(2)];
}

/** Was `umrissBewahrt` außer den Farben braucht: Maße, `dach` in Zeilen der Textur, `fein`. */
export interface Umrissbild {
  readonly breite: number;
  readonly hoehe: number;
  readonly dach?: Dachangabe | undefined;
  readonly fein?: number;
}

/**
 * Der dunkle Rand des Dachs scheint durch den Schnee, an Ort und Stelle.
 * Warum gemischt: Ganz dunkel wirkte der Rand zu hart (Autor, 22.12.2026), ganz weiß verlor das Dach
 * vor Schnee seine Form. Eingaben: `daten` nach dem Schnee, `alt` davor; der Rand ist ein Spielpixel
 * dick, der Bildrand zählt als Rand. Dunkle Randpixel neben dem Dach (Wand) behalten ihre Farbe.
 * Verschneite Lücken im Rand schließt `naechsterRand` (Wohnwagen, heller Dachstreifen bis zum Rand).
 * Beispiel: Wasserturm Riverton, oberste Reihe (58, 58, 80) → Mittelgrau, darunter beginnt der Schnee.
 */
export function umrissBewahrt(
  daten: Uint8ClampedArray,
  alt: Uint8ClampedArray,
  { breite, hoehe, dach, fein = 1 }: Umrissbild,
): void {
  const dicke = inTextur(1, fein);
  const deckend = (x: number, y: number): boolean =>
    x >= 0 && x < breite && y >= 0 && y < hoehe && (alt[(y * breite + x) * KANAELE + 3] ?? 0) > 0;
  const amRand = (x: number, y: number, tief: number): boolean =>
    !deckend(x + tief, y) ||
    !deckend(x - tief, y) ||
    !deckend(x, y + tief) ||
    !deckend(x, y - tief);
  // Dach darunter oder daneben: Die Angabe `dach` beginnt oft erst unter dem Rand (Ferienhütte)
  const amDach = (x: number, y: number): boolean =>
    aufDach(dach, breite, x, y + dicke) ||
    aufDach(dach, breite, x + dicke, y) ||
    aufDach(dach, breite, x - dicke, y);
  const dunkel = new Map<number, Farbe>();
  const luecken: Punkt[] = [];
  for (let y = 0; y < hoehe; y++)
    for (let x = 0; x < breite; x++) {
      if (!deckend(x, y)) continue;
      const i = (y * breite + x) * KANAELE;
      const vorher: Farbe = [alt[i] ?? 0, alt[i + 1] ?? 0, alt[i + 2] ?? 0];
      const verschneit = schneeton(...vorher).every((wert, k) => wert === daten[i + k]);
      if (hls(...vorher)[1] >= UMRISS_DUNKEL) {
        // Eine Lücke ist nur die äußerste Reihe: Im feinen Bild würde der Rand sonst doppelt dick.
        if (verschneit && amRand(x, y, 1)) luecken.push([x, y]);
        continue;
      }
      const rand = amRand(x, y, dicke);
      const dachteil = aufDach(dach, breite, x, y) || (rand && amDach(x, y));
      if (!rand && (!dachteil || verschneit)) continue;
      const farbe = dachteil ? durchscheinend(vorher) : vorher;
      daten.set(farbe, i);
      if (rand) dunkel.set(i, farbe);
    }
  const index = (x: number, y: number): number => (y * breite + x) * KANAELE;
  const istDunkel = (x: number, y: number): boolean =>
    x >= 0 && x < breite && dunkel.has(index(x, y));
  for (const [x, y] of luecken) {
    const rand = naechsterRand(x, y, inTextur(UMRISS_LUECKE, fein), istDunkel);
    const farbe = rand && dunkel.get(index(...rand));
    if (farbe) daten.set(farbe, index(x, y));
  }
}

/**
 * Das nächste dunkle Randpixel, wenn (x, y) zwischen zweien liegt, sonst null.
 * Warum beide Seiten: Nur eine Lücke wird geschlossen, helle Spitzen und Giebel am Ende eines Rands
 * bleiben Schnee. Je Seite höchstens `weite` Pixel (waagrecht plus senkrecht); bei gleichem Abstand
 * zählt das obere, dann das linke. Beispiel: dunkel über und unter (0, 5) → das nähere.
 */
function naechsterRand(
  x: number,
  y: number,
  weite: number,
  istDunkel: (x: number, y: number) => boolean,
): Punkt | null {
  const nah: Punkt[] = [];
  let bester: Punkt | null = null;
  let abstand = Infinity;
  for (let dy = -weite; dy <= weite; dy++)
    for (let dx = Math.abs(dy) - weite; dx <= weite - Math.abs(dy); dx++) {
      if (!istDunkel(x + dx, y + dy)) continue;
      nah.push([dx, dy]);
      if (dx * dx + dy * dy >= abstand) continue;
      abstand = dx * dx + dy * dy;
      bester = [dx, dy];
    }
  if (!bester) return null;
  const [bx, by] = bester;
  return nah.some(([dx, dy]) => dx * bx + dy * by < 0) ? [x + bx, y + by] : null;
}

/** Was das Umfärben außer der Sorte braucht (Texturteil in jahreszeitfarben.ts); fehlt meist ganz. */
export interface Winterangaben {
  readonly dach?: Dachangabe;
  readonly umriss?: boolean;
  readonly hell?: boolean;
  readonly fein?: number;
}

/**
 * Die Winterangaben eines Katalogeintrags, nur gesetzte Felder.
 * Beispiel: `{ dach: 50, dach_umriss: true }` → `{ dach: 50, umriss: true }`; leerer Eintrag → `{}`.
 */
export function winterangaben(angabe: Moebelangabe): Winterangaben {
  const fein = feinheit(angabe);
  return {
    ...(angabe.dach === undefined ? {} : { dach: dachfein(angabe.dach, fein) }),
    ...(angabe.dach_umriss === true ? { umriss: true } : {}),
    ...(angabe.boden_hell === true ? { hell: true } : {}),
    ...(fein === 1 ? {} : { fein }),
  };
}
