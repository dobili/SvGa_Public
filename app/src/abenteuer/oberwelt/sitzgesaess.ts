/**
 * Gesäß einer Sitzenden im Sitzbild: an welcher Zeile sitzt sie auf?
 *
 * Warum (Befund des Autors, 2.1.2027: „sitzen alle ein Stück zu niedrig“): Die Sitzbilder sind
 * verschieden hoch, haben verschieden lange Unterschenkel und stehen drinnen in einem anderen Maßstab
 * als draußen. Nur wenn die Zeile des Gesäßes bekannt ist, liegt es auf der Sitzfläche (sitzkante.ts,
 * gesaesslinie). Gemessen wird am geladenen Bild, damit auch neue Figuren stimmen.
 * Rolle im Gesamtbild: figurensitz.ts ruft sitzmassImSprite; dieselbe Messung macht
 * pipeline/abenteuer/sitzgesaess.py für die Dauerprüfung.
 * Abhängigkeiten: sitzumriss.ts (Pixel eines Rahmens).
 */
import type Phaser from "phaser";
import { pixelDesRahmens, umrissAusPixeln } from "./sitzumriss";
import type { Richtung } from "./szene";

/** Ab dieser Deckkraft (0–255) zählt ein Pixel (wie sitzumriss.ts). */
const DECKT_AB = 40;
/** So viele Zeilen über der Sohle liegt das Gesäß in allen Sitzbildern (Seite gemessen: 4 bis 6). */
const KLEINSTER_ABSTAND = 3;
const GROESSTER_ABSTAND = 8;
/** Von hinten und ohne klare Messung: Abstand des Gesäßes über der Sohle in Figurenpixeln. */
export const ABSTAND_VORGABE = 4;

/** Freie Zeilen zwischen Sohle und unterstem deckenden Pixel einer Spalte. */
function freiUnten(
  daten: ArrayLike<number>,
  breite: number,
  x: number,
  oben: number,
  unten: number,
) {
  for (let y = unten - 1; y >= oben; y -= 1) {
    if ((daten[(y * breite + x) * 4 + 3] ?? 0) >= DECKT_AB) return unten - 1 - y;
  }
  return unten - oben;
}

/**
 * Unterkante des Gesäßes im Rahmen (Zeile, ausschließlich), oder null bei leerem Bild.
 * Von der Seite hängen die Unterschenkel vorn herab; dahinter endet das Bild am Gesäß. Gezählt wird vom
 * Rücken bis zur ersten Spalte, die auf der Sohle steht; der kleinste Abstand im üblichen Bereich gilt
 * (Haare und Rucksack liegen höher). Von hinten gilt ABSTAND_VORGABE.
 * Eingaben: RGBA-Pixel, Breite und Höhe des Rahmens, Blick. Ausgabe: Zeile.
 * Beispiel: Mutter, Blick rechts, Sohle bei 31, hinten 5 Zeilen frei → 26.
 */
export function gesaessunterkante(
  daten: ArrayLike<number>,
  breite: number,
  hoehe: number,
  richtung: Richtung,
): number | null {
  const s = umrissAusPixeln(daten, breite, hoehe);
  if (!s) return null;
  const unten = s.y + s.hoehe;
  if (richtung !== "links" && richtung !== "rechts") return unten - ABSTAND_VORGABE;
  let abstand = Infinity;
  for (let i = 0; i < s.breite; i += 1) {
    const x = richtung === "rechts" ? s.x + i : s.x + s.breite - 1 - i;
    const frei = freiUnten(daten, breite, x, s.y, unten);
    if (frei === 0) break;
    if (frei >= KLEINSTER_ABSTAND && frei <= GROESSTER_ABSTAND) abstand = Math.min(abstand, frei);
  }
  return unten - (Number.isFinite(abstand) ? abstand : ABSTAND_VORGABE);
}

/** So viele Zeilen über der Sohle beginnt höchstens der Unterschenkel (Ferse, Schuhspitze). */
const SCHUHHOEHE = 1;

/**
 * Kniekehle im Rahmen: die Spalte, hinter der (vom Rücken her) der Unterschenkel beginnt; null bei leerem
 * Bild und von vorn oder hinten.
 * Beispiel: Blick rechts, Unterschenkel ab Spalte 18 → 18; Blick links, Unterschenkel bis Spalte 13 → 14.
 */
export function kniekehle(
  daten: ArrayLike<number>,
  breite: number,
  hoehe: number,
  richtung: Richtung,
): number | null {
  const s = umrissAusPixeln(daten, breite, hoehe);
  if (!s || (richtung !== "links" && richtung !== "rechts")) return null;
  for (let i = 0; i < s.breite; i += 1) {
    const x = richtung === "rechts" ? s.x + i : s.x + s.breite - 1 - i;
    if (freiUnten(daten, breite, x, s.y, s.y + s.hoehe) > SCHUHHOEHE) continue;
    return richtung === "rechts" ? x : x + 1;
  }
  return null;
}

/**
 * So viele Spalten liegt das Gesäß hinter der Kniekehle (Oberschenkel, Figurenpixel); null wie kniekehle.
 * Gezählt wird ab der ersten Spalte vom Rücken her, die bis nahe an die Sohle reicht (Haare enden höher).
 * Beispiel: Gesäß ab Spalte 9, Kniekehle 18 → 9; langes Kleid → 3 oder 4.
 */
export function schenkellaenge(
  daten: ArrayLike<number>,
  breite: number,
  hoehe: number,
  richtung: Richtung,
): number | null {
  const s = umrissAusPixeln(daten, breite, hoehe);
  const knie = kniekehle(daten, breite, hoehe, richtung);
  if (!s || knie === null) return null;
  for (let i = 0; i < s.breite; i += 1) {
    const x = richtung === "rechts" ? s.x + i : s.x + s.breite - 1 - i;
    if (freiUnten(daten, breite, x, s.y, s.y + s.hoehe) > GROESSTER_ABSTAND) continue;
    return Math.max(0, richtung === "rechts" ? knie - x : x + 1 - knie);
  }
  return null;
}

/** Was vom Sitzbild zählt: Unterkante des Gesäßes (Zeile) und Kniekehle (Spalte) im Rahmen. */
export interface Sitzmass {
  readonly gesaess: number | null;
  readonly knie: number | null;
  readonly schenkel: number | null;
}

/** Gemessene Rahmen („Textur|Rahmen|Blick“ → Maße), jeder einmal. */
const gemessen = new Map<string, Sitzmass>();

/** Maße des aktuellen Rahmens eines Sprites; ohne Bild (Test) alle null. */
export function sitzmassImSprite(sprite: Phaser.GameObjects.Sprite, richtung: Richtung): Sitzmass {
  const schluessel = `${sprite.texture.key}|${String(sprite.frame.name)}|${richtung}`;
  const bekannt = gemessen.get(schluessel);
  if (bekannt !== undefined) return bekannt;
  const daten = pixelDesRahmens(sprite.frame);
  const { cutWidth, cutHeight } = sprite.frame;
  const mass: Sitzmass = {
    gesaess: daten ? gesaessunterkante(daten, cutWidth, cutHeight, richtung) : null,
    knie: daten ? kniekehle(daten, cutWidth, cutHeight, richtung) : null,
    schenkel: daten ? schenkellaenge(daten, cutWidth, cutHeight, richtung) : null,
  };
  gemessen.set(schluessel, mass);
  return mass;
}
