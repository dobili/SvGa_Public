/**
 * Figuren auf dem Rad zeichnen (Aufgabe des Autors, 9.12.2026: echte Fahrradbilder für Held,
 * Heldin und Juno).
 *
 * Eine Figur auf dem Rad wechselt die Textur: vom Gehbogen (`heldfigur`, `figur:juno`) auf ihren
 * Radbogen (`heldfigur:rad`, Rahmen 48 × 48, radbogen.ts). Danach richtet der Aufrufer Ursprung
 * und Körper neu aus (`richteAus`, für den Helden stelleAufKachel, für Begleiter der Ursprung auf
 * der Fußzeile): Die Reifen stehen im Radbogen auf Zeile Höhe − 2 wie die Füße im Gehbogen, und
 * der Maßstab richtet sich nach der Rahmenbreite (ab 32 der PixelLab-Maßstab) und dem Höhenfaktor
 * der Figur (uebernimmHoehenfaktor). So bleibt die Fußlinie beim Wechsel, wo sie war.
 * - Fahren: Tretbilder in acht Richtungen, endlos; ihr Zeitmaß folgt dem Tempo (radfahrt.ts).
 * - Stehen: Standbild auf dem Rad in der letzten Fahrrichtung (am Sprite gemerkt, RADRICHTUNG);
 *   dreht sich die Figur im Stehen (Blick aus dem Dialog), dreht das Rad mit.
 * - Auf- und Absteigen: Aufsteigebilder vorwärts oder rückwärts, einmal.
 * Rolle im Gesamtbild: Hilfe für heldbild.ts (Held) und gefolgeschicht.ts (Begleiter).
 * Abhängigkeiten: Phaser, radbogen.ts, figurbilder.ts (Höhenfaktor), achtrichtung.ts.
 */
import type Phaser from "phaser";
import { blickZu, type Achtrichtung, type Hauptrichtung } from "./achtrichtung";
import { fussUrsprungY, standbild, uebernimmHoehenfaktor } from "./figurbilder";
import { radbildzeit } from "./radfahrt";
import {
  RAD_RAHMEN,
  RADRICHTUNGEN,
  radaufbeginn,
  radfahrbeginn,
  radstandrahmen,
  type Radbild,
  type Radbilder,
  type Radindex,
} from "./radbogen";

/** Tretbilder je Sekunde beim langsamen Fahren; Aufsteigebilder je Sekunde. */
export const RAD_BILDRATE = 10;
export const AUF_BILDRATE = 12;
const MS_JE_SEKUNDE = 1000;
/** Datenfelder am Sprite: letzte Fahrrichtung; Bogen, für den die Figur ausgerichtet ist. */
const RADRICHTUNG = "radrichtung";
const AUSGERICHTET = "radausgerichtet";
const RADENDUNG = ":rad";

/** Texturschlüssel des Radbogens zu einem Gehbogen. Beispiel: „figur:juno“ → „figur:juno:rad“. */
export function radschluessel(fuss: string): string {
  return `${fuss}${RADENDUNG}`;
}

/** Name der Fahranimation. Beispiel: („heldfigur“, „rechts“) → „heldfigur:rad:fahr:rechts“. */
export function fahrname(fuss: string, richtung: Achtrichtung): string {
  return `${radschluessel(fuss)}:fahr:${richtung}`;
}

/** Name der Aufsteigeanimation. */
export function aufname(fuss: string, richtung: Achtrichtung): string {
  return `${radschluessel(fuss)}:auf:${richtung}`;
}

/** Dauer des Auf- oder Absteigens in Millisekunden. Beispiel: 9 Bilder → 750 ms. */
export function aufsteigedauer(index: Radindex): number {
  return (index.aufsteigen / AUF_BILDRATE) * MS_JE_SEKUNDE;
}

/** Lädt den Radbogen einer Figur (nach ihrem Gehbogen, dessen Höhenfaktor er übernimmt). */
export function ladeRadbogen(szene: Phaser.Scene, fuss: string, rad: Radbild): void {
  uebernimmHoehenfaktor(fuss, radschluessel(fuss));
  szene.load.spritesheet(radschluessel(fuss), rad.adresse, {
    frameWidth: RAD_RAHMEN,
    frameHeight: RAD_RAHMEN,
  });
}

