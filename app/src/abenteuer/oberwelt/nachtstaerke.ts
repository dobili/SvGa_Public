/**
 * Wie stark nachts gerade alles leuchtet (0: Tag, 1: Nacht), je Szene, weich geblendet: eine Quelle
 * für Lichter außerhalb der Tönungsschicht (Scheinwerfer der Fahrzeuge, 24.12.2026).
 *
 * Rolle im Gesamtbild: toenungsschicht.ts setzt sie mit derselben Stärke wie den Lampenschein der
 * Laternen (lampenscheinstaerke.ts), scheinwerfer.ts liest sie je Bild. Abhängigkeiten: Phaser (Typ).
 * Beispiel: 17 Uhr → 0,2; 23 Uhr → 1; dunkler Stollen → 0 (dort leuchtet die Lichtkarte).
 */
import type Phaser from "phaser";

interface Stand {
  staerke: number;
  ziel: number;
}

const jeSzene = new WeakMap<Phaser.Scene, Stand>();

/** Setzt die Stärke; `dauer` 0 sofort (Betreten der Karte), sonst über so viele Millisekunden. */
export function setzeNachtstaerke(szene: Phaser.Scene, ziel: number, dauer: number): void {
  const stand = jeSzene.get(szene) ?? { staerke: 0, ziel: 0 };
  jeSzene.set(szene, stand);
  if (stand.ziel === ziel) return;
  stand.ziel = ziel;
  szene.tweens.killTweensOf(stand);
  if (dauer === 0) stand.staerke = ziel;
  else szene.tweens.add({ targets: stand, staerke: ziel, duration: dauer });
}

/** Die Stärke jetzt, 0 vor dem ersten Setzen. */
export const nachtstaerke = (szene: Phaser.Scene): number => jeSzene.get(szene)?.staerke ?? 0;
