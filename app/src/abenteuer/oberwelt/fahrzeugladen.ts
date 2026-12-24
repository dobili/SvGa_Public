/**
 * Lädt die Bögen der Fahrzeuge in die Texturen der Szene (verkehrsschicht.ts): nur, was noch fehlt.
 * Rolle im Gesamtbild: ausgelagert aus verkehrsschicht.ts; die Adressen kommen aus fahrzeugbogen.ts.
 * Abhängigkeiten: Phaser, fahrzeugbogen.ts (Typ).
 */
import Phaser from "phaser";
import type { Fahrzeugbild } from "./fahrzeugbogen";

/** Ist die Szene schon beendet (Karte verlassen, Spiel abgebaut)? Dann gibt es ihren Lader nicht mehr. */
const beendet = (szene: Phaser.Scene): boolean =>
  szene.sys.settings.status >= Phaser.Scenes.SHUTDOWN;

/**
 * Lädt alle Bögen als Spritesheets und ruft danach `fertig` (sofort, wenn schon alle da sind).
 * Eingaben: Szene, Bögen je Bildteil, Texturschlüssel je Teil.
 * Beispiel: Karte mit Bus und Pkw nach einer Karte mit demselben Bus → nur der Pkw wird geladen.
 * Sonderfall: Die Adressen kommen erst nach einer Weile aus dem Paket; ist die Szene bis dahin
 * beendet, geschieht nichts (vorher eine Ausnahme bei schnellem Kartenwechsel, 24.12.2026).
 */
export function ladeBoegenInSzene(
  szene: Phaser.Scene,
  boegen: Readonly<Record<string, Fahrzeugbild>>,
  schluessel: (teil: string) => string,
  fertig: () => void,
): void {
  if (beendet(szene)) return;
  const neu = Object.entries(boegen).filter(([t]) => !szene.textures.exists(schluessel(t)));
  for (const [teil, b] of neu) {
    const groesse = { frameWidth: b.angabe.zelle, frameHeight: b.angabe.zelle };
    szene.load.spritesheet(schluessel(teil), b.adresse, groesse);
  }
  if (neu.length === 0) return fertig();
  szene.load.once(Phaser.Loader.Events.COMPLETE, fertig);
  szene.load.start();
}
