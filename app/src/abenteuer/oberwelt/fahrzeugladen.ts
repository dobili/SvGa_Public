/**
 * Lädt die Bögen der Fahrzeuge in die Texturen der Szene (verkehrsschicht.ts): nur, was noch fehlt.
 * Rolle im Gesamtbild: ausgelagert aus verkehrsschicht.ts; die Adressen kommen aus fahrzeugbogen.ts.
 * Abhängigkeiten: Phaser, fahrzeugbogen.ts (Typ).
 */
import Phaser from "phaser";
import type { Fahrzeugbild } from "./fahrzeugbogen";

/**
 * Lädt alle Bögen als Spritesheets und ruft danach `fertig` (sofort, wenn schon alle da sind).
 * Eingaben: Szene, Bögen je Bildteil, Texturschlüssel je Teil.
 * Beispiel: Karte mit Bus und Pkw nach einer Karte mit demselben Bus → nur der Pkw wird geladen.
 */
export function ladeBoegenInSzene(
  szene: Phaser.Scene,
  boegen: Readonly<Record<string, Fahrzeugbild>>,
  schluessel: (teil: string) => string,
  fertig: () => void,
): void {
  const neu = Object.entries(boegen).filter(([t]) => !szene.textures.exists(schluessel(t)));
  for (const [teil, b] of neu) {
    const groesse = { frameWidth: b.angabe.zelle, frameHeight: b.angabe.zelle };
    szene.load.spritesheet(schluessel(teil), b.adresse, groesse);
  }
  if (neu.length === 0) return fertig();
  szene.load.once(Phaser.Loader.Events.COMPLETE, fertig);
  szene.load.start();
}
