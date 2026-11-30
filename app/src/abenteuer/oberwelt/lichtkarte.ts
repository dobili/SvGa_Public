/**
 * Dunkelheit mit Lichtquellen (Befund der Sichtprüfung, 30.11.2026): Auf dunklen Karten geben
 * Grubenlampen, Laternen, Kerzen und Feuer einen weichen warmen Lichtkreis; dazu leuchtet der
 * Held wie bisher (mit Laterne vier Felder weit). Man sieht den Stollen so in Abschnitten.
 *
 * Wie: Ein Grundbild in Kartengröße (Canvas, einmal gezeichnet) ist schwarz mit weichen Löchern
 * an den Lampen und einem leichten warmen Schimmer darin. Darüber liegt eine Render-Textur, die
 * das Grundbild trägt und das Licht des Helden herausradiert. Warum so: Zwei übereinander gelegte
 * Dunkelheiten (Lampen und Held getrennt) würden sich nur verstärken; Licht muss Dunkelheit
 * wegnehmen. Die Lampen stehen still und kosten nach dem Aufbau nichts mehr.
 * Leistung: Neu zusammengesetzt wird nur, wenn der Held einen ganzen Pixel weiter steht, und dann
 * nur zwei Bilder (Grundbild und Lichtfleck) in die Textur, kein Canvas, kein Hochladen.
 * Rolle im Gesamtbild: Teil von toenungsschicht.ts (Tönung „dunkel“ mit Lichtquellen); die Lage
 * der Lichter kommt aus lichtquellen.ts. Abhängigkeiten: Phaser, lichtquellen.ts, toenung.ts.
 */
import Phaser from "phaser";
import type { Lichtquelle } from "./lichtquellen";
import { DUNKEL_DECKKRAFT } from "./toenung";

/** Weicher Rand des Lichtkreises um den Helden (wie in toenungsschicht.ts). */
const WEICHER_RAND_HELD = 0.35;
/** Lampenlicht: bis zu diesem Anteil des Halbmessers fast voll, dann weich auslaufend. */
const LAMPE_KERN = 0.25;
const LAMPE_MITTE = 0.6;
/** Restdunkel im Kern und in der Mitte des Lampenlichts (0 ganz hell, 1 dunkel wie außen). */
const LAMPE_KERN_DUNKEL = 0.05;
const LAMPE_MITTE_DUNKEL = 0.35;
/** Warmer Schimmer im Lampenlicht: Farbe und Deckkraft in der Mitte. */
const WARM = "255, 150, 60";
const WARM_DECKKRAFT = 0.22;

/** Laufende Nummer der Texturen, damit zwei Szenen sich nicht in die Quere kommen. */
let nummer = 0;

/** Eingaben der Lichtkarte: Lichter, Kartengröße mit Rand, Lichtkreis des Helden. */
export interface Lichtkartenangabe {
  readonly lichter: readonly Lichtquelle[];
  readonly breite: number;
  readonly hoehe: number;
  /** Rand um die Karte in Pixeln, der auch dunkel ist (Kamera zeigt über den Kartenrand). */
  readonly rand: number;
  /** Halbmesser des Heldenlichts in Pixeln. */
  readonly heldHalbmesser: number;
  readonly tiefe: number;
}

export class Lichtkarte {
  readonly bild: Phaser.GameObjects.RenderTexture;
  private readonly grund: string;
  private readonly fleck: string;
  private zuletzt = "";

