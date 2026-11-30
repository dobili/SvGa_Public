/**
 * Der feste Körper anderer Figuren: Fußstreifen, in einer Enge die ganze Kachel.
 *
 * Warum (Befund des Autors, 30.11.2026 abends, Gehweg in Maple Falls): Figuren sperrten ihre ganze
 * Fußkachel, und der Held kam nicht dicht hinter ihnen vorbei („Ich müsste ja in der Lage sein,
 * hinter einer anderen Figur lang zu gehen“). Seitdem sperrt eine Figur nur ihren Fußstreifen,
 * 12 × 4 Pixel wie der Held (heldkoerper.ts, FUSSFLAECHE); die Bilder überlappen sich, die Tiefe
 * nach der Fußlinie legt den Vorderen davor (figurtiefe.ts).
 * Enge (heldkoerper.ts, inDerEnge): Ist die Kachel über der Figur nicht ganz frei (Wand, Tresen,
 * Möbel, auch nur eine feine Zelle) und kommt man unten nicht herum, sperrt sie ihre ganze Kachel
 * wie bisher. Sonst schlüpfte der Held in den 12 Pixeln über ihren Füßen zwischen ihr und der
 * Sperre hindurch, hinter Hectors Tresen im Diner von Maple Falls oder an Victor vorbei in die Ecke
 * der Bergstation (Prüfung über alle Szenen, pipeline/abenteuer/fussstreifen.py). Auf dem Gehweg
 * vor dem Zaun ist unten die Straße frei: Dort geht der Held dicht hinter dem Statisten vorbei.
 * Sitzende sperren zusätzlich bis zu ihren Füßen im Bild (sitzplatz.ts, sitzsperre).
 * Rolle: Phaser-Hilfe für figurenaufstellung.ts, figurensitz.ts, fuehrungsschicht.ts und die
 * Auftritte; dieselbe Regel für Statisten und Tiere in belebungsschicht.ts, in Zellen in
 * mittenkacheln.ts (figurenzellen) und pipeline/abenteuer/figurensperre.py (fusszellen).
 * Abhängigkeiten: Phaser, figurbilder.ts (legeFestkoerper), sitzplatz.ts (sitzsperre).
 * Beispiel: Statist auf dem Gehweg vor dem Zaun → Fußstreifen; Hector in der Tresenlücke → Kachel.
 */
import Phaser from "phaser";
import { legeFestkoerper } from "./figurbilder";
import { inDerEnge } from "./heldkoerper";
import { sitzsperre, type Umriss } from "./sitzplatz";

/** Datenschlüssel am Sprite: Die Figur steht in einer Enge (heldkoerper.ts, inDerEnge): ganze Kachel. */
export const RUECKEN_ZU = "rueckenZu";
/** Datenschlüssel am Sprite: Verschiebung des Bildes einer Sitzenden ({ dx, dy }, figurensitz.ts). */
export const SITZVERSATZ = "sitzversatz";

/** Die Fläche, die eine Figur nach ihren Daten sperrt (relativ zu ihrem Punkt). */
export function koerperflaeche(sprite: Phaser.GameObjects.Sprite): Umriss {
  const v = sprite.getData(SITZVERSATZ) as { dx: number; dy: number } | undefined;
  return sitzsperre(v?.dx ?? 0, v?.dy ?? 0, sprite.getData(RUECKEN_ZU) !== true);
}

/** Legt den festen Körper nach den Daten der Figur (Fußstreifen, Kachel, Sitz). */
export function legeFigurkoerper(sprite: Phaser.GameObjects.Sprite): void {
  legeFestkoerper(sprite, koerperflaeche(sprite));
}

/**
 * Prüft den Rücken einer Figur an ihrer jetzigen Stelle und legt ihren Körper neu. Nach jedem
 * Versetzen aufrufen (Weg, `#stelle`, Auftritt). `frei`: Kachel ganz frei von Wand und Möbel
 * (sperrkarte.ts); außerhalb der Karte nicht frei.
 * Beispiel: Figur auf (10, 6), Kachel (10, 5) frei → Fußstreifen.
 */
export function pruefeRuecken(
  sprite: Phaser.GameObjects.Sprite,
  frei: (x: number, y: number) => boolean,
  kachel: number,
): void {
  const x = Math.floor(sprite.x / kachel);
  const y = Math.floor(sprite.y / kachel);
  sprite.setData(RUECKEN_ZU, inDerEnge(frei, x, y));
  legeFigurkoerper(sprite);
}

/**
 * Prüft den Rücken aller Figuren mit festem Körper (szene.ts, sobald die Sperrkarte steht; die
 * Figuren stehen schon vorher, damit Möbel und Sitze bekannt sind).
 */
export function richteRueckenEin(
  szene: Phaser.Scene,
  frei: (x: number, y: number) => boolean,
  kachel: number,
): void {
  for (const o of szene.children.list) {
    if (!(o instanceof Phaser.GameObjects.Sprite)) continue;
    if (o.body instanceof Phaser.Physics.Arcade.StaticBody) pruefeRuecken(o, frei, kachel);
  }
}
