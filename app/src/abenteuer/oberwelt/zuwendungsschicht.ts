/**
 * Zuwendung in der Szene (Regeln in zuwendung.ts): Spricht der Held eine Figur an, dreht sie sich
 * zu ihm; im Gespräch dreht sich, wer spricht (`#sprecher`), wenn er auf der Karte steht. Nach dem
 * Gespräch kehrt jede gedrehte Figur nach ZURUECK_MS in ihre alte Blickrichtung (`blick` der Szene)
 * zurück, damit es natürlich wirkt (Wunsch des Autors, 22.11.2026).
 *
 * Die alte Richtung liegt als Rahmen am Sprite (GRUNDBILD), nur solange die Figur gedreht ist.
 * Andere Figuren im Gespräch bleiben, wie sie stehen: Sie hören zu, ohne hin und her zu drehen.
 * Geht eine Figur einen geführten Weg (fuehrungsschicht.ts, GEFUEHRT), gilt danach ihre neue
 * Richtung; sie dreht sich nicht zurück.
 * Wer spricht, wird über alle Objektnamen seines Orts gesucht (wendeSprecherZu, kartennamenDes:
 * „juno“ ist im Clubraum „junoClub“); ein Begleiter („gefolge:juno“) schaut den Helden an, solange
 * er im Gespräch steht (ZUM_HELDEN, gefolgeschicht.ts). Steht der Held genau nördlich, zeigt die
 * Figur dem Bild den Rücken: Das ist richtig gedreht und bleibt so.
 * Rolle im Gesamtbild: gerufen von useAusloeser.ts (Ansprechen) und useBuehne.ts (Sprecher,
 * Dialogende). Abhängigkeiten: Phaser, zuwendung.ts, figurbilder.ts, sitzrichtung.ts.
 */
import Phaser from "phaser";
import { standbild } from "./figurbilder";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { LIEGT } from "./sitzrichtung";
import {
  kartennamenDes,
  PLATZHALTER_BILD,
  zuwendung,
  type Figurlage,
  type Ortsfigur,
} from "./zuwendung";

/** Datenschlüssel am Sprite: Rahmen vor dem Drehen (nur solange gedreht). */
export const GRUNDBILD = "grundbild";
/** Datenschlüssel am Sprite: Die Figur geht gerade einen geführten Weg. */
export const GEFUEHRT = "gefuehrt";
/** Datenschlüssel am Sprite: Die Figur sitzt (figurensitz.ts). */
export const SITZT = "sitzt";
/** Datenschlüssel am Sprite einer Figur: wohin sie schaut (figurenaufstellung.ts, ansprechschicht.ts). */
export const BLICK = "blick";
/** Datenschlüssel am Sprite eines Begleiters: Er hat gesprochen und schaut den Helden an. */
export const ZUM_HELDEN = "zumHelden";
/** Richtung, in die sich eine Figur gerade zum Helden gedreht hat (für das Spielprotokoll). */
export const ZUGEWANDT = "zugewandt";
/** Vorsilbe der Begleiter-Sprites (gefolgeschicht.ts). */
const GEFOLGE = "gefolge:";
/** Verzug, bis sich die Figuren nach dem Gespräch zurückdrehen (ms). */
const ZURUECK_MS = 1000;

/** Texturschlüssel des Platzhalterbogens (szene.ts lädt ihn als „figur“). */
const PLATZHALTER = "figur";

/** Welcher Bogen die Figur zeichnet. */
function bildart(figur: Phaser.GameObjects.Sprite, name: string): Figurlage["bild"] {
  if (figur.texture.key === `figur:${name}`) return "eigen";
  return figur.texture.key === PLATZHALTER ? "platzhalter" : "anderes";
}

/**
 * Für die Oberflächentests: die letzte Zuwendung als Attribut der Spielfläche
 * (`data-zuwendung="mutter=links"`, nach dem Rückweg `…=zurueck`); im Spiel ohne Wirkung.
 */
function meldeFuerTests(z: Fuehrungszugang, wert: string): void {
  z.szene.game.canvas?.setAttribute("data-zuwendung", wert);
}