  constructor(
    private readonly szene: Phaser.Scene,
    private readonly angabe: Lichtkartenangabe,
  ) {
    nummer += 1;
    this.grund = `lichtgrund:${nummer}`;
    this.fleck = `lichtfleck:${nummer}`;
    const { breite, hoehe, rand } = angabe;
    zeichneGrund(szene, this.grund, angabe);
    zeichneFleck(szene, this.fleck, angabe.heldHalbmesser);
    this.bild = szene.add
      .renderTexture(-rand, -rand, breite + 2 * rand, hoehe + 2 * rand)
      .setOrigin(0, 0)
      .setDepth(angabe.tiefe);
    this.bild.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    // Bis der Held zum ersten Mal gemeldet wird: nur das Grundbild (kein heller erster Augenblick).
    this.bild.stamp(this.grund, undefined, 0, 0, { originX: 0, originY: 0 }).render();
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.entferneTexturen());
  }

  /**
   * Der Held steht bei (x, y) in Kartenpixeln: Grundbild neu auflegen, sein Licht herausradieren.
   * Sonderfall: gleicher ganzer Pixel wie zuletzt → nichts zu tun.
   */
  folge(x: number, y: number): void {
    const stelle = `${Math.round(x)},${Math.round(y)}`;
    if (stelle === this.zuletzt) return;
    this.zuletzt = stelle;
    const { rand } = this.angabe;
    this.bild
      .clear()
      .stamp(this.grund, undefined, 0, 0, { originX: 0, originY: 0 })
      .erase(this.fleck, Math.round(x) + rand, Math.round(y) + rand)
      .render();
  }

  /** Abbauen samt Texturen. */
  zerstoere(): void {
    this.bild.destroy();
    this.entferneTexturen();
  }

  private entferneTexturen(): void {
    for (const schluessel of [this.grund, this.fleck]) {
      if (this.szene.textures.exists(schluessel)) this.szene.textures.remove(schluessel);
    }
  }
}

/** Grundbild: Dunkelheit über Karte und Rand, mit weichen warmen Löchern an den Lampen. */
function zeichneGrund(szene: Phaser.Scene, schluessel: string, angabe: Lichtkartenangabe): void {
  const { breite, hoehe, rand } = angabe;
  const textur = szene.textures.createCanvas(schluessel, breite + 2 * rand, hoehe + 2 * rand);
  const ctx = textur?.getContext();
  if (!textur || !ctx) throw new Error(`Lichtkarte: Canvas ${schluessel} nicht angelegt`);
  ctx.fillStyle = `rgba(0, 0, 0, ${DUNKEL_DECKKRAFT})`;
  ctx.fillRect(0, 0, textur.width, textur.height);
  for (const licht of angabe.lichter) {
    const x = licht.x + rand;
    const y = licht.y + rand;
    const loch = ctx.createRadialGradient(x, y, 0, x, y, licht.halbmesser);
    loch.addColorStop(0, "rgba(0, 0, 0, 1)");
    loch.addColorStop(LAMPE_KERN, `rgba(0, 0, 0, ${1 - LAMPE_KERN_DUNKEL})`);
    loch.addColorStop(LAMPE_MITTE, `rgba(0, 0, 0, ${1 - LAMPE_MITTE_DUNKEL})`);
    loch.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = loch;
    ctx.fillRect(
      x - licht.halbmesser,
      y - licht.halbmesser,
      2 * licht.halbmesser,
      2 * licht.halbmesser,
    );
    const schimmer = ctx.createRadialGradient(x, y, 0, x, y, licht.halbmesser);
    schimmer.addColorStop(0, `rgba(${WARM}, ${WARM_DECKKRAFT})`);
    schimmer.addColorStop(1, `rgba(${WARM}, 0)`);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = schimmer;
    ctx.fillRect(
      x - licht.halbmesser,
      y - licht.halbmesser,
      2 * licht.halbmesser,
      2 * licht.halbmesser,
    );
  }
  textur.refresh();
}

/** Lichtfleck des Helden: voll in der Mitte, weich zum Rand (zum Herausradieren). */
function zeichneFleck(szene: Phaser.Scene, schluessel: string, halbmesser: number): void {
  const seite = Math.max(1, Math.ceil(2 * halbmesser));
  const textur = szene.textures.createCanvas(schluessel, seite, seite);
  const ctx = textur?.getContext();
  if (!textur || !ctx) throw new Error(`Lichtkarte: Canvas ${schluessel} nicht angelegt`);
  const mitte = seite / 2;
  const verlauf = ctx.createRadialGradient(
    mitte,
    mitte,
    halbmesser * (1 - WEICHER_RAND_HELD),
    mitte,
    mitte,
    halbmesser,
  );
  verlauf.addColorStop(0, "rgba(255, 255, 255, 1)");
  verlauf.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = verlauf;
  ctx.fillRect(0, 0, seite, seite);
  textur.refresh();
}
