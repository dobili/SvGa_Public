/**
 * Höhenfaktor der Sitz- und Bodenbilder (Befund B14 des Autors, 18.12.2026: Juno saß im Finale am
 * Boden und überragte den stehenden Helden).
 *
 * Warum: PixelLab füllt auch die Zustandsbilder (Schneidersitz, Stuhl) ganz aus; Junos Bodenbild ist
 * höher als ihr Standbild. pipeline/abenteuer/zustandshoehen.py misst das und schreibt je Figur einen
 * Faktor nach figurhoehen.json (Feld `zustaende`). Seit 25.12.2026 (Befund des Autors: Kopf der
 * Sitzenden zu klein) kürzt pipeline/abenteuer/sitzrumpf.py stattdessen den Rumpf im Bild; Faktoren
 * gibt es nur noch von Hand, wo PixelLab einen Zustand kleiner gezeichnet hat. Hier wird er beim Setzen angewendet, der Fuß bleibt auf seinem
 * Punkt; beim Aufstehen nimmt die Figur ihren Maßstab zurück.
 * Rolle im Gesamtbild: figurbogen.ts liest die Faktoren je Adresse, figurbilder.ts merkt sie je
 * Texturschlüssel, figurensitz.ts wendet sie an. Ohne Import von Phaser zur Laufzeit.
 * Abhängigkeiten: figurhoehen.json.
 */
import type Phaser from "phaser";
import figurhoehen from "./figurhoehen.json";

/** Zustände mit eigenem Faktor. */
export type Sitzzustand = "sitzboden" | "sitzstuhl";
/** Faktoren einer Figur je Zustand (fehlt: 1). */
export type Zustandsfaktoren = Readonly<Partial<Record<Sitzzustand, number>>>;

const NACH_NAME: Readonly<Record<string, Zustandsfaktoren>> = figurhoehen.zustaende;
/** Faktoren je Texturschlüssel (nur Bögen mit Faktor). */
const jeSchluessel = new Map<string, Zustandsfaktoren>();
/** Datenschlüssel am Sprite: der zuletzt angewendete Faktor. */
const ANGEWENDET = "zustandsfaktor";
/** Rahmen ab dieser Breite sind PixelLab-Bögen; ihre Füße stehen zwei Pixel über dem Rand. */
const GROSS_RAHMEN = 32;
const GROSS_FUSSRAND = 2;

/** Faktoren eines Bogens nach Namen. Beispiel: „okafor“ → { sitzstuhl: 1,125 }; unbekannt → undefined. */
export function zustandsfaktorenNachName(name: string): Zustandsfaktoren | undefined {
  return NACH_NAME[name];
}

/** Merkt die Faktoren eines geladenen Bogens unter seinem Texturschlüssel (figurbilder.ts). */
export function merkeZustandsfaktoren(schluessel: string, faktoren?: Zustandsfaktoren): void {
  if (faktoren) jeSchluessel.set(schluessel, faktoren);
  else jeSchluessel.delete(schluessel);
}

/** Faktor eines Texturschlüssels für einen Zustand, sonst 1. */
export function zustandsfaktor(schluessel: string, zustand: Sitzzustand): number {
  return jeSchluessel.get(schluessel)?.[zustand] ?? 1;
}

/** Zeile der Füße im Rahmen (wie figurbilder.ts): LimeZu am Rand, PixelLab zwei Pixel darüber. */
export function fusszeile(sprite: Phaser.GameObjects.Sprite): number {
  const { width, height } = sprite.frame;
  return width >= GROSS_RAHMEN ? height - GROSS_FUSSRAND : height;
}

/**
 * Skaliert eine aufgestellte Figur auf den Faktor ihres Zustands (null: zurück auf ihren Maßstab).
 * Der Abstand der Füße vom Ursprung bleibt in Kartenpixeln gleich, also bleiben sie auf dem Punkt.
 * Ein früher angewendeter Faktor wird erst zurückgenommen, darum ist zweimaliges Setzen harmlos.
 * Beispiel: Okafor auf dem Stuhl, Maßstab 2/3 → 2/3 × 1,125, Füße unverändert.
 */
export function skaliereFuerZustand(
  sprite: Phaser.GameObjects.Sprite,
  zustand: Sitzzustand | null,
): void {
  const vorher = Number(sprite.getData(ANGEWENDET) ?? 1);
  const neu = zustand ? zustandsfaktor(sprite.texture?.key ?? "", zustand) : 1;
  if (neu === vorher) return;
  const verhaeltnis = neu / vorher;
  const hoehe = sprite.frame.height;
  const fuss = fusszeile(sprite) - sprite.originY * hoehe;
  sprite.setScale(sprite.scaleX * verhaeltnis, sprite.scaleY * verhaeltnis);
  sprite.setOrigin(sprite.originX, (fusszeile(sprite) - fuss / verhaeltnis) / hoehe);
  sprite.setData(ANGEWENDET, neu === 1 ? undefined : neu);
}

/** Vergisst den angewendeten Faktor, nachdem der Maßstab neu gesetzt wurde (fussUrsprungY). */
export function vergissZustandsfaktor(sprite: Phaser.GameObjects.Sprite): void {
  if (sprite.getData(ANGEWENDET) !== undefined) sprite.setData(ANGEWENDET, undefined);
}
