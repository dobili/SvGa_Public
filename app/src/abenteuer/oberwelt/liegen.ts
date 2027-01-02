/**
 * Liegen im Bett für `#stelle:wer>feld>liegt` (aus fuehrungsschicht.ts gelöst, 7.12.2026,
 * Größengrenze): Liegebild aus dem Bogen (PixelLab-Zustand, sitzrichtung.ts), sonst das Standbild
 * um eine Vierteldrehung gekippt, mit dem Kopf auf der Seite des Betts (Name KopfRechts/KopfWest im
 * Katalog), über dem Bett gezeichnet und zugedeckt (vordergrund.ts).
 * Abhängigkeiten: phaser, figurensitz.ts, liegelage.ts, sitzrichtung.ts, vordergrund.ts.
 */
import type Phaser from "phaser";
import { rahmenzahl } from "./figurensitz";
import type { Feld } from "./gefuehrterweg";
import { rueckeAnsKopfende } from "./liegelage";
import type { Moebel } from "./moebel";
import {
  kippwinkel,
  kopfseiteDesBetts,
  liegebild,
  LIEGT,
  STANDBILD_VORN,
  type Kopfseite,
} from "./sitzrichtung";
import { deckeZu } from "./vordergrund";

/** Liegend über dem Bett gezeichnet: so viele Kacheln tiefer als die eigene Fußkachel. */
const LIEGETIEFE_KACHELN = 2;
/** Ein Bett ohne Angabe im Namen (Kopfende oben): Kopf rechts, die Ansicht West der Probe. */
const KOPF_VORGABE: Kopfseite = "rechts";
/** Ursprung des Liegebilds: die Mitte des Rahmens auf der Mitte der Kachel. */
export const MITTE = 0.5;

/** Was das Liegen von der Szene braucht. */
interface Liegezugang {
  readonly kachel: number;
  readonly moebel: readonly Moebel[];
}

/** Das Bett unter diesem Feld (Mitte der Kachel im Bild des Möbels), oder undefined. */
function bettAuf(z: Liegezugang, feld: Feld): Moebel | undefined {
  const mx = (feld.x + MITTE) * z.kachel;
  const my = (feld.y + MITTE) * z.kachel;
  return z.moebel.find(
    (m) =>
      /Bett/.test(m.name) &&
      mx >= m.x &&
      my >= m.y &&
      mx < m.x + m.angabe.breite &&
      my < m.y + m.angabe.hoehe,
  );
}

/** Kopfseite des Betts unter diesem Feld, sonst die Vorgabe. */
function kopfseiteAuf(z: Liegezugang, feld: Feld): Kopfseite {
  const bett = bettAuf(z, feld);
  return (
    (bett && kopfseiteDesBetts(bett.name, bett.form?.spiegeln, bett.angabe.ende)) ?? KOPF_VORGABE
  );
}

/**
 * Liegend zeichnen: Liegebild aus dem Bogen, sonst das Standbild gekippt, mit dem Kopf zur
 * Kopfseite des Betts (kippwinkel); beides um die Mitte der Kachel.
 */
export function legeHin(z: Liegezugang, figur: Phaser.Physics.Arcade.Sprite, feld: Feld): void {
  const kopf = kopfseiteAuf(z, feld);
  const rahmen = liegebild(rahmenzahl(figur), kopf);
  // Ohne Liegebild das Standbild von vorn: Mit dem Blick davor lag Ambrose mit dem Hinterkopf oben.
  if (rahmen === null) figur.setFrame(STANDBILD_VORN).setRotation(kippwinkel(kopf));
  else figur.setFrame(rahmen);
  figur.setOrigin(MITTE, MITTE);
  const [x, y] = [figur.x, figur.y];
  // Kopf aufs Kissen (liegelage.ts): Die Figur ist kürzer als das Bett.
  rueckeAnsKopfende(figur, x, y, kopf);
  figur.setData(LIEGT, true);
  // Das Bett liegt mit seiner Unterkante tiefer; liegend wäre die Figur sonst darunter verborgen.
  figur.setDepth(figur.y + LIEGETIEFE_KACHELN * z.kachel);
  deckeZu(figur, x, y, KOPF_VORGABE);
}
