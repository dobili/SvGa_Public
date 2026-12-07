/**
 * Messhaken geführter Wege für Playwright (Spieltest P7, 7.12.2026): schreibt in jedem Bild Lage
 * und Bild des Helden (Rahmen, Animation) und der Begleiter nach `window.__gehwegSpur`.
 *
 * Warum: Der Befund „Blick flackert links/rechts, der Held hängt, überlappt die Begleiterin“ (Bus in
 * Cedar Creek) ist im Bild zu sehen, nicht in den Daten. Der Lauf
 * tests/durchlauf/gehwegprobe.spec.ts zählt aus der Spur Bildwechsel (Richtungswechsel), Stillstand
 * und Nähe zur Begleiterin, vorher und nachher.
 * Nur gelesen, nie geschrieben; läuft nur, wenn der Lauf `window.__gehwegMessung = true` setzt.
 * Abhängigkeiten: Phaser.
 */
import Phaser from "phaser";

/** Ein Bild der Spur: Zeit (ms), Punkt und Bild des Helden, Punkte der Begleiter. */
export interface Spurbild {
  readonly t: number;
  readonly x: number;
  readonly y: number;
  readonly bild: string;
  readonly gefolge: readonly { readonly x: number; readonly y: number }[];
  /** Mitten fester Körper (Statisten, Tiere, Figuren) näher als NAH_PX am Helden. */
  readonly koerper: readonly { readonly x: number; readonly y: number }[];
}

/** Körper so nah (Pixel) am Helden schreibt die Spur mit. */
const NAH_PX = 24;

/** Höchstens so viele Bilder (eine Minute bei 60 Bildern je Sekunde). */
const HOECHSTENS = 3600;

type Fenster = { __gehwegMessung?: boolean; __gehwegSpur?: Spurbild[] };

/** Schaltet den Haken ein, wenn der Lauf es verlangt; sonst geschieht nichts. */
export function richteGehwegmessungEin(
  z: { readonly szene: Phaser.Scene; readonly held: Phaser.GameObjects.Sprite } | null,
): void {
  const fenster = globalThis as Fenster;
  if (!z || fenster.__gehwegMessung !== true) return;
  z.szene.events.on(Phaser.Scenes.Events.UPDATE, (zeit: number) => {
    const spur = (fenster.__gehwegSpur ??= []);
    if (spur.length >= HOECHSTENS) spur.shift();
    const h = z.held;
    const bild = `${h.anims.currentAnim?.key ?? ""}:${String(h.frame.name)}`;
    const gefolge = z.szene.children.list.flatMap((k) =>
      k instanceof Phaser.GameObjects.Sprite && k.name.startsWith("gefolge:")
        ? [{ x: k.x, y: k.y }]
        : [],
    );
    const koerper = z.szene.children.list.flatMap((k) => {
      const b = (k as Phaser.GameObjects.GameObject & { body?: unknown }).body;
      if (!(b instanceof Phaser.Physics.Arcade.StaticBody) || !b.enable) return [];
      const nah = Math.abs(b.center.x - h.x) < NAH_PX && Math.abs(b.center.y - h.y) < NAH_PX;
      return nah && b.width < NAH_PX ? [{ x: b.center.x, y: b.center.y }] : [];
    });
    spur.push({ t: zeit, x: h.x, y: h.y, bild, gefolge, koerper });
  });
}
