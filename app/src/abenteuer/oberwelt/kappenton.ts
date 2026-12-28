/**
 * Farbe der Schneekappe auf Büschen und Bäumen.
 *
 * Zweck: Die Kappe trug die Farbe des Schneebodens und verschwamm mit ihm; von Büschen blieb oben nur
 * ein gestrichelter Rand (Kartenblick, 28.12.2026). Jetzt ist sie reinweiß, ihre beiden untersten Reihen
 * liegen bläulich im Schatten. Dieselbe Regel steht in pipeline/abenteuer/winter.py (kappenton),
 * Änderungen gehören in beide.
 */
import type { Farbe } from "./winter";

const WEISS: Farbe = [250, 252, 255];
const HALBSCHATTEN: Farbe = [214, 226, 241];
const SCHATTEN: Farbe = [170, 188, 214];

/** Farbe des Texturpixels `y` (ab 0, von oben) einer Kappe aus `kappe` Pixeln, vorher `rgb`. */
export type Kappenfarbe = (y: number, kappe: number, rgb: Farbe) => Farbe;

/**
 * Kappe einer Pflanze: Farbe des Texturpixels `y` (ab 0, von oben) einer Kappe aus `kappe` Pixeln; oben immer weiß.
 * `reihe`: Dicke einer Spielpixelreihe in der Textur (bei feinen Bildern mehr als 1), damit der
 * Schatten überall gleich dick wirkt.
 * Beispiel: Kappe 4 → weiß, weiß, Halbschatten, Schatten; Kappe 2 → weiß, Schatten.
 */
export function kappenton(reihe: number): Kappenfarbe {
  return (y, kappe) => {
    const rest = kappe - y;
    if (y < reihe || rest > 2 * reihe) return WEISS;
    return rest > reihe ? HALBSCHATTEN : SCHATTEN;
  };
}
