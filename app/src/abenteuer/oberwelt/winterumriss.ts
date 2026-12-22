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
import { type Dachangabe, hls, inTextur } from "./winter";

const KANAELE = 4;
/** Nur dunkle Randpixel sind Umriss; helle Kanten (Blech, Licht) tragen weiter Schnee. */
const UMRISS_DUNKEL = 0.35;

/**
 * Setzt die dunklen Pixel am Rand der Form auf ihre Farbe vor dem Schnee zurück, an Ort und Stelle.
 * Eingaben: `daten` nach dem Schnee, `alt` davor, Maße, `fein` (Umriss ein Spielpixel dick).
 * Beispiel: Wasserturm Riverton, oberste Reihe (58, 58, 80) → bleibt, der Schnee beginnt darunter.
 * Der Bildrand zählt als Rand der Form.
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
  for (let y = 0; y < hoehe; y++)
    for (let x = 0; x < breite; x++) {
      const innen =
        deckend(x + dicke, y) &&
        deckend(x - dicke, y) &&
        deckend(x, y + dicke) &&
        deckend(x, y - dicke);
      if (innen || !deckend(x, y)) continue;
      const i = (y * breite + x) * KANAELE;
      const [r, g, b] = [alt[i] ?? 0, alt[i + 1] ?? 0, alt[i + 2] ?? 0];
      if (hls(r, g, b)[1] < UMRISS_DUNKEL) [daten[i], daten[i + 1], daten[i + 2]] = [r, g, b];
    }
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
