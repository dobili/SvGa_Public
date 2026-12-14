/**
 * Rand über dem Kopf der Figurenbögen (Befund des Autors 14.12.2026, Fotos 01a und 01b: Haar der
 * Frau im gelben Shirt und Mütze des Statisten mit blauer Mütze oben gerade abgeschnitten).
 *
 * Warum: Der Bogenbau (figurenbogen.mjs) stellt jede Figur mit den Füßen auf die Fußzeile 30. Steht
 * eine Figur bei PixelLab mit den Füßen auf Zeile 31 und reicht oben bis Zeile 0 (statist-24,
 * statist.fahrer, Victor, Zoe …), schob das die oberste Zeile aus dem Rahmen. Ebenso schnitt der
 * Zuschnitt der 48er-Gehbilder auf die mittleren 32 Zeilen alles ab, was beim Wippen darüber lag,
 * und Zustände (Sitzen), die auf ihrer Leinwand bis Zeile 0 reichen, verloren sie im Rahmen.
 * Abhilfe: Liegt nach dem Bau in der obersten Zeile eines Rahmens ein deckendes Pixel, baut
 * figurenbogen.mjs die Figur mit einer Zeile mehr Rand über dem Kopf (höhere Rahmen, Index
 * figuren32/rahmenhoehen.json wie beim Schiffskoch), bis oben eine Zeile frei bleibt. Die Füße bleiben
 * auf der Zeile Höhe − 2; alle anderen Figuren bleiben bei 32 und unverändert.
 * Rolle im Gesamtbild: Hilfe für figurenbogen.mjs und figurdiagonalen.mjs (Zuschnitt mit Rand) und
 * für den Dauertest (figurrand.test.ts).
 * Abhängigkeiten: rahmenwerk.mjs.
 */
import { KANAELE, RAHMEN, zeilenVon } from "./rahmenwerk.mjs";

/** Mehr Rand gibt es nicht; eine Figur, die dann noch oben anstößt, ist ein Fall für den Export. */
export const HOECHSTER_RAND = 16;

/**
 * Die Maße der Leinwand mit `oben` zusätzlichen Zeilen über dem Kopf. Beispiel: { 32, 32 } mit 2 →
 * { breite: 32, hoehe: 34, oben: 2 }; mit 0 bleibt die Leinwand, wie sie war.
 */
export function mitRand(masse, oben) {
  return { ...masse, hoehe: masse.hoehe + oben, oben };
}

/** Die oberste Zeile mit einem deckenden Pixel, oder die Rahmenhöhe bei einem leeren Rahmen. */
export function obersteZeile(rahmen) {
  const zeilen = zeilenVon(rahmen);
  for (let y = 0; y < zeilen; y++) {
    for (let x = 0; x < RAHMEN; x++) {
      if (rahmen[(y * RAHMEN + x) * KANAELE + KANAELE - 1] > 0) return y;
    }
  }
  return zeilen;
}

/**
 * Hat ein Rahmen des Bogens (rohe RGBA-Pixel, `breite` Pixel breit, `reihen` Reihen zu je
 * `hoehe` Zeilen) in seiner obersten Zeile ein deckendes Pixel? Dann wäre die Figur dort
 * abgeschnitten oder stieße genau an. Beispiel: statist-24 mit 32er-Rahmen → true, mit 34er → false.
 */
export function obereZeileBelegt(bogen, breite, hoehe, reihen) {
  for (let reihe = 0; reihe < reihen; reihe++) {
    const anfang = reihe * hoehe * breite;
    for (let x = 0; x < breite; x++) {
      if (bogen[(anfang + x) * KANAELE + KANAELE - 1] > 0) return true;
    }
  }
  return false;
}
