/**
 * Flammen leuchten nachts: Der Nachtschleier liegt über der ganzen Karte und machte auch das Feuer
 * blass und grau (Fund des Hauptchats, 24.12.2026). Das Feuer ist die Lichtquelle und soll der
 * hellste Fleck sein; Steinring, Ofen und Kamin bleiben dunkel.
 *
 * Wie: Zu jedem Feuer ein kleines Bild über Schleier und Lampenschein, nur aus den Flammenpixeln
 * des Möbelbildes (Bereich je Möbel in FLAMMEN, dazu die Farbe). Was in der Karte vor dem Feuer
 * steht (Figuren, Bäume), wird daraus ausgeschnitten und verdeckt es weiter. Gezeichnet wird nur
 * nachts, im Bild und wenn sich etwas geändert hat. Das Möbelbild bleibt unverändert, deshalb
 * leuchten auch Feuer ohne Bildfolge und bei „Bewegung reduzieren“.
 * Rolle im Gesamtbild: Teil von toenungsschicht.ts, dieselbe Stärke wie der Lampenschein.
 * Abhängigkeiten: Phaser, durchblickschicht.ts (gemerkte Möbelbilder), feinbild.ts, lampenschein.ts.
 * Beispiel: Pinewood Camp um 23 Uhr: Die Flamme ist so hell wie mittags, der Ring dunkel.
 */
import Phaser from "phaser";
import { durchblickDer, type Gemerkt } from "./durchblickschicht";
import { feinheit } from "./feinbild";
import { UMBLENDEN_MS } from "./lampenschein";

/** Wo im Möbelbild die Flamme liegt (Spielpixel): links, oben, rechts, unten (ausschließlich). */
type Bereich = readonly [links: number, oben: number, rechts: number, unten: number];

export const FLAMMEN: Readonly<Record<string, Bereich>> = {
  pw7Feuerstelle: [18, 11, 31, 29],
  cp7Feuerstelle: [18, 11, 31, 29],
  pwLagerfeuer: [0, 0, 16, 26],
  sc7Kamin: [11, 36, 37, 57],
  es7Ofen: [11, 30, 21, 37],
  ld11Kanonenofen: [4, 30, 12, 39],
};

/** Ab diesen Farbwerten ist ein Pixel Flamme: viel Rot und deutlich weniger Blau … */
const ROT_AB = 200;
const ROT_UEBER_BLAU = 90;
/** … oder der fast weiße Kern. */
const KERN_AB = 215;

/** Schlüssel der Texturen, laufend je Feuer. */
const TEXTUR = "feuerglut";
let nummer = 0;

/** Bild mit den Daten eines Zuschnitts (Phaser führt ihn nur intern). */
type Kartenbild = Phaser.GameObjects.Image & {
  readonly _crop?: { readonly x: number; readonly y: number; width: number; height: number };
};

/** Ein Feuer mit seinem Leuchtbild. */
interface Glut {
  readonly moebel: Gemerkt;
  readonly bereich: Bereich;
  readonly fein: number;
  readonly leinwand: Phaser.Textures.CanvasTexture;
  readonly bild: Phaser.GameObjects.Image;
  /** Was zuletzt gezeichnet wurde (Bildnummer der Flamme, Lage der Verdeckenden). */
  stand: string;
}

/** Gehört ein Pixel zur Flamme? Beispiel: (255, 140, 20) → ja; Stein (120, 110, 100) → nein. */
export function istFlamme(rot: number, gruen: number, blau: number): boolean {
  if (rot >= ROT_AB && rot - blau >= ROT_UEBER_BLAU && rot >= gruen) return true;
  return rot >= KERN_AB && gruen >= KERN_AB;
}

/** Die leuchtenden Flammen einer Karte. */
export class Feuerglut {
  private readonly feuer: Glut[] = [];
  private readonly eigene = new Set<Phaser.GameObjects.GameObject>();
  private staerke = 0;
  private ziel = 0;

