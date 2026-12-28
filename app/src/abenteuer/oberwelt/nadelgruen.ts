/**
 * Gelbgrüne Nadeln vor der Winterfärbung ins Grüne rücken.
 *
 * Zweck: Die Kiefer in Riverton hat gelbgrüne Nadeln. Die Winterfärbung (winter.ts) hielt sie für Rinde
 * und zog sie zum Grau; der Baum wirkte ausgebleicht, statt einer Schneekappe blieben weiße Splitter
 * (Verifizierer, 28.12.2026). Nur für Nadelbäume, denn bei anderen Möbeln ist Gelbbraun wirklich Holz.
 * Dieselbe Regel steht in pipeline/abenteuer/wintersorte.py (nadelgruen), Änderungen gehören in beide.
 */
import { hls } from "./winter";

const KANAELE = 4;
/** Farbtöne der gelbgrünen Nadeln; der Stamm liegt darunter, ab dem oberen Wert gilt es schon als Grün. */
const NADEL_AB = 0.115;
const NADEL_BIS = 0.17;
const SAETTIGUNG_AB = 0.15;
/** Anteil von Rot am Farbumfang danach: Farbton 0,175, Helligkeit und Sättigung bleiben. */
const ROT_ANTEIL = 0.95;

/** Rückt die gelbgrünen Pixel eines Bildes (RGBA) ins Grüne. Beispiel: (170, 150, 60) → (165, 170, 60). */
export function nadelgruen(daten: Uint8ClampedArray): void {
  for (let i = 0; i < daten.length; i += KANAELE) {
    const [r, g, b, a] = [daten[i] ?? 0, daten[i + 1] ?? 0, daten[i + 2] ?? 0, daten[i + 3] ?? 0];
    const [h, , s] = hls(r, g, b);
    if (a === 0 || h <= NADEL_AB || h > NADEL_BIS || s <= SAETTIGUNG_AB) continue;
    const hell = Math.max(r, g);
    daten[i] = Math.round(b + (hell - b) * ROT_ANTEIL);
    daten[i + 1] = hell;
  }
}
