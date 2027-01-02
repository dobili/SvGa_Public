/**
 * Knie und Füße einer Sitzenden von der Seite gehören unter die Tischplatte.
 *
 * Warum (Befund des Autors, 2.1.2027): Nova stellte am Clubtisch die Füße auf die Tischplatte. Der Tisch
 * bekommt dafür ein beschnittenes Doppel seines Bilds über den Beinen (wie der Vordergrund der Stühle,
 * vordergrund.ts); Hände und Rumpf bleiben davor.
 *
 * Rolle im Gesamtbild: figurensitz.ts ruft legeTischplatten nach dem Setzen und
 * nimmTischplattenWeg beim Aufstehen.
 * Abhängigkeiten: sitzgesaess.ts (Maße des Sitzbilds), vordergrund.ts (gemerkte Möbelbilder).
 */
import type Phaser from "phaser";
import { sitzmassImSprite } from "./sitzgesaess";
import type { Sitzlage, Umriss } from "./sitzplatz";
import { sichtbarImSprite } from "./sitzumriss";
import type { Richtung } from "./szene";
import {
  legeAusschnitt,
  moebelbilder,
  VORDERGRUND_ABSTAND,
  zerstoere,
  type Moebelbild,
} from "./vordergrund";

/** So viele Zeilen über dem Gesäß beginnt das Knie im Sitzbild (Oberkante des Oberschenkels). */
const KNIEHOEHE = 3;
/** Arten im Katalog, deren Platte Knie und Füße verdeckt. */
const TISCHARTEN: readonly string[] = ["tisch", "schreibtisch"];
/** Datenschlüssel am Sprite: die Doppel der Tischplatten über seinen Beinen. */
const PLATTEN = "tischplatten";

/**
 * Unterschenkel im Rahmen des Sitzbilds: von der Kniekehle nach vorn, vom Knie bis zur Sohle, nur so weit,
 * wie das Bild deckt (`sichtbar`).
 * Beispiel: sichtbar 8 bis 25 und 1 bis 31, Blick rechts, Kniekehle 18, Gesäß 26 → x 18, y 23, 7 × 8.
 */
export function beinrahmen(
  sichtbar: Umriss,
  mass: { readonly gesaess: number; readonly knie: number },
  richtung: Richtung,
): Umriss {
  const y = Math.max(sichtbar.y, mass.gesaess - KNIEHOEHE);
  const hoehe = sichtbar.y + sichtbar.hoehe - y;
  const rechts = sichtbar.x + sichtbar.breite;
  if (richtung === "rechts") return { x: mass.knie, y, breite: rechts - mass.knie, hoehe };
  return { x: sichtbar.x, y, breite: mass.knie - sichtbar.x, hoehe };
}

/**
 * Überschneidung zweier Rechtecke der Karte, umgerechnet in den Rahmen des zweiten (Möbelbild), oder
 * null. Gespiegelte Bilder zählen von rechts (Phaser beschneidet vor dem Spiegeln).
 * Beispiel: Beine 10, 10, 8 × 6 und Tisch 14, 0, 32 × 32 (Rahmen 32 breit) → x 0, y 10, 4 × 6.
 */
export function ausschnittImRahmen(
  beine: Umriss,
  tisch: Umriss,
  rahmenbreite: number,
  gespiegelt: boolean,
): Umriss | null {
  const links = Math.max(beine.x, tisch.x);
  const rechts = Math.min(beine.x + beine.breite, tisch.x + tisch.breite);
  const oben = Math.max(beine.y, tisch.y);
  const unten = Math.min(beine.y + beine.hoehe, tisch.y + tisch.hoehe);
  if (rechts <= links || unten <= oben) return null;
  const dichte = rahmenbreite / tisch.breite;
  const breite = (rechts - links) * dichte;
  const x = (links - tisch.x) * dichte;
  return {
    x: gespiegelt ? rahmenbreite - x - breite : x,
    y: (oben - tisch.y) * dichte,
    breite,
    hoehe: (unten - oben) * dichte,
  };
}

