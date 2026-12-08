/**
 * Belegte Felder in der Szene: wer wo steht (Figuren, Held, Begleiter, Statisten, Tiere), damit sich
 * niemand auf ein besetztes Feld stellt und niemand direkt über oder unter einen anderen tritt.
 *
 * Warum (Spieltest Akt 2 aus Kindersicht, 8.12.2026, Bündel D): Priya ging bei Big Joe auf das
 * Feld direkt unter ihm und deckte ihn zu; Mama trat an der Haltestelle in Ironwood unter den Helden
 * auf die Fahrbahn. Die Regel selbst steht in regeln/feldbelegung.ts.
 * Rolle im Gesamtbild: Hilfe für fuehrungsschicht.ts (Ziele neben einer Figur) und heldplatz.ts
 * (der Held tritt von einem besetzten Feld). Abhängigkeiten: Phaser, heldkoerper.ts,
 * regeln/feldbelegung.ts.
 */
import Phaser from "phaser";
import { freiesFeldBei, seitlichZuerst, senkrechtBesetzt } from "../regeln/feldbelegung";
import { fusskachel } from "./heldkoerper";
import type { Feld } from "./gefuehrterweg";

/**
 * Die Fußkacheln aller sichtbaren Sprites mit Namen (Figuren, Begleiter „gefolge:…“ und
 * „begleiter:…“, Statisten) und des Helden, ohne `ausser`. Eingaben: Szene, Held, Kachelgröße.
 * Beispiel: Big Joe auf (33, 6), Held auf (33, 8) → {"33,6", "33,8"}.
 */
export function besetzteKacheln(
  szene: Phaser.Scene,
  held: Phaser.GameObjects.Sprite,
  kachel: number,
  ausser?: Phaser.GameObjects.GameObject,
): Set<string> {
  const felder = new Set<string>();
  for (const ding of szene.children.list) {
    if (!(ding instanceof Phaser.GameObjects.Sprite) || ding === ausser || !ding.visible) continue;
    if (ding !== held && (!ding.name || ding.alpha <= 0)) continue;
    const f = fusskachel(ding, kachel);
    felder.add(`${f.x},${f.y}`);
  }
  return felder;
}

/**
 * Zielfelder neben einer Figur in zwei Stufen: zuerst die, über und unter denen niemand steht,
 * dann die übrigen (für sichtbarZuerst in fuehrungsschicht.ts). So stellt sich Priya links neben
 * Big Joe statt direkt unter ihn, solange links frei und erreichbar ist.
 * Beispiel: Felder [(33, 7), (32, 6)] bei Big Joe auf (33, 6) → [[(32, 6)], [(33, 7)]].
 */
export function seitlichGestuft(
  szene: Phaser.Scene,
  held: Phaser.GameObjects.Sprite,
  kachel: number,
  wer: Phaser.GameObjects.GameObject,
  felder: readonly Feld[],
): [Feld[], Feld[]] {
  const besetzt = besetzteKacheln(szene, held, kachel, wer);
  const frage = (x: number, y: number) => besetzt.has(`${x},${y}`);
  const geordnet = seitlichZuerst(felder, frage);
  const grenze = geordnet.findIndex((f) => senkrechtBesetzt(f, frage));
  return grenze < 0 ? [geordnet, []] : [geordnet.slice(0, grenze), geordnet.slice(grenze)];
}

/**
 * Das Feld für ein `#stelle`: das genannte, wenn dort niemand steht; sonst das nächste freie daneben
 * (regeln/feldbelegung.ts, freiesFeldBei), seitlich vor oben und unten. Wände und Möbel zählen nur
 * beim Ausweichen (`frei`): Das genannte Feld bleibt, wie der Dialog es will.
 * Beispiel: `#stelle:held>21,50`, dort steht der Brückenwärter → (22, 50), wenn frei.
 */
export function stellfeld(
  szene: Phaser.Scene,
  held: Phaser.GameObjects.Sprite,
  kachel: number,
  wer: Phaser.GameObjects.GameObject,
  ziel: { readonly feld: Feld; readonly frei: (x: number, y: number) => boolean },
): Feld {
  const besetzt = besetzteKacheln(szene, held, kachel, wer);
  const frage = (x: number, y: number) => besetzt.has(`${x},${y}`);
  if (!frage(ziel.feld.x, ziel.feld.y)) return ziel.feld;
  const frei = (x: number, y: number) => ziel.frei(x, y) && !frage(x, y);
  return freiesFeldBei(ziel.feld, frei, frage) ?? ziel.feld;
}