  /** `tiefe`: über Schleier und Lampenschein; `grenze`: Ab dieser Tiefe steht nichts mehr in der Karte. */
  constructor(
    private readonly szene: Phaser.Scene,
    tiefe: number,
    private readonly grenze: number,
  ) {
    for (const eintrag of durchblickDer(szene)?.gemerkte() ?? []) this.nimm(eintrag, tiefe);
    if (this.feuer.length === 0) return;
    const schritt = () => this.schritt();
    szene.events.on(Phaser.Scenes.Events.POST_UPDATE, schritt);
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      szene.events.off(Phaser.Scenes.Events.POST_UPDATE, schritt);
      for (const f of this.feuer) szene.textures.remove(f.leinwand.key);
    });
  }

  /** Stärke 0 (Tag) bis 1 (Nacht); `sofort` beim Betreten der Karte, sonst weich. */
  zeige(staerke: number, sofort: boolean): void {
    if (staerke === this.ziel) return;
    this.ziel = staerke;
    this.szene.tweens.killTweensOf(this);
    if (sofort) this.staerke = staerke;
    else this.szene.tweens.add({ targets: this, staerke, duration: UMBLENDEN_MS });
  }

  /** Legt das Leuchtbild zu einem Feuer an; gedrehte und beschnittene Möbel bleiben ohne. */
  private nimm(eintrag: Gemerkt, tiefe: number): void {
    const { moebel, bild } = eintrag;
    const bereich = FLAMMEN[moebel.name];
    if (!bereich || moebel.form) return;
    this.eigene.add(bild);
    if (this.feuer.some((f) => f.moebel.moebel === moebel)) return; // je Feuer einmal
    const fein = feinheit(moebel.angabe);
    const [links, oben, rechts, unten] = bereich;
    const schluessel = `${TEXTUR}:${nummer++}`;
    const [b, h] = [(rechts - links) * fein, (unten - oben) * fein];
    const leinwand = this.szene.textures.createCanvas(schluessel, b, h);
    if (!leinwand) return;
    leinwand.setFilter(Phaser.Textures.FilterMode.NEAREST);
    const glut = this.szene.add
      .image(moebel.x + links, moebel.y + oben, schluessel)
      .setOrigin(0, 0)
      .setScale(1 / fein)
      .setDepth(tiefe)
      .setAlpha(0);
    durchblickDer(this.szene)?.begleite(glut);
    this.feuer.push({ moebel: eintrag, bereich, fein, leinwand, bild: glut, stand: "" });
  }

  /** Jedes Bild: Deckkraft nachführen und bei einer Änderung neu zeichnen. */
  private schritt(): void {
    const sicht = this.szene.cameras.main.worldView;
    for (const f of this.feuer) {
      const { bild, grund } = f.moebel;
      const flaeche = f.bild.getBounds();
      const zuSehen =
        this.staerke > 0 && bild.active && Phaser.Geom.Rectangle.Overlaps(sicht, flaeche);
      f.bild.setAlpha(zuSehen ? this.staerke * (bild.alpha / (grund || 1)) : 0);
      if (!zuSehen) continue;
      const davor = this.davor(bild.depth, flaeche);
      const stand = [bild, ...davor].map(lageVon).join("|");
      if (stand === f.stand) continue;
      f.stand = stand;
      zeichne(f, davor);
    }
  }

  /** Alles in der Karte, was vor dem Feuer steht und seine Flamme berührt. */
  private davor(tiefe: number, flaeche: Phaser.Geom.Rectangle): Kartenbild[] {
    return this.szene.children.list.filter((o): o is Kartenbild => {
      if (!(o instanceof Phaser.GameObjects.Image || o instanceof Phaser.GameObjects.Sprite))
        return false;
      if (o.depth <= tiefe || o.depth >= this.grenze || !o.visible || o.alpha === 0) return false;
      if (o.scrollFactorX !== 1 || o.blendMode !== Phaser.BlendModes.NORMAL) return false;
      return !this.eigene.has(o) && Phaser.Geom.Rectangle.Overlaps(o.getBounds(), flaeche);
    });
  }
}

/** Kennzeichen von Bild, Lage und Deckkraft: Bleibt es gleich, muss nicht neu gezeichnet werden. */
function lageVon(b: Kartenbild): string {
  return [b.texture.key, b.frame.name, b.x, b.y, b.alpha, b.scaleX, b.flipX].join(",");
}

/** Zeichnet die Flammenpixel des aktuellen Möbelbildes und schneidet aus, was davor steht. */
function zeichne({ moebel, bereich, fein, leinwand }: Glut, davor: readonly Kartenbild[]): void {
  const ctx = leinwand.getContext();
  const { width, height } = leinwand;
  const [links, oben] = bereich;
  const rahmen = moebel.bild.frame;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);
  const [x, y] = [rahmen.cutX + links * fein, rahmen.cutY + oben * fein];
  ctx.drawImage(quelle(moebel.bild), x, y, width, height, 0, 0, width, height);
  const pixel = ctx.getImageData(0, 0, width, height);
  const d = pixel.data;
  for (let i = 0; i < d.length; i += 4)
    if (!istFlamme(d[i] ?? 0, d[i + 1] ?? 0, d[i + 2] ?? 0)) d[i + 3] = 0;
  ctx.putImageData(pixel, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  for (const bild of davor) {
    const { x: ecke, y: kante } = { x: moebel.moebel.x + links, y: moebel.moebel.y + oben };
    ctx.setTransform(fein, 0, 0, fein, -ecke * fein, -kante * fein);
    stanze(ctx, bild);
  }
  leinwand.refresh();
}

/** Nimmt die Pixel eines Kartenbildes weg, in seiner Lage, Drehung, Spiegelung und Deckkraft. */
function stanze(ctx: CanvasRenderingContext2D, bild: Kartenbild): void {
  const { frame } = bild;
  const m = bild.getWorldTransformMatrix();
  ctx.transform(m.a, m.b, m.c, m.d, m.tx, m.ty);
  ctx.translate(-bild.displayOriginX, -bild.displayOriginY);
  if (bild.flipX) {
    ctx.translate(frame.realWidth, 0);
    ctx.scale(-1, 1);
  }
  const schnitt = bild.isCropped && bild._crop;
  const [x, y] = schnitt ? [schnitt.x, schnitt.y] : [0, 0];
  const breite = schnitt ? schnitt.width : frame.cutWidth;
  const hoehe = schnitt ? schnitt.height : frame.cutHeight;
  if (breite <= 0 || hoehe <= 0) return;
  ctx.globalAlpha = bild.alpha;
  const [zx, zy] = [frame.x + x, frame.y + y];
  ctx.drawImage(quelle(bild), frame.cutX + x, frame.cutY + y, breite, hoehe, zx, zy, breite, hoehe);
}

/** Die Bildquelle einer Textur (Datei oder Leinwand; umgefärbte Bilder sind Leinwände). */
function quelle(bild: Phaser.GameObjects.Image): CanvasImageSource {
  return bild.frame.source.image as CanvasImageSource;
}
