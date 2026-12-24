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
 * Innen endet er an den Wänden seines Raums (scheinmaske.ts, Kartenfotos 1.12.2026: In der
 * Bibliothek schien die Lampe durch die Wand ins Nachbarzimmer): Diese Lampen bekommen eine
 * eigene Textur, aus der die dunklen Kacheln ausgeschnitten sind, einmal beim Aufbau der Karte;
 * beim Verlassen der Karte werden sie freigegeben.
 * Lichtkegel durchs Fenster (Art „licht“, Möbelbilder) verblassen im selben Maß, wie der Schein
 * zunimmt (Befund 1.12.2026: nachts lag auf dem Dachboden noch Sonnenlicht auf dem Boden).
 * Der Schein offener Feuer schwankt leicht (23.12.2026, feuerloop.ts), über die Farbe, damit das
 * weiche Ein- und Ausblenden der Deckkraft unberührt bleibt.
 * Rolle im Gesamtbild: Teil von toenungsschicht.ts; die Stärke steht als reine Logik in
 * lampenscheinstaerke.ts (getestet in lampenscheinstaerke.test.ts). Abhängigkeiten: Phaser,
 * lichtquellen.ts, lampenscheinstaerke.ts, scheinmaske.ts, vordergrund.ts (gemerkte Möbelbilder).
 * Beispiel: Pinewood um 19 Uhr (Licht 0xc49ca8, Stärke etwa 0,35) → Lagerfeuer mit Schein zu
 * etwa drei Vierteln; um 23 Uhr (Nachtschleier) → voll.
 */
import Phaser from "phaser";
import { feuerversatz, glutstaerke } from "./feuerloop";
import type { Lichtquelle } from "./lichtquellen";
import { dunkleRechtecke, type Wandkarte } from "./scheinmaske";
import { wenigerBewegung } from "./teilchen";
import { moebelbilderDerArt } from "./vordergrund";

/** Deckkraft des Scheins bei voller Stärke (warm addiert, sonst wird Weiß zu grell). */
export const SCHEIN_DECKKRAFT = 0.42;
/** Farbe des Scheins: warmes Lampenlicht. */
const WARM = 0xffb468;
/** Schlüssel der Texturen, je Halbmesser in Kartenpixeln eine. */
const TEXTUR = "lampenschein";
/** Bis zu diesem Anteil des Halbmessers fällt der Schein schnell, danach weich aus. */
const KERN = 0.35;
/** Dauer des Ein- und Ausblendens (wie das Tageslicht, toenungsschicht.ts). */
export const UMBLENDEN_MS = 2000;
/** Art der Lichtkegel durchs Fenster (lichtquellen.ts): verblassen mit dem Tageslicht. */
const LICHTKEGEL = "licht";

/** Laufende Nummer der Texturen mit Maske (eigene je Lampe und Karte). */
let nummer = 0;

/** Die Scheine einer Karte: ein Bild je Lichtquelle, gemeinsam ein- und ausgeblendet. */
export class Lampenschein {
  private bilder: Phaser.GameObjects.Image[] = [];
  private zuletzt = -1;
  /** Texturen mit Maske dieser Karte (scheinmaske.ts), beim Ersetzen und Verlassen entfernt. */
  private maskiert: string[] = [];
  /** Lichtkegel durchs Fenster und ihre Deckkraft am Tag. */
  /** Scheine offener Feuer mit ihrem Zeitversatz. */
  private feuer: { bild: Phaser.GameObjects.Image; versatz: number }[] = [];
  private kegel: { bild: Phaser.GameObjects.Image; tag: number }[] = [];

