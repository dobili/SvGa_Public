/**
 * Ein- und Aussteigen am Zug mit einem Schritt (Wunsch des Autors 19.12.2026, Port Delacroix: „Den
 * Helden einfach an einer Stelle in den Zug laufen und verschwinden lassen, da aufgrund der
 * Perspektive die Türen des Zugs eh nicht sichtbar sind.“).
 *
 * Warum: Bisher blendete, wer einstieg, an seinem Platz auf dem Bahnsteig aus; wer ausstieg, tauchte
 * dort auf. Jetzt geht er beim Einsteigen einen Schritt vom Türfeld zum Wagen hin und blendet dabei
 * aus, beim Aussteigen kommt er aus dem Wagen auf das Türfeld und blendet dabei ein. Gilt für Züge
 * (Route der Art „zug“): Ihre Tür liegt seitlich zum Bahnsteig und ist von oben nicht zu sehen.
 * Busse und Autos bleiben, wie sie sind.
 * Rolle im Gesamtbild: Hilfe für fahrzeugregie.ts; die Richtung rechnet fahrzeugauftrag.ts
 * (schrittInsFahrzeug). Abhängigkeiten: Phaser.
 */
import Phaser from "phaser";
import type { Feld } from "./belebung";

/** Dauer des Schritts mit Blende (ms): etwas länger als ein Schritt, damit man ihn sieht. */
const SCHRITT_MS = 600;

/** Steigt mit Schritt in den Zug (`ein`) oder aus ihm heraus; die Figur blendet dabei aus oder ein. */
export function zugschritt(
  szene: Phaser.Scene,
  figur: Phaser.GameObjects.Sprite,
  schritt: Feld,
  kachel: number,
  ein: boolean,
  istHeld = false,
): Promise<void> {
  const dx = schritt.x * kachel;
  const dy = schritt.y * kachel;
  szene.tweens.killTweensOf(figur);
  if (!ein) figur.setPosition(figur.x + dx, figur.y + dy).setAlpha(0);
  const ziel = ein
    ? { x: figur.x + dx, y: figur.y + dy, alpha: 0 }
    : { x: figur.x - dx, y: figur.y - dy, alpha: 1 };
  // Unsichtbare Figuren stehen nicht im Weg, sichtbare sperren wieder (wie figurblende.ts). Der Held
  // behält seinen Körper: Bleibt er ohne Reise auf der Karte, liefe er sonst durch Wände.
  const figurkoerper = figur instanceof Phaser.Physics.Arcade.Sprite ? figur.body : null;
  const koerper = istHeld ? null : figurkoerper;
  if (koerper && ein) koerper.enable = false;
  return new Promise((fertig) => {
    szene.tweens.add({
      targets: figur,
      ...ziel,
      duration: SCHRITT_MS,
      onComplete: () => {
        if (koerper && !ein) koerper.enable = true;
        fertig();
      },
    });
  });
}