/** Je Szene der laufende Rückweg, damit ein neues Gespräch ihn abbrechen kann. */
const rueckwege = new WeakMap<Phaser.Scene, Phaser.Time.TimerEvent>();

/** Eine Figur der Karte mit diesem Namen, oder null (der Held zählt nicht). */
function figurNamens(z: Fuehrungszugang, name: string): Phaser.Physics.Arcade.Sprite | null {
  if (name === "held") return null;
  const figur = z.szene.children.getByName(name);
  return figur instanceof Phaser.Physics.Arcade.Sprite ? figur : null;
}

/**
 * Dreht die Figur `name` zum Helden, falls sie das darf (zuwendung.ts). Bricht einen laufenden
 * Rückweg ab. Beispiel: Held links neben Mama → Mama zeigt das Standbild „links“.
 */
export function wendeZu(z: Fuehrungszugang, name: string): void {
  const figur = figurNamens(z, name);
  if (!figur) return;
  rueckwege.get(z.szene)?.remove(false);
  rueckwege.delete(z.szene);
  const blick = zuwendung(
    {
      x: figur.x,
      y: figur.y,
      sitzt: figur.getData(SITZT) === true,
      liegt: figur.getData(LIEGT) === true,
      gefuehrt: figur.getData(GEFUEHRT) === true,
      bild: bildart(figur, name),
    },
    z.held,
  );
  if (!blick) return;
  if (figur.getData(GRUNDBILD) === undefined) figur.setData(GRUNDBILD, figur.frame.name);
  figur.setData(ZUGEWANDT, blick);
  figur.setFrame(figur.texture.key === PLATZHALTER ? PLATZHALTER_BILD[blick] : standbild(blick));
  meldeFuerTests(z, `${name}=${blick}`);
}

/**
 * Dreht, wer spricht (`#sprecher`), zum Helden: die Figur der Karte unter einem ihrer Objektnamen
 * (kartennamenDes; die erste sichtbare), sonst den Begleiter gleichen Namens.
 * Eingaben: Zugang, Sprecher, Ort aus orte.json (fehlt er: nur der Sprechername).
 * Beispiel: „juno“ spricht im Clubraum → „junoClub“ dreht sich; Juno begleitet → sie schaut her.
 */
export function wendeSprecherZu(
  z: Fuehrungszugang,
  sprecher: string,
  ort?: { readonly kennung: string; readonly figuren: readonly Ortsfigur[] },
): void {
  const name = kartennamenDes(sprecher, ort).find((n) => figurNamens(z, n)?.visible === true);
  if (name) return wendeZu(z, name);
  const begleiter = z.szene.children.getByName(`${GEFOLGE}${sprecher}`);
  if (begleiter instanceof Phaser.GameObjects.Sprite) begleiter.setData(ZUM_HELDEN, true);
}

/** Nach dem Gespräch: alle gedrehten Figuren nach ZURUECK_MS wieder in ihre alte Richtung. */
export function wendeZurueck(z: Fuehrungszugang): void {
  rueckwege.get(z.szene)?.remove(false);
  const weg = z.szene.time.delayedCall(ZURUECK_MS, () => {
    rueckwege.delete(z.szene);
    for (const kind of z.szene.children.list) {
      // Begleiter schauen wieder in ihre Laufrichtung (gefolgeschicht.ts).
      if (kind instanceof Phaser.GameObjects.Sprite && kind.name.startsWith(GEFOLGE))
        kind.setData(ZUM_HELDEN, undefined);
      if (!(kind instanceof Phaser.Physics.Arcade.Sprite)) continue;
      const grund: unknown = kind.getData(GRUNDBILD);
      if (grund === undefined) continue;
      kind.setData(GRUNDBILD, undefined);
      kind.setData(ZUGEWANDT, undefined);
      if (typeof grund === "string" || typeof grund === "number") kind.setFrame(grund);
      meldeFuerTests(z, `${kind.name}=zurueck`);
    }
  });
  rueckwege.set(z.szene, weg);
}
