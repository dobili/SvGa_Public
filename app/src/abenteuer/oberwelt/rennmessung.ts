/**
 * Messhaken für Gehen und Rennen (Befund des Autors 9.12.2026: „Auf dem Weg nach Ironwood mit Juno
 * nutzt die Heldin die Gehanimationen beim Rennen“): schreibt in jedem Bild Animation, Rahmen und
 * Tempo des Helden und der Begleiter nach `window.__rennSpur`.
 *
 * Warum: Welche Bilder laufen, sieht man nur im Spiel; der Lauf tests/durchlauf/rennprobe.spec.ts
 * stellt Joystick klein und groß, Umschalttaste und Tippen nach und vergleicht Animation und Rahmen
 * mit der Gangart. Zu jeder Animation steht ihr erster Rahmen im Bogen dabei: Rennbilder beginnen
 * bei RENN_BEGINN (figurbilder.ts), Gehbilder bei 24.
 * Nur gelesen, nie geschrieben; läuft nur, wenn der Lauf `window.__rennMessung = true` setzt.
 * Abhängigkeiten: Phaser.
 */
import Phaser from "phaser";

/** Bild einer Figur in einem Bild der Spur. */
export interface Rennbild {
  readonly name: string;
  /** Schlüssel der Animation („heldfigur:renn:rechts“), leer im Stand. */
  readonly anim: string;
  /** Erster Rahmen der Animation im Bogen (Gehen 24…, Rennen 120…), -1 ohne Animation. */
  readonly erster: number;
  readonly rahmen: string;
  readonly x: number;
  readonly y: number;
}

/** Ein Bild der Spur: Zeit (ms) und die Figuren. */
export interface Rennspurbild {
  readonly t: number;
  readonly figuren: readonly Rennbild[];
}

/** Höchstens so viele Bilder (zwei Minuten bei 60 Bildern je Sekunde). */
const HOECHSTENS = 7200;

type Fenster = { __rennMessung?: boolean; __rennSpur?: Rennspurbild[] };

/** Bild einer Figur. */
function bildVon(name: string, s: Phaser.GameObjects.Sprite): Rennbild {
  const anim = s.anims.isPlaying ? (s.anims.currentAnim ?? null) : null;
  const erster = anim?.frames[0]?.textureFrame;
  return {
    name,
    anim: anim?.key ?? "",
    erster: anim ? Number(erster) : -1,
    rahmen: String(s.frame.name),
    x: s.x,
    y: s.y,
  };
}

/** Schaltet den Haken ein, wenn der Lauf es verlangt; sonst geschieht nichts. */
export function richteRennmessungEin(
  z: { readonly szene: Phaser.Scene; readonly held: Phaser.GameObjects.Sprite } | null,
): void {
  const fenster = globalThis as Fenster;
  if (!z || fenster.__rennMessung !== true) return;
  z.szene.events.on(Phaser.Scenes.Events.UPDATE, (zeit: number) => {
    const spur = (fenster.__rennSpur ??= []);
    if (spur.length >= HOECHSTENS) spur.shift();
    const gefolge = z.szene.children.list.flatMap((k) =>
      k instanceof Phaser.GameObjects.Sprite && k.name.startsWith("gefolge:")
        ? [bildVon(k.name.slice("gefolge:".length), k)]
        : [],
    );
    spur.push({ t: zeit, figuren: [bildVon("held", z.held), ...gefolge] });
  });
}
