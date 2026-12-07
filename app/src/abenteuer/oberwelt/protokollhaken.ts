/**
 * Protokollhaken der Szene für den Spieler-Durchlauf (Auftrag Spieltest P1, 7.12.2026): schreibt
 * etwa fünfmal je Sekunde, welche Figuren im Kameraausschnitt stehen (Name, Fußkachel,
 * Blickrichtung), als JSON an die Leinwand (`data-protokoll-figuren`).
 *
 * Warum: Aus dem Durchlauf sollen Szenenkarten entstehen (pipeline/abenteuer, Werkzeug
 * `szenenkarten`); ein Modell prüft darauf, ob Sprecher und Anwesende zum Bild passen
 * (MENSCHLICHES_AUGE B11, B12, G1). Von außen ist die Leinwand sonst nur ein Bild.
 * Nur gelesen, nie geschrieben: Der Haken ändert nichts am Spiel. Er läuft nur, wenn der
 * Durchlauf `window.__protokollAn = true` setzt; im echten Spiel kostet er nichts.
 * Abhängigkeiten: Phaser, heldkoerper.ts (fusskachel), zuwendungsschicht.ts (BLICK).
 */
import Phaser from "phaser";
import { BILD_JE_RICHTUNG } from "./figurbilder";
import { fusskachel } from "./heldkoerper";
import { BLICK } from "./zuwendungsschicht";

/** So selten schreibt der Haken (ms): genug für ein Foto je Dialogzeile. */
const TAKT_MS = 200;

/** Eine Figur im Ausschnitt. */
export interface Protokollfigur {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  /** Blickrichtung (oben, unten, links, rechts) oder leer, wenn die Szene sie nicht kennt. */
  readonly blick: string;
}

/** Zugang, den der Haken braucht (die Szene gibt ihn her). */
export interface Haken {
  readonly szene: Phaser.Scene;
  readonly held: Phaser.GameObjects.Sprite;
  readonly kachel: number;
}

/** Ob der Durchlauf den Haken eingeschaltet hat. */
function eingeschaltet(): boolean {
  return (globalThis as { __protokollAn?: boolean }).__protokollAn === true;
}

/**
 * Blickrichtung des Helden aus seinem Bild (ohne private Felder der Szene): läuft eine Animation
 * „<bogen>:lauf:<richtung>“, gilt deren Richtung (auch Schrägen), sonst das Standbild.
 * Beispiel: Standbild 3 → „oben“; Animation „held:lauf:linksOben“ → „linksOben“.
 */
export function heldBlick(held: Phaser.GameObjects.Sprite): string {
  const anim = held.anims.isPlaying ? held.anims.currentAnim?.key : undefined;
  const lauf = anim?.split(":lauf:")[1];
  if (lauf) return lauf;
  const bild = Number(held.frame.name);
  return Object.entries(BILD_JE_RICHTUNG).find(([, i]) => i === bild)?.[0] ?? "";
}

/**
 * Figuren im Kameraausschnitt (ohne Gefolge-Präfix, Held als „held“).
 * Sonderfall: unsichtbare oder durchsichtige Sprites zählen nicht (Auftritte „in der Tür“).
 * Beispiel: Held auf (5, 11) und Mae auf (6, 11) → [{held 5,11 unten}, {mae 6,11 links}].
 */
export function figurenImAusschnitt(h: Haken): Protokollfigur[] {
  const ansicht = h.szene.cameras.main.worldView;
  const liste: Protokollfigur[] = [
    { name: "held", ...fusskachel(h.held, h.kachel), blick: heldBlick(h.held) },
  ];
  for (const kind of h.szene.children.list) {
    if (!(kind instanceof Phaser.GameObjects.Sprite) || kind === h.held) continue;
    if (!kind.name || !kind.visible || kind.alpha <= 0) continue;
    if (!Phaser.Geom.Rectangle.Contains(ansicht, kind.x, kind.y)) continue;
    const blick = kind.getData(BLICK);
    liste.push({
      name: kind.name,
      ...fusskachel(kind, h.kachel),
      blick: typeof blick === "string" ? blick : "",
    });
  }
  return liste;
}

/** Schaltet den Haken ein, wenn der Durchlauf es verlangt; sonst geschieht nichts. */
export function richteProtokollhakenEin(h: Haken | null): void {
  if (!h || !eingeschaltet()) return;
  let seit = 0;
  h.szene.events.on(Phaser.Scenes.Events.UPDATE, (_zeit: number, delta: number) => {
    seit += delta;
    if (seit < TAKT_MS) return;
    seit = 0;
    h.szene.game.canvas?.setAttribute(
      "data-protokoll-figuren",
      JSON.stringify(figurenImAusschnitt(h)),
    );
  });
}