/**
 * Lädt die Radbögen einer Karte: den des Helden unter `held` (null: Platzhalterbild, kein Rad) und
 * die der Begleiter unter „figur:<name>“. Nach den Gehbögen aufrufen (Höhenfaktor).
 */
export function ladeRadboegen(
  szene: Phaser.Scene,
  held: string | null,
  rad: Radbilder | undefined,
): void {
  if (!rad) return;
  if (held && rad.held) ladeRadbogen(szene, held, rad.held);
  for (const [name, bild] of Object.entries(rad.begleiter))
    ladeRadbogen(szene, `figur:${name}`, bild);
}

/** Eine Animation über `zahl` Rahmen ab `beginn` (einmal je Name; fehlt die Textur: nichts). */
function animation(
  szene: Phaser.Scene,
  name: string,
  schluessel: string,
  bereich: { readonly beginn: number; readonly zahl: number; readonly rate: number },
  wiederholen: boolean,
): void {
  if (szene.anims.exists(name) || !szene.textures.exists(schluessel) || bereich.zahl < 1) return;
  szene.anims.create({
    key: name,
    frames: szene.anims.generateFrameNumbers(schluessel, {
      start: bereich.beginn,
      end: bereich.beginn + bereich.zahl - 1,
    }),
    frameRate: bereich.rate,
    repeat: wiederholen ? -1 : 0,
  });
}

/** Legt Fahr- und Aufsteigeanimationen aller acht Richtungen an (nach dem Laden, in create). */
export function erzeugeRadanimationen(szene: Phaser.Scene, fuss: string, index: Radindex): void {
  const schluessel = radschluessel(fuss);
  for (const r of RADRICHTUNGEN) {
    const fahren = { beginn: radfahrbeginn(index, r), zahl: index.fahren, rate: RAD_BILDRATE };
    animation(szene, fahrname(fuss, r), schluessel, fahren, true);
    const auf = { beginn: radaufbeginn(index, r), zahl: index.aufsteigen, rate: AUF_BILDRATE };
    animation(szene, aufname(fuss, r), schluessel, auf, false);
  }
}

/**
 * Setzt die Textur, wenn sie wechselt, und richtet die Figur danach neu aus. Am Sprite steht, für
 * welchen Bogen Ursprung und Körper zuletzt ausgerichtet wurden (AUSGERICHTET): Eine Animation aus
 * einem Dialog (begleiterweg.ts) kann die Textur wechseln, ohne die Figur neu auszurichten.
 */
function mitTextur(
  sprite: Phaser.GameObjects.Sprite,
  schluessel: string,
  rahmen: number,
  richteAus: (s: Phaser.GameObjects.Sprite) => void,
): void {
  const ausgerichtet: unknown = sprite.getData(AUSGERICHTET);
  const passt = ausgerichtet === schluessel || (ausgerichtet === undefined && !istRad(schluessel));
  if (sprite.texture.key === schluessel && passt) return;
  if (sprite.texture.key !== schluessel) {
    sprite.anims.stop();
    sprite.setTexture(schluessel, rahmen);
  }
  richteAus(sprite);
  sprite.setData(AUSGERICHTET, schluessel);
}

/** Ist der Schlüssel ein Radbogen? */
function istRad(schluessel: string): boolean {
  return schluessel.endsWith(RADENDUNG);
}

/**
 * Fahrrichtung fürs Bild: in Bewegung die Laufrichtung, im Stehen die gemerkte; passt die zum
 * Blick nicht mehr (die Figur wurde gedreht), der Blick. Beispiel: stand „rechtsUnten“, Blick
 * „links“ → „links“.
 */
export function radrichtungZu(
  laufend: Achtrichtung | null,
  gemerkt: Achtrichtung | null,
  blick: Hauptrichtung,
): Achtrichtung {
  if (laufend) return laufend;
  if (gemerkt && blickZu(gemerkt, blick) === blick) return gemerkt;
  return blick;
}

