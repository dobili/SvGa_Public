/**
 * Schwimmanimationen der PixelLab-Tiere: Reihe 4 des Tierbogens (sechs Bilder je Richtung, wie das
 * Laufen), für Schwimmer mit eigenen Schwimmbildern (tiere.ts, mitSchwimmbildern); dazu die
 * Fluganimationen aus einer eigenen Flugreihe (auffliegen.ts, Gans).
 *
 * Rolle im Gesamtbild: Hilfe für belebungsschicht.ts, ausgelagert, damit die Schicht unter 400
 * Zeilen bleibt (Regel 4). Abhängigkeiten: Phaser, tiere.ts.
 */
import Phaser from "phaser";
import { erzeugeLaufanimationen, laufname, rennname } from "./figurbilder";
import type { Richtung } from "./szene";
import { SCHWIMM_BEGINN, type Tierbild } from "./tiere";

/** Bilder der Schwimmbewegung je Richtung und Bildrate (wie das Laufen, figurbilder.ts). */
const SCHWIMMBILDER = 6;
// Langsam: Die PixelLab-Schwimmbilder nicken mit dem Kopf; mit 8 Bildern je Sekunde sah das aus wie
// hastiges Picken im Wasser (Befund des Autors 9.12.2026, Ente). 3 Bilder je Sekunde: ruhiges Paddeln.
const SCHWIMM_BILDRATE = 3;
const RICHTUNGEN: readonly Richtung[] = ["rechts", "oben", "links", "unten"];

export function schwimmname(bogen: string, richtung: Richtung): string {
  return `${bogen}:schwimm:${richtung}`;
}

/** Bilder je Sekunde im Flug (Flügelschlag, 12.12.2026). */
const FLUG_BILDRATE = 10;
/** Spalten eines Tierbogens (tiere.ts). */
const SPALTEN = 24;

export function flugname(bogen: string, richtung: Richtung): string {
  return `${bogen}:flug:${richtung}`;
}

/**
 * Fluganimationen eines Tierbogens mit eigener Flugreihe (tierarten.json `flugreihe`, S3: Gans geht
 * in Reihe 1 und fliegt in Reihe 3), einmal je Bogen; Vögel ohne Flugreihe fliegen mit Reihe 1.
 */
export function erzeugeFluganimationen(szene: Phaser.Scene, bogen: string, reihe: number): void {
  RICHTUNGEN.forEach((richtung, i) => {
    const name = flugname(bogen, richtung);
    if (szene.anims.exists(name)) return;
    const start = reihe * SPALTEN + i * SCHWIMMBILDER;
    szene.anims.create({
      key: name,
      frames: szene.anims.generateFrameNumbers(bogen, { start, end: start + SCHWIMMBILDER - 1 }),
      frameRate: FLUG_BILDRATE,
      repeat: -1,
    });
  });
}

/** Schwimmanimationen eines Tierbogens mit Schwimmreihen (PixelLab, Reihe 4), einmal je Bogen. */
export function erzeugeSchwimmanimationen(szene: Phaser.Scene, bogen: string): void {
  RICHTUNGEN.forEach((richtung, i) => {
    const name = schwimmname(bogen, richtung);
    if (szene.anims.exists(name)) return;
    const start = SCHWIMM_BEGINN + i * SCHWIMMBILDER;
    szene.anims.create({
      key: name,
      frames: szene.anims.generateFrameNumbers(bogen, { start, end: start + SCHWIMMBILDER - 1 }),
      frameRate: SCHWIMM_BILDRATE,
      repeat: -1,
    });
  });
}

/** Lauf-, Schwimm- und Fluganimationen eines Tierbogens, je nach Bogen und Wasser (einmal je Bogen). */
export function erzeugeTieranimationen(
  szene: Phaser.Scene,
  bogen: string,
  tier: Tierbild,
  eigenesWasser: boolean,
): void {
  erzeugeLaufanimationen(szene, bogen);
  if (eigenesWasser) erzeugeSchwimmanimationen(szene, bogen);
  if (tier.flugreihe !== null) erzeugeFluganimationen(szene, bogen, tier.flugreihe);
}

/**
 * Welche Bewegung ein Statist oder Tier zeigt: Schwimmen (eigene Schwimmbilder), Fliegen (eigene
 * Flugreihe), Rennen (Statisten „rennen“), sonst Laufen. Ausgabe: Name der Animation je Richtung.
 */
export function gangname(
  schwimmt: boolean,
  fliegtMitReihe: boolean,
  rennt: boolean,
): (bogen: string, richtung: Richtung) => string {
  if (schwimmt) return schwimmname;
  if (fliegtMitReihe) return flugname;
  return rennt ? rennname : laufname;
}
