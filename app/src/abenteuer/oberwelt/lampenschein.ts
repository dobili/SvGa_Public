/**
 * Lampenschein am Abend und in der Nacht: Laternen, Lampen, Kerzen und Feuer geben einen warmen
 * Schein, sobald das Tageslicht nachlässt (Abendfotos aller Karten, 1.12.2026: Abends war jede
 * Karte nur gleichmäßig gedunkelt; das Lagerfeuer in Pinewood, die Straßenlaternen in Maple Falls
 * und die Stehlampen der Wohnzimmer blieben so dunkel wie die Wand daneben).
 *
 * Wie: Je Lichtquelle (lichtquellen.ts, dieselbe Liste wie die Grubenlampen dunkler Karten) ein
 * weicher runder Fleck, warm eingefärbt und mit dem Bild addiert (Mischung „addieren“), über dem
 * Schleier des Tageslichts (tageslicht.ts, toenungsschicht.ts). Seine Deckkraft folgt der Stärke
 * des Lichts: mittags nichts, ab dem späten Nachmittag langsam mehr, nachts voll. Innenräume
 * dunkeln nur wenig (Licht durchs Fenster), deshalb dort eine eigene, kürzere Skala.
 * Dunkle Karten (Tönung „dunkel“) zeigen ihre Lampen schon über die Lichtkarte (lichtkarte.ts):
 * dort bleibt der Schein aus. Leistung: höchstens MEHR_NICHT Bilder, eine Textur je Halbmesser,
 * kein Zeichnen je Bild.
 * Pixelgenau: Die Textur hat ein Texel je Kartenpixel und wird nicht gestreckt (Filter „nächster“,
 * ganze Lage), so bleibt der Schein im Raster der Pixelgrafik; er endet am Kartenrand
 * (Zuschnitt), damit kein Licht neben die Karte fällt (Selbstprüfung der Kartenfotos).
 * Rolle im Gesamtbild: Teil von toenungsschicht.ts; die Stärke steht als reine Logik in
 * lampenscheinstaerke.ts (getestet in lampenscheinstaerke.test.ts). Abhängigkeiten: Phaser,
 * lichtquellen.ts, lampenscheinstaerke.ts.
 * Beispiel: Pinewood um 19 Uhr (Licht 0xc49ca8, Stärke etwa 0,35) → Lagerfeuer mit Schein zu
 * etwa drei Vierteln; um 23 Uhr (Nachtschleier) → voll.
 */
import Phaser from "phaser";
import type { Lichtquelle } from "./lichtquellen";

/** Deckkraft des Scheins bei voller Stärke (warm addiert, sonst wird Weiß zu grell). */
export const SCHEIN_DECKKRAFT = 0.42;
/** Farbe des Scheins: warmes Lampenlicht. */
const WARM = 0xffb468;
/** Schlüssel der Texturen, je Halbmesser in Kartenpixeln eine. */
const TEXTUR = "lampenschein";
/** Bis zu diesem Anteil des Halbmessers fällt der Schein schnell, danach weich aus. */
const KERN = 0.35;
/** Dauer des Ein- und Ausblendens (wie das Tageslicht, toenungsschicht.ts). */
const UMBLENDEN_MS = 2000;

/** Die Scheine einer Karte: ein Bild je Lichtquelle, gemeinsam ein- und ausgeblendet. */
export class Lampenschein {
  private bilder: Phaser.GameObjects.Image[] = [];
  private zuletzt = -1;

  constructor(
    private readonly szene: Phaser.Scene,
    private readonly tiefe: number,
  ) {}

  /**
   * Lichtquellen der Karte (lichtquellen.ts) und ihre Größe in Pixeln; vorhandene Scheine werden
   * ersetzt. Tageslicht durchs Fenster scheint abends nicht (lichtquellen.ts, `tageslicht`).
   */
  setzeLampen(liste: readonly Lichtquelle[], breite: number, hoehe: number): void {
    for (const bild of this.bilder) bild.destroy();
    this.bilder = liste.filter((l) => !l.tageslicht).map((l) => this.schein(l, breite, hoehe));
    this.zuletzt = -1;
  }

  /** Ein Schein: linke obere Ecke auf ganzen Pixeln, am Kartenrand abgeschnitten. */
  private schein(l: Lichtquelle, breite: number, hoehe: number): Phaser.GameObjects.Image {
    const r = Math.round(l.halbmesser);
    const [x0, y0] = [Math.round(l.x) - r, Math.round(l.y) - r];
    const links = Math.max(0, -x0);
    const oben = Math.max(0, -y0);
    const rechts = Math.min(2 * r, breite - x0);
    const unten = Math.min(2 * r, hoehe - y0);
    return this.szene.add
      .image(x0, y0, this.textur(r))
      .setOrigin(0, 0)
      .setCrop(links, oben, Math.max(0, rechts - links), Math.max(0, unten - oben))
      .setTint(WARM)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(this.tiefe)
      .setAlpha(0);
  }

  /** Stärke 0 bis 1 (lampenscheinStaerke); sofort beim Betreten der Karte, sonst weich. */
  zeige(staerke: number, sofort: boolean): void {
    if (staerke === this.zuletzt || this.bilder.length === 0) return;
    this.zuletzt = staerke;
    const alpha = staerke * SCHEIN_DECKKRAFT;
    this.szene.tweens.killTweensOf(this.bilder);
    if (sofort) {
      for (const bild of this.bilder) bild.setAlpha(alpha);
      return;
    }
    this.szene.tweens.add({ targets: this.bilder, alpha, duration: UMBLENDEN_MS });
  }

  /**
   * Textur zum Halbmesser r (Kartenpixel): weißer Fleck, zur Mitte voll, nach außen weich
   * auslaufend, 2r × 2r Texel, ohne Glätten beim Vergrößern.
   */
  private textur(r: number): string {
    const schluessel = `${TEXTUR}:${r}`;
    if (this.szene.textures.exists(schluessel)) return schluessel;
    const textur = this.szene.textures.createCanvas(schluessel, 2 * r, 2 * r);
    const ctx = textur?.getContext();
    if (!textur || !ctx) return schluessel;
    const verlauf = ctx.createRadialGradient(r, r, 0, r, r, r);
    verlauf.addColorStop(0, "rgba(255, 255, 255, 1)");
    verlauf.addColorStop(KERN, "rgba(255, 255, 255, 0.55)");
    verlauf.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = verlauf;
    ctx.fillRect(0, 0, 2 * r, 2 * r);
    textur.refresh();
    textur.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return schluessel;
  }
}