/** Was eine Figur auf dem Rad zeigt: Laufrichtung (null: steht), Blick, Zeitmaß der Tretbilder. */
export interface Radzeige {
  readonly richtung: Achtrichtung | null;
  readonly blick: Hauptrichtung;
  readonly zeitmass: number;
}

/**
 * Zeigt eine Figur auf dem Rad: fahrend die Tretbilder, stehend das Standbild auf dem Rad.
 * Sonderfall: ohne geladenen Radbogen geschieht nichts (Ausgabe false).
 */
export function zeigeAufRad(
  sprite: Phaser.GameObjects.Sprite,
  fuss: string,
  index: Radindex,
  zeige: Radzeige,
  richteAus: (s: Phaser.GameObjects.Sprite) => void,
): boolean {
  const schluessel = radschluessel(fuss);
  if (!sprite.scene.textures.exists(schluessel)) return false;
  const gemerkt = (sprite.getData(RADRICHTUNG) as Achtrichtung | undefined) ?? null;
  const richtung = radrichtungZu(zeige.richtung, gemerkt, zeige.blick);
  sprite.setData(RADRICHTUNG, richtung);
  mitTextur(sprite, schluessel, radstandrahmen(index, richtung), richteAus);
  if (zeige.richtung && sprite.scene.anims.exists(fahrname(fuss, richtung))) {
    sprite.anims.play(fahrname(fuss, richtung), true);
    sprite.anims.timeScale = zeige.zeitmass;
    return true;
  }
  sprite.anims.stop();
  sprite.setFrame(radstandrahmen(index, richtung));
  return true;
}

/**
 * Zurück auf den Gehbogen (abgestiegen, drinnen, sitzend): Ausgabe true, wenn die Figur auf dem
 * Rad war; danach zeigt der Aufrufer Geh- oder Standbild wie gewohnt.
 */
export function zeigeZuFuss(
  sprite: Phaser.GameObjects.Sprite,
  fuss: string,
  rahmen: number,
  richteAus: (s: Phaser.GameObjects.Sprite) => void,
): boolean {
  const rad = radschluessel(fuss);
  if (sprite.texture.key !== rad && sprite.getData(AUSGERICHTET) !== rad) return false;
  sprite.anims.timeScale = 1;
  mitTextur(sprite, fuss, rahmen, richteAus);
  return true;
}

/**
 * Spielt Aufsteigen (vorwärts) oder Absteigen (dieselben Bilder rückwärts) in der Richtung, in der
 * die Figur steht. Ausgabe: Dauer in Millisekunden (0 ohne Animation).
 */
export function spieleAufsteigen(
  sprite: Phaser.GameObjects.Sprite,
  fuss: string,
  index: Radindex,
  lage: { readonly blick: Hauptrichtung; readonly ab: boolean },
  richteAus: (s: Phaser.GameObjects.Sprite) => void,
): number {
  const gemerkt = (sprite.getData(RADRICHTUNG) as Achtrichtung | undefined) ?? null;
  const richtung = radrichtungZu(null, gemerkt, lage.blick);
  const name = aufname(fuss, richtung);
  if (!sprite.scene.anims.exists(name)) return 0;
  sprite.setData(RADRICHTUNG, richtung);
  mitTextur(sprite, radschluessel(fuss), radaufbeginn(index, richtung), richteAus);
  sprite.anims.timeScale = 1;
  if (lage.ab) sprite.anims.playReverse(name);
  else sprite.anims.play(name);
  return aufsteigedauer(index);
}

/** Tempo zu Fuß in Kartenpixeln je Sekunde (szene.ts TEMPO), Maß für das Zeitmaß der Begleiter. */
const GEHTEMPO = 56;
const MITTE = 0.5;

/** Wie ein Begleiter gerade unterwegs ist (gefolgeschicht.ts). */
export interface Begleiterlage {
  /** Fährt der Held gerade? Dann fährt der Begleiter auch, wenn er einen Radbogen hat. */
  readonly faehrt: boolean;
  /** Laufrichtung (null: steht), Blick und geglättetes Tempo in px/s (gefolgegang.ts). */
  readonly richtung: Achtrichtung | null;
  readonly blick: Hauptrichtung;
  readonly tempo: number;
}

