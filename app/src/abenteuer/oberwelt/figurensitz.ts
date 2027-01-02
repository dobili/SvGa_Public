/**
 * Sitzende Figuren und Statisten zeichnen (Regeln in sitzrichtung.ts und sitzplatz.ts): Sitzbild
 * aus der Sitzreihe des Bogens oder das Standbild um SITZ_HUB Pixel höher, dazu (seit dem Spieltest
 * Variante B, F2) auf das Sitzmöbel verschoben (sitzplatz.ts), damit die Figur auf ihrem Stuhl
 * sitzt statt daneben. Verschoben wird nur das Bild über den Ursprung: Lage und Kachel bleiben; der
 * feste Körper deckt die Füße am Punkt und im Bild (sitzplatz.ts, sitzsperre), damit der Held nicht
 * in der Sitzenden steht.
 * Rolle im Gesamtbild: Hilfe für figurenaufstellung.ts (Figuren) und belebungsschicht.ts (Statisten).
 * Abhängigkeiten: Phaser, figurkoerper.ts (fester Körper), sitzrichtung.ts, sitzplatz.ts (Typ).
 */
import type Phaser from "phaser";
import type { Bildversatz } from "./figurversatz";
import { legeFigurkoerper, SITZVERSATZ } from "./figurkoerper";
import { legeTischplatten, nimmTischplattenWeg } from "./sitzbeine";
import { knieabstand } from "./sitzkante";
import type { Sitzlage } from "./sitzplatz";
import { sitzmassImSprite } from "./sitzgesaess";
import { BODEN_BEGINN, hatSitzbilder, SITZ_HUB, sitzbild } from "./sitzrichtung";
import { sichtbarImSprite } from "./sitzumriss";
import { legeSitzausschnitt, zerstoere } from "./vordergrund";
import { SITZT } from "./zuwendungsschicht";
import type { Richtung } from "./szene";
import { fusszeile, skaliereFuerZustand, type Sitzzustand } from "./zustandshoehe";

/** Zahl der Rahmen eines Sprites (ohne den Grundrahmen „__BASE“ von Phaser). */
export function rahmenzahl(sprite: Phaser.GameObjects.Sprite): number {
  return sprite.texture.frameTotal - 1;
}

/** Sichtbare Höhe eines erwachsenen Sitzbilds in Figurenpixeln (PixelLab, Rahmen 32: Zeile 1 bis 31). */
const ERWACHSEN_SITZHOEHE = 31;
/** Anteil des Höhenunterschieds, um den eine kleinere Figur auf dem Möbel höher sitzt. */
const KINDERHUB_ANTEIL = 0.5;

/**
 * Kinderhub: Wer kleiner ist als ein Erwachsener, sitzt auf einem Möbel höher, mit baumelnden
 * Beinen, statt mit den Füßen am Boden und dem Kopf in Höhe der Sitzfläche.
 * Warum: Owen auf dem Stuhl vor dem Whitlock-Haus verschwand bis auf Scheitel und Schuhe hinter
 * dem Vordergrund des Stuhls (Verdeckungsfotos, 23.11.2026), weil ein Kindersitzbild (23 statt
 * 31 Zeilen) mit den Füßen an den Stuhlbeinen stand. Ausgabe in Kartenpixeln; am Boden und ohne
 * Möbel 0. Beispiel: Owen, 23 Zeilen, Maßstab 2/3 → (31 − 23) × 0,5 × 2/3 ≈ 3 Pixel.
 */
function kinderhub(sprite: Phaser.GameObjects.Sprite, lage?: Sitzlage | null): number {
  if (!lage?.moebel || lage.amBoden || !sprite.scene) return 0;
  const sichtbar = sichtbarImSprite(sprite);
  if (!sichtbar) return 0;
  const fehlt = Math.max(0, ERWACHSEN_SITZHOEHE - sichtbar.hoehe);
  return Math.round(fehlt * KINDERHUB_ANTEIL * sprite.scaleY);
}

/**
 * Halbe Breite der Hüfte in Figurenpixeln. Warum (Befund des Autors, 2.1.2027: „nicht mittig, sondern
 * auf der anderen Seite auf der Kante“): Von der Seite läuft die Tiefe der Sitzfläche im Bild von oben
 * nach unten. Die Gesäßlinie nennt ihre Mitte; der vordere Schenkel, den man sieht, liegt eine halbe
 * Hüftbreite davor. Gleicher Wert in pipeline/abenteuer/sitzgesaess.py.
 */
const HALBE_KOERPERTIEFE = 4;

/**
 * Lage des Sitzbilds auf seinem Möbel (Kartenpixel): das Gesäß auf der Gesäßlinie, von der Seite die
 * Kniekehle an der Vorderkante (sitzkante.ts); null, wo die allgemeine Lage gilt (kein Sitzbild, am
 * Boden, Blick zum Betrachter, lange Bank ohne Gesäßlinie).
 * Warum im Maßstab des Sprites: Drinnen sind Figuren um ein Drittel größer.
 * Beispiel: Linie −13, Füße in Zeile 30, Gesäß in Zeile 26, Maßstab 8/9 → dy −13 + 4 × 8/9 ≈ −9;
 * Vorderkante 7, Bildmitte 16, Kniekehle in Spalte 18 → dx 7 − 2 × 8/9 ≈ 5.
 */
