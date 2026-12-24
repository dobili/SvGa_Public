/**
 * Fahrzeuge ohne Bogen (Paket ohne gekaufte Fahrzeugbögen, Tests in CI): das Möbelbild gleichen
 * Namens aus der Karte, gespiegelt nach Blick, sonst ein Platzhalterrechteck.
 * Warum eine eigene Datei (21.12.2026): verkehrsschicht.ts wuchs mit den Körpern je Wagen über die
 * Grenze von 400 Zeilen; dieser Weg ist selten und für sich verständlich.
 * Abhängigkeiten: Phaser, moebel.ts (Typ), verkehr.ts (FAHRZEUGLAENGE), verkehrsroute.ts (Typ).
 */
import type Phaser from "phaser";
import type { Moebel } from "./moebel";
import { FAHRZEUGLAENGE, type Fahrzeug } from "./verkehr";
import { ersatzgrundriss, fahrzeugtiefe } from "./fahrzeuggrundriss";
import type { Lage } from "./verkehrsroute";

/** Platzhalter: Textur und Farbe, bis ein Bild da ist. */
const PLATZHALTER = "verkehr:platzhalter";
const PLATZHALTER_FARBE = 0x8a3b2e;
const SENKRECHT_GRAD = 90;

/** Fährt das Fahrzeug nach rechts (auch schräg)? */
const nachRechts = (l: Lage) => l.richtung.toLowerCase().includes("rechts");
/** Fährt es senkrecht (oben oder unten)? */
const senkrecht = (l: Lage) => l.richtung === "oben" || l.richtung === "unten";

/**
 * Blick des Katalogbildes (moebel.json `blick`: links, rechts, oben, unten). Ohne Angabe „links“:
 * So sind die Autos im Katalog gezeichnet (rvAutoBlau, Foto 11.12.2026: Rücklichter rechts).
 */
export function bildblick(m: Moebel | undefined): string {
  const angabe: { readonly blick?: unknown } = m?.angabe ?? {};
  return typeof angabe.blick === "string" ? angabe.blick : "links";
}

/** Länge in Feldern nach dem Katalogbild (seitlich die Breite, sonst die Höhe). */
export function kataloglaenge(m: Moebel | undefined, kachel: number): number {
  if (!m) return FAHRZEUGLAENGE;
  const seitlich = bildblick(m) !== "oben" && bildblick(m) !== "unten";
  return Math.max(1, (seitlich ? m.angabe.breite : m.angabe.hoehe) / kachel);
}

/** Legt die Platzhaltertextur an, wenn es sie noch nicht gibt. */
export function erzeugePlatzhalter(szene: Phaser.Scene, kachel: number): void {
  if (szene.textures.exists(PLATZHALTER)) return;
  const g = szene.make.graphics({}, false);
  g.fillStyle(PLATZHALTER_FARBE).fillRect(0, 0, FAHRZEUGLAENGE * kachel, kachel);
  g.generateTexture(PLATZHALTER, FAHRZEUGLAENGE * kachel, kachel);
  g.destroy();
}

/** Neues Bild eines Fahrzeugs: Katalogbild auf das Katalogmaß gebracht, sonst der Platzhalter. */
export function katalogbild(
  szene: Phaser.Scene,
  moebel: readonly Moebel[],
  f: Fahrzeug,
): Phaser.GameObjects.Image {
  const m = moebel.find((x) => x.name === f.bild);
  const mitBild = m !== undefined && szene.textures.exists(m.schluessel);
  const bild = mitBild
    ? szene.add.image(0, 0, m.schluessel, m.rahmen ? m.name : undefined)
    : szene.add.image(0, 0, PLATZHALTER);
  bild.setOrigin(0.5, 1);
  // Bögen sind feiner als das Spielraster (feinbild.ts): auf das Katalogmaß bringen.
  if (mitBild) bild.setDisplaySize(m.angabe.breite, m.angabe.hoehe);
  return bild;
}

/**
 * Katalogbild (gespiegelt nach Blick) oder Platzhalter auf der Fußlinie der Lage; Tiefe aus dem
 * Ersatzgrundriss über die Länge wie bei den Bögen (fahrzeugtiefe, Befund des Autors 22.12.2026).
 */
export function zeigeKatalogbild(
  bild: Phaser.GameObjects.Image,
  m: Moebel | undefined,
  l: Lage,
  kachel: number,
  alpha: number,
  laenge: number,
): void {
  const fuss = (l.y + 1) * kachel;
  bild
    .setPosition((l.x + 0.5) * kachel, fuss)
    .setDepth(fahrzeugtiefe(ersatzgrundriss(l, laenge, kachel)))
    .setAlpha(alpha);
  const blick = bildblick(m);
  const gespiegelt = blick === "links" ? nachRechts(l) : blick === "rechts" && !nachRechts(l);
  bild.setFlipX(gespiegelt && !senkrecht(l));
  if (bild.texture.key === PLATZHALTER) bild.setAngle(senkrecht(l) ? SENKRECHT_GRAD : 0);
}

/** Lage, Tiefe, Sichtbarkeit und Textur eines Fahrzeugbilds (Probe verkehrsfoto.spec.ts). */
export function bildlage(b: Phaser.GameObjects.Image): object {
  return {
    ...{ x: b.x, y: b.y, tiefe: b.depth, sichtbar: b.visible, alpha: b.alpha },
    ...{ textur: b.texture.key, rahmen: b.frame.name, breite: b.displayWidth },
  };
}