  constructor(
    private readonly szene: Phaser.Scene,
    private readonly tiefe: number,
  ) {
    const flackere = (zeit: number) => this.flackere(zeit);
    if (!wenigerBewegung()) szene.events.on("update", flackere);
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      szene.events.off("update", flackere);
      this.entferneMasken();
    });
  }

  /**
   * Lichtquellen der Karte (lichtquellen.ts) und ihre Größe in Pixeln; vorhandene Scheine werden
   * ersetzt. Tageslicht durchs Fenster scheint abends nicht (lichtquellen.ts, `tageslicht`).
   * Mit Wänden (innen, scheinmaske.ts) endet jeder Schein an der Wand seines Raums.
   */
  setzeLampen(
    liste: readonly Lichtquelle[],
    breite: number,
    hoehe: number,
    waende: Wandkarte | null = null,
  ): void {
    for (const bild of this.bilder) bild.destroy();
    this.entferneMasken();
    const lampen = liste.filter((l) => !l.tageslicht);
    this.bilder = lampen.map((l) => this.schein(l, breite, hoehe, waende));
    this.feuer = lampen.flatMap((l, i) => {
      const bild = this.bilder[i];
      return l.flackert && bild ? [{ bild, versatz: feuerversatz(l.x, l.y) }] : [];
    });
    this.kegel = moebelbilderDerArt(this.szene, LICHTKEGEL).map((bild) => ({
      bild,
      tag: bild.alpha,
    }));
    this.zuletzt = -1;
  }

  /** Der Schein offener Feuer schwankt, solange er zu sehen ist. */
  private flackere(zeit: number): void {
    for (const { bild, versatz } of this.feuer)
      if (bild.alpha > 0) bild.setTint(gedimmt(WARM, glutstaerke(zeit + versatz)));
  }

  /** Ein Schein: linke obere Ecke auf ganzen Pixeln, am Kartenrand abgeschnitten. */
  private schein(
    l: Lichtquelle,
    breite: number,
    hoehe: number,
    waende: Wandkarte | null,
  ): Phaser.GameObjects.Image {
    const r = Math.round(l.halbmesser);
    const [x0, y0] = [Math.round(l.x) - r, Math.round(l.y) - r];
    const links = Math.max(0, -x0);
    const oben = Math.max(0, -y0);
    const rechts = Math.min(2 * r, breite - x0);
    const unten = Math.min(2 * r, hoehe - y0);
    const dunkel = waende ? dunkleRechtecke(l, waende) : [];
    const textur = dunkel.length > 0 ? this.maskierteTextur(r, dunkel) : this.textur(r);
    return this.szene.add
      .image(x0, y0, textur)
      .setOrigin(0, 0)
      .setCrop(links, oben, Math.max(0, rechts - links), Math.max(0, unten - oben))
      .setTint(WARM)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(this.tiefe)
      .setAlpha(0);
  }

  /**
   * Stärke 0 bis 1 (lampenscheinStaerke); sofort beim Betreten der Karte, sonst weich. Die
   * Lichtkegel durchs Fenster verblassen im selben Maß (nachts kein Sonnenlicht auf dem Dachboden).
   */
  zeige(staerke: number, sofort: boolean): void {
    if (staerke === this.zuletzt) return;
    this.zuletzt = staerke;
    const alpha = staerke * SCHEIN_DECKKRAFT;
    const ziele: [Phaser.GameObjects.Image, number][] = [
      ...this.bilder.map((b): [Phaser.GameObjects.Image, number] => [b, alpha]),
      ...this.kegel.map((k): [Phaser.GameObjects.Image, number] => [k.bild, k.tag * (1 - staerke)]),
    ];
    for (const [bild, ziel] of ziele) {
      this.szene.tweens.killTweensOf(bild);
      if (sofort) bild.setAlpha(ziel);
      else this.szene.tweens.add({ targets: bild, alpha: ziel, duration: UMBLENDEN_MS });
    }
  }

  /** Eigene Textur einer Lampe: der Fleck ohne die dunklen Kacheln, Wandfläche schwächer (scheinmaske.ts). */
  private maskierteTextur(r: number, dunkel: ReturnType<typeof dunkleRechtecke>): string {
    const schluessel = `${TEXTUR}:maske:${nummer++}`;
    const textur = this.szene.textures.createCanvas(schluessel, 2 * r, 2 * r);
    const ctx = textur?.getContext();
    if (!textur || !ctx) return this.textur(r);
    maleFleck(ctx, r);
    ctx.globalCompositeOperation = "destination-out"; // nimmt Schein weg, je nach Rest
    for (const d of dunkel) {
      ctx.fillStyle = `rgba(0, 0, 0, ${1 - d.rest})`;
      ctx.fillRect(d.x, d.y, d.breite, d.hoehe);
    }
    textur.refresh();
    textur.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.maskiert.push(schluessel);
    return schluessel;
  }

  /** Texturen mit Maske freigeben (neue Lampen oder Karte verlassen). */
  private entferneMasken(): void {
    for (const schluessel of this.maskiert) {
      if (this.szene.textures.exists(schluessel)) this.szene.textures.remove(schluessel);
    }
    this.maskiert = [];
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
    maleFleck(ctx, r);
    textur.refresh();
    textur.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return schluessel;
  }
}

/** Die Farbe mit einem Anteil ihrer Helligkeit. Beispiel: 0xffb468 mit 0,5 → 0x7f5a34. */
function gedimmt(farbe: number, anteil: number): number {
  const kanal = (stelle: number) => Math.floor(((farbe >> stelle) & 0xff) * anteil) << stelle;
  return kanal(16) | kanal(8) | kanal(0);
}

/** Weißer Fleck 2r × 2r: zur Mitte voll, nach außen weich auslaufend. */
function maleFleck(ctx: CanvasRenderingContext2D, r: number): void {
  const verlauf = ctx.createRadialGradient(r, r, 0, r, r, r);
  verlauf.addColorStop(0, "rgba(255, 255, 255, 1)");
  verlauf.addColorStop(KERN, "rgba(255, 255, 255, 0.55)");
  verlauf.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = verlauf;
  ctx.fillRect(0, 0, 2 * r, 2 * r);
}