function aufDemSitz(
  sprite: Phaser.GameObjects.Sprite,
  richtung: Richtung,
  lage?: Sitzlage | null,
): { readonly dx: number | null; readonly dy: number | null } {
  const ohne = { dx: null, dy: null };
  if (!lage?.moebel || lage.amBoden || !sprite.scene) return ohne;
  if (!hatSitzbilder(rahmenzahl(sprite))) return ohne;
  const { gesaess, knie, schenkel } = sitzmassImSprite(sprite, richtung);
  const mitte = sprite.originX * sprite.frame.width;
  let dx: number | null = null;
  if (lage.vorn !== undefined && knie !== null) {
    const zurueck = knieabstand(schenkel ?? 0, sprite.scaleX, lage.sessel);
    dx = lage.vorn + (richtung === "rechts" ? -zurueck : zurueck) - (knie - mitte) * sprite.scaleX;
  }
  const halb = richtung === "oben" ? 0 : HALBE_KOERPERTIEFE;
  const hoch =
    lage.gesaess === undefined || gesaess === null
      ? null
      : lage.gesaess + (fusszeile(sprite) - gesaess + halb) * sprite.scaleY;
  return { dx: dx === null ? null : Math.round(dx), dy: hoch === null ? null : Math.round(hoch) };
}

/** Datenschlüssel am Sprite: Beine unter dem Sitz abgeschnitten (ohneBeineVonHinten). */
const BEINE_WEG = "sitzbeineweg";

/**
 * Von hinten verdeckt der Sitz die Unterschenkel: Sie hängen auf der abgewandten Seite. Das Bild endet
 * am Gesäß (Befund 2.1.2027, Barhocker im Diner: die Beine hingen zwischen den Hockerbeinen).
 */
function ohneBeineVonHinten(
  sprite: Phaser.GameObjects.Sprite,
  richtung: Richtung,
  lage?: Sitzlage | null,
): void {
  if (sprite.getData(BEINE_WEG) === true) sprite.setCrop().setData(BEINE_WEG, false);
  if (richtung !== "oben" || lage?.gesaess === undefined || lage.amBoden || !sprite.scene) return;
  const { gesaess } = sitzmassImSprite(sprite, richtung);
  if (gesaess === null || !hatSitzbilder(rahmenzahl(sprite))) return;
  sprite.setCrop(0, 0, sprite.frame.width, gesaess).setData(BEINE_WEG, true);
}

/** Zustand hinter einem Sitzrahmen: Bodenreihe, Sitzreihe oder keiner (Standbild mit Hub). */
function zustandDesBilds(rahmen: number, bild: number): Sitzzustand | null {
  if (!hatSitzbilder(rahmen)) return null;
  return bild >= BODEN_BEGINN ? "sitzboden" : "sitzstuhl";
}

/** Datenschlüssel am Sprite: der Vordergrund seines Sitzmöbels (vordergrund.ts). */
const VORDERGRUND = "sitzvordergrund";

/**
 * Legt den vorderen Teil des Sitzmöbels über die Sitzende (vordergrund.ts): Vorderkante und Beine,
 * von hinten gesehen die Lehne; wer zum Betrachter schaut, bekommt keinen. Ein früherer Vordergrund
 * derselben Figur wird entfernt. Ohne gemerktes Möbelbild (etwa im Test) geschieht nichts.
 */
function legeSitzvordergrund(
  sprite: Phaser.GameObjects.Sprite,
  richtung: Richtung,
  lage?: Sitzlage | null,
): void {
  zerstoere(sprite.getData(VORDERGRUND));
  if (!lage?.moebel || !sprite.scene) return;
  sprite.setData(VORDERGRUND, legeSitzausschnitt(sprite.scene, lage, richtung));
}

/**
 * Setzt einen Sprite, der schon auf seiner Kachel steht (stelleAufKachel oder fussUrsprungY),
 * auf das Sitzbild. Ohne Sitzreihe hebt der Ursprung das Bild um SITZ_HUB an; mit `lage`
 * (sitzplatz.ts) rückt das Bild um dx, dy Kartenpixel auf das Sitzmöbel. Ein fester Körper deckt
 * danach die Füße am Punkt und im Bild. Ausgabe: die Verschiebung des Bildes in Kartenpixeln
 * (für die Sperrfläche der Statisten, belebungsschicht.ts).
 * Beispiel: Sam im Clubraum, lage dx 6, dy −5 → Bild 6 nach rechts und 9 nach oben (5 an die
 * Stuhlbeine, 4 Hub bei 2/3), Körper vom Fußstreifen bis 9 Pixel höher und 6 Pixel nach rechts.
 */
