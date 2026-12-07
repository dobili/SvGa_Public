/**
 * Wer hört mit? Fragt die Szene der Oberwelt, ob außer dem Helden jemand da ist, der Ambrose hören
 * würde (Regel in regeln/begleiter.ts, andereHoeren): ein Begleiter (Sprite „gefolge:<name>“) oder
 * eine sichtbare Figur der Karte in Hörweite. Dann flüstert der Geist („nur du hörst ihn“).
 *
 * Warum (Spieltest Akt 1 aus Kindersicht, 7.12.2026, Bündel 7): Ambrose sprach laut, sobald er als
 * Erster sprach, obwohl Mama, Juno oder der Coach dabeistanden.
 * Nicht mit: der Held, Geister der Karte (Ambrose auf dem Dachboden), der Geist neben dem Helden
 * („begleiter:“, kein Arcade-Sprite), unsichtbar Wartende (Auftritte), Statisten und Tiere (ohne
 * Namen; sie sind Hintergrund und gehen vorbei).
 * Rolle im Gesamtbild: Oberwelt.tsx reicht `andereHoerenIn` an dialog/Dialog.tsx.
 * Abhängigkeiten: Phaser, kern.ts, heldkoerper.ts, regeln/begleiter.ts.
 */
import Phaser from "phaser";
import { andereHoeren, type Kachelfeld } from "../regeln/begleiter";
import { fusskachel } from "./heldkoerper";
import { szeneAus, type Oberweltkern } from "./kern";

/** Vorsilbe der Begleiter-Sprites (gefolgeschicht.ts). */
const GEFOLGE = "gefolge:";

/**
 * Hört in der Oberwelt außer dem Helden jemand zu? Eingabe: Kern der Oberwelt. Ausgabe: wie
 * andereHoeren; ohne Szene oder Welt (Laden) false.
 * Beispiel: Wohnzimmer, Mama zwei Felder neben dem Helden → true.
 */
export function andereHoerenIn(k: Oberweltkern): boolean {
  const szene = szeneAus(k.spiel);
  const z = szene?.fuehrungszugang();
  const welt = k.weltRef.current;
  if (!z || !welt) return false;
  const figuren: Kachelfeld[] = [];
  let begleitung = false;
  for (const kind of z.szene.children.list) {
    if (!(kind instanceof Phaser.GameObjects.Sprite) || kind === z.held) continue;
    if (!kind.name || !kind.visible || kind.alpha <= 0) continue;
    if (kind.name.startsWith(GEFOLGE)) begleitung = true;
    else if (kind instanceof Phaser.Physics.Arcade.Sprite && !welt.geister.has(kind.name))
      figuren.push(fusskachel(kind, z.kachel));
  }
  return andereHoeren(fusskachel(z.held, z.kachel), figuren, begleitung);
}