/** Entfernt die Doppel der Tischplatten (Aufstehen, neues Setzen). */
export function nimmTischplattenWeg(sprite: Phaser.GameObjects.Sprite): void {
  const bilder = sprite.getData(PLATTEN) as unknown;
  if (!Array.isArray(bilder)) return;
  bilder.forEach(zerstoere);
  sprite.setData(PLATTEN, undefined);
}

/** Lage eines Möbelbilds auf der Karte. */
function lageVon({ bild }: Moebelbild): Umriss {
  const { x, y, width, height } = bild.getBounds();
  return { x, y, breite: width, hoehe: height };
}

/** Liegt die Mitte von `a` auf `b`? Beispiel: das Brett auf dem Clubtisch → ja. */
function liegtAuf(a: Umriss, b: Umriss): boolean {
  const [x, y] = [a.x + a.breite / 2, a.y + a.hoehe / 2];
  return x >= b.x && x <= b.x + b.breite && y >= b.y && y <= b.y + b.hoehe;
}

/**
 * Die Möbelbilder, die die Beine verdecken: jeder Tisch, den sie schneiden, und alles, was auf ihm liegt
 * (Brett, Teller), in der Reihenfolge ihrer Tiefe. Gedrehte Bilder bleiben, wie sie sind.
 */
function verdeckende(szene: Phaser.Scene, beine: Umriss): Moebelbild[] {
  const schneidet = (m: Moebelbild) =>
    ausschnittImRahmen(beine, lageVon(m), m.bild.frame.width, m.bild.flipX) !== null;
  const tische = moebelbilder(szene, TISCHARTEN).filter(schneidet);
  const auflagen = moebelbilder(szene).filter(
    (m) =>
      schneidet(m) &&
      tische.some((t) => m.bild.depth > t.bild.depth && liegtAuf(lageVon(m), lageVon(t))),
  );
  return [...tische, ...auflagen.sort((a, b) => a.bild.depth - b.bild.depth)].filter(
    (m, i, alle) => m.bild.angle === 0 && alle.indexOf(m) === i,
  );
}

/**
 * Legt jede Tischplatte über Knie und Füße einer Sitzenden von der Seite. Der Sprite sitzt schon an
 * seinem Platz (Ursprung gesetzt).
 * Sonderfall: von vorn, von hinten, am Boden, ohne Sitzbild oder ohne Tisch in der Nähe geschieht nichts.
 */
export function legeTischplatten(
  sprite: Phaser.GameObjects.Sprite,
  richtung: Richtung,
  lage?: Sitzlage | null,
): void {
  nimmTischplattenWeg(sprite);
  if (lage?.vorn === undefined || lage.amBoden || !sprite.scene) return;
  const { gesaess, knie } = sitzmassImSprite(sprite, richtung);
  if (gesaess === null || knie === null) return;
  const sichtbar = sichtbarImSprite(sprite);
  if (!sichtbar) return;
  const rahmen = beinrahmen(sichtbar, { gesaess, knie }, richtung);
  const { width, height } = sprite.frame;
  const beine = {
    x: sprite.x + (rahmen.x - sprite.originX * width) * sprite.scaleX,
    y: sprite.y + (rahmen.y - sprite.originY * height) * sprite.scaleY,
    breite: rahmen.breite * sprite.scaleX,
    hoehe: rahmen.hoehe * sprite.scaleY,
  };
  const tiefe = lage.tiefe + VORDERGRUND_ABSTAND;
  const platten = verdeckende(sprite.scene, beine)
    .map((m) => {
      const teil = ausschnittImRahmen(beine, lageVon(m), m.bild.frame.width, m.bild.flipX);
      return legeAusschnitt(m, teil, tiefe);
    })
    .filter((platte) => platte !== null);
  if (platten.length > 0) sprite.setData(PLATTEN, platten);
}