export function setzeSitzend(
  sprite: Phaser.GameObjects.Sprite,
  richtung: Richtung,
  lage?: Sitzlage | null,
): { readonly dx: number; readonly dy: number } {
  const rahmen = rahmenzahl(sprite);
  // Sitzende drehen sich im Gespräch nicht zum Helden (zuwendung.ts).
  sprite.setData(SITZT, true);
  // Am Boden der Schneidersitz aus der Bodenreihe, wenn der Bogen sie hat (sitzrichtung.ts).
  const bild = sitzbild(rahmen, richtung, lage?.amBoden);
  sprite.setFrame(bild);
  // Sitz- und Bodenbilder mit eigenem Höhenfaktor (zustandshoehe.ts, Befund B14 des Autors).
  skaliereFuerZustand(sprite, zustandDesBilds(rahmen, bild));
  // Alles in Kartenpixeln; der Hub zählt in Figurenpixeln, also mal Maßstab (PixelLab 2/3).
  // Am Boden (BODENSITZ, Lily auf dem Bordstein) gibt es keine Sitzfläche, also keinen Hub.
  legeSitzvordergrund(sprite, richtung, lage);
  const grundhub = hatSitzbilder(rahmen) || lage?.amBoden ? 0 : SITZ_HUB * sprite.scaleY;
  const hub = grundhub + kinderhub(sprite, lage);
  ohneBeineVonHinten(sprite, richtung, lage);
  const sitz = aufDemSitz(sprite, richtung, lage);
  const dx = sitz.dx ?? lage?.dx ?? 0;
  const dy = sitz.dy ?? (lage?.dy ?? 0) - hub;
  if (dx === 0 && dy === 0) {
    legeTischplatten(sprite, richtung, lage);
    return { dx, dy };
  }
  const breite = sprite.frame.width * sprite.scaleX;
  const hoehe = sprite.frame.height * sprite.scaleY;
  sprite.setOrigin(sprite.originX - dx / breite, sprite.originY - dy / hoehe);
  // Der feste Körper hängt an der Bildecke: neu legen, auf die Füße am Punkt und im Bild.
  sprite.setData(SITZVERSATZ, { dx, dy });
  legeFigurkoerper(sprite);
  legeTischplatten(sprite, richtung, lage);
  return { dx, dy };
}

/**
 * Rückt nur das Bild einer aufgestellten Figur um ihren feinen Versatz (figurversatz.ts), stehend
 * oder sitzend; Punkt, Fußkachel und Fußstreifen (fester Körper) bleiben, wo sie waren.
 * Eingaben: Sprite (schon auf Kachel oder Sitz gesetzt), Versatz in Kartenpixeln und die
 * Verschiebung durch das Sitzen (setzeSitzend), damit die Sitzsperre erhalten bleibt.
 * Warum über den Ursprung: So gilt der Versatz auch, wenn später nur das Bild wechselt (Drehen zum
 * Helden im Gespräch, Sitzbild), denn ein Bildwechsel lässt den Ursprung stehen.
 * Beispiel: Sam sitzt im Clubraum, versatz [0, -3] → Bild 3 Pixel höher, die Beine liegen auf der
 * Sitzfläche statt darin.
 */
export function verschiebeFigurbild(
  sprite: Phaser.GameObjects.Sprite,
  versatz: Bildversatz,
  sitz: { readonly dx: number; readonly dy: number } = { dx: 0, dy: 0 },
): void {
  const breite = sprite.frame.width * sprite.scaleX;
  const hoehe = sprite.frame.height * sprite.scaleY;
  sprite.setOrigin(sprite.originX - versatz.dx / breite, sprite.originY - versatz.dy / hoehe);
  if (sitz.dx !== 0 || sitz.dy !== 0) sprite.setData(SITZVERSATZ, sitz);
  legeFigurkoerper(sprite); // Fußstreifen oder Kachel, Sitzende bis zu den Füßen im Bild
}

/**
 * Die Figur steht vom Sitz auf (`#stelle … >sitzt` im Gespräch, stellschicht.ts): Vordergrund des
 * Möbels weg, Merker „sitzt“ und Sitzversatz weg. Den Ursprung auf den Füßen setzt danach
 * stelleAufKachel (figurbilder.ts). Wer nicht saß, bleibt unverändert.
 */
export function stehtVomSitzAuf(sprite: Phaser.GameObjects.Sprite): void {
  if (sprite.getData(SITZT) !== true) return;
  skaliereFuerZustand(sprite, null);
  zerstoere(sprite.getData(VORDERGRUND));
  sprite.setData(VORDERGRUND, undefined);
  sprite.setData(SITZT, false).setData(SITZVERSATZ, undefined);
  nimmTischplattenWeg(sprite);
  if (sprite.getData(BEINE_WEG) === true) sprite.setCrop().setData(BEINE_WEG, false);
}
