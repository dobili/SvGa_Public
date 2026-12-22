/**
 * Umriss verschneiter Dächer (Fund D6, 22.12.2026) und die Winterangaben eines Möbels.
 *
 * Warum: Schneehaube und Schneeflächen (winter.ts) färben auch den dunklen Rand eines Dachs weiß. Der
 * Wasserturm in Riverton steht vor Schnee und verlor so seine Form: Vom Dach blieb ein heller Fleck.
 * Wer im Katalog `dach_umriss: true` trägt, behält die dunklen Pixel am Rand seiner Form.
 *
 * Rolle im Gesamtbild: jahreszeitfarben.ts ruft `umrissBewahrt` nach `dachschnee` auf, moebel.ts holt
 * hier die Winterangaben je Möbel. Dieselbe Regel steht in pipeline/abenteuer/schneeflaechen.py
 * (`umriss_bewahrt`); Änderungen gehören in beide.
 */
import { dachfein, feinheit } from "./feinbild";
import type { Moebelangabe } from "./moebel";
import { type Dachangabe, hls, inTextur, schneeton } from "./winter";

const KANAELE = 4;
/** Nur dunkle Randpixel sind Umriss; helle Kanten (Blech, Licht) tragen weiter Schnee. */
const UMRISS_DUNKEL = 0.35;
/** So weit (Spielpixel) reicht der dunkle Rand über eine helle Lücke (Dachstreifen des Wohnwagens). */
const UMRISS_LUECKE = 6;

type Punkt = readonly [number, number];

/**
 * Setzt die dunklen Pixel am Rand der Form auf ihre Farbe vor dem Schnee zurück, an Ort und Stelle.
 * Eingaben: `daten` nach dem Schnee, `alt` davor, Maße, `fein` (Umriss ein Spielpixel dick).
 * Beispiel: Wasserturm Riverton, oberste Reihe (58, 58, 80) → bleibt, der Schnee beginnt darunter.
 * Der Bildrand zählt als Rand der Form. Verschneite Lücken im Rand schließt `naechsterRand` (Wohnwagen,
 * dessen heller Dachstreifen bis an den Rand reicht).
 */
export function umrissBewahrt(
  daten: Uint8ClampedArray,
  alt: Uint8ClampedArray,
  breite: number,
  hoehe: number,
  fein = 1,
): void {
  const dicke = inTextur(1, fein);
  const deckend = (x: number, y: number): boolean =>
    x >= 0 && x < breite && y >= 0 && y < hoehe && (alt[(y * breite + x) * KANAELE + 3] ?? 0) > 0;
  const amRand = (x: number, y: number, tief: number): boolean =>
    !deckend(x + tief, y) ||
    !deckend(x - tief, y) ||
    !deckend(x, y + tief) ||
    !deckend(x, y - tief);
  const farbe = (von: Uint8ClampedArray, i: number): readonly [number, number, number] => [
    von[i] ?? 0,
    von[i + 1] ?? 0,
    von[i + 2] ?? 0,
  ];
  const dunkel = new Set<number>();
  const luecken: Punkt[] = [];
  for (let y = 0; y < hoehe; y++)
    for (let x = 0; x < breite; x++) {
      if (!deckend(x, y) || !amRand(x, y, dicke)) continue;
      const i = (y * breite + x) * KANAELE;
      const vorher = farbe(alt, i);
      if (hls(...vorher)[1] < UMRISS_DUNKEL) {
        daten.set(vorher, i);
        dunkel.add(i);
        continue;
      }
      // Eine Lücke ist immer nur die äußerste Reihe: Im feinen Bild würde der Rand sonst doppelt dick.
      const verschneit = schneeton(...vorher).every((wert, k) => wert === daten[i + k]);
      if (verschneit && amRand(x, y, 1)) luecken.push([x, y]);
    }
  const istDunkel = (x: number, y: number): boolean =>
    x >= 0 && x < breite && dunkel.has((y * breite + x) * KANAELE);
  for (const [x, y] of luecken) {
    const rand = naechsterRand(x, y, inTextur(UMRISS_LUECKE, fein), istDunkel);
    if (rand)
      daten.set(farbe(alt, (rand[1] * breite + rand[0]) * KANAELE), (y * breite + x) * KANAELE);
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