/**
 * Bild eines Begleiters zum Rad des Helden (Juno, 9.12.2026): Fährt der Held, fährt sie mit ihren
 * Radbildern (Zeitmaß nach ihrem Tempo); geht er, geht sie (zurück auf den Gehbogen).
 * Ausgabe: true, wenn sie auf dem Rad gezeigt ist; sonst zeigt gefolgeschicht.ts Geh- oder
 * Standbild wie gewohnt. Sonderfall: ohne Radbogen (`index` fehlt) geht sie immer.
 */
export function zeigeBegleiterRad(
  sprite: Phaser.GameObjects.Sprite,
  name: string,
  index: Radindex | undefined,
  lage: Begleiterlage,
  kachel: number,
): boolean {
  const fuss = `figur:${name}`;
  const richteAus = (s: Phaser.GameObjects.Sprite) => s.setOrigin(MITTE, fussUrsprungY(s, kachel));
  if (index && wechseltRad(sprite, fuss, index, lage, richteAus)) return true;
  if (lage.faehrt && index) {
    const zeitmass = radbildzeit(lage.tempo / GEHTEMPO);
    const zeige = { richtung: lage.richtung, blick: lage.blick, zeitmass };
    if (zeigeAufRad(sprite, fuss, index, zeige, richteAus)) return true;
  }
  zeigeZuFuss(sprite, fuss, standbild(lage.blick), richteAus);
  return false;
}

/** Sprite-Daten: Ende der laufenden Auf- oder Absteigeanimation eines Begleiters (Spielzeit). */
const WECHSEL_BIS = "radwechselBis";
/** Sprite-Daten: Der Begleiter wurde schon einmal gezeigt (beim ersten Bild kein Aufsteigen). */
const SCHON_GEZEIGT = "radSchonGezeigt";
/** Sprite-Daten: Ziel der laufenden Animation (true: auf dem Rad, false: zu Fuß). */
const WECHSEL_ZIEL = "radwechselZiel";

/**
 * Auf- und Absteigen eines Begleiters (Wunsch des Autors 9.12.2026: Juno hat eine eigene
 * Aufsteigeanimation). Wechselt der Held zwischen Rad und zu Fuß, spielt der Begleiter seine
 * Aufsteigebilder (vorwärts oder rückwärts) und behält sie, bis sie durch sind.
 * Ausgabe: true, solange die Animation läuft (der Aufrufer zeigt dann nichts anderes).
 * Sonderfall: beim ersten Bild nach dem Laden kein Wechsel, die Figur erscheint gleich passend.
 */
function wechseltRad(
  sprite: Phaser.GameObjects.Sprite,
  fuss: string,
  index: Radindex,
  lage: Begleiterlage,
  richteAus: (s: Phaser.GameObjects.Sprite) => void,
): boolean {
  const jetzt = sprite.scene.time.now;
  const bis = sprite.getData(WECHSEL_BIS) as number | undefined;
  if (bis !== undefined && jetzt < bis) return true;
  const ersteMal = sprite.getData(SCHON_GEZEIGT) !== true;
  sprite.setData(SCHON_GEZEIGT, true);
  // Nach einer Animation zählt ihr Ziel (beim Absteigen liegt noch der Radbogen auf der Figur).
  const ziel = sprite.getData(WECHSEL_ZIEL) as boolean | undefined;
  sprite.setData(WECHSEL_BIS, undefined);
  sprite.setData(WECHSEL_ZIEL, undefined);
  const aufRad = ziel ?? sprite.texture.key === radschluessel(fuss);
  if (ersteMal || aufRad === lage.faehrt) return false;
  const dauer = spieleAufsteigen(sprite, fuss, index, { blick: lage.blick, ab: aufRad }, richteAus);
  if (dauer <= 0) return false;
  sprite.setData(WECHSEL_ZIEL, lage.faehrt);
  sprite.setData(WECHSEL_BIS, jetzt + dauer);
  return true;
}
