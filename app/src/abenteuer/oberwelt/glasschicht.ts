/**
 * Fensterscheiben nach der Tageszeit: eine zweite Lage genau auf den Glasflächen eines
 * Möbelbildes. Innen wird der Himmel hinter dem Fenster nachts dunkelblau (Befund 22.12.2026: auf
 * dem Dachboden der Whitlocks stand um 23 Uhr blauer Himmel im runden Fenster).
 *
 * Wie: Zu jedem Möbel, dessen Glas in fensterglas.json steht (Zeilen aus Spalten, gemessen am
 * Bild), ein Bild mit nur diesen Pixeln, deckungsgleich mit dem Möbel und in der Zeichenfolge
 * direkt darüber, in derselben Tiefe: Figuren davor bleiben davor, das Möbelbild bleibt
 * unverändert. Blendet der Durchblick das Möbel, blendet die Scheibe mit. Tagsüber hat die Scheibe
 * Deckkraft 0 und wird nicht gezeichnet.
 * Dunkel wird durch Malnehmen: Aus dem hellen Himmel wird Nachtblau, das Laub davor wird dunkel,
 * die Lichtstreifen im Glas bleiben ganz schwach zu sehen.
 * Rolle im Gesamtbild: Teil von toenungsschicht.ts, dieselbe Stärke wie der Lampenschein
 * (lampenscheinstaerke.ts). Abhängigkeiten: Phaser, durchblickschicht.ts (gemerkte Möbelbilder).
 * Beispiel: Dachboden Maple Falls, 12 Uhr → Himmel blau; 23 Uhr → Nachthimmel.
 */
import Phaser from "phaser";
import { durchblickDer, type Gemerkt } from "./durchblickschicht";
import glasdaten from "./fensterglas.json" with { type: "json" };
import { glaszeilen, staerkeSchritt, type Glaszeile } from "./glasflaeche";

/** Glasflächen je Möbel: Zeile, erste Spalte, Spalte nach der letzten (Bildpixel). */
const INNEN = glasdaten.innen as unknown as Readonly<Record<string, readonly Glaszeile[]>>;
/** Farbe zum Malnehmen: Himmelblau (0x96c4e8) wird Nachtblau wie im Bild „Fenster bei Nacht“. */
const NACHTGLAS = 0x35_38_58;
/** Schlüssel der Texturen, je Möbel und Zuschnitt eine. */
const TEXTUR = "glas";

/** Eine Scheibe und das Möbelbild darunter. */
interface Scheibe {
  readonly glas: Phaser.GameObjects.Image;
  readonly moebel: Gemerkt;
}

/** Die Scheiben einer Karte, gemeinsam weich ein- und ausgeblendet. */
export class Glasschicht {
  private readonly scheiben: Scheibe[] = [];
  private staerke = 0;
  private ziel = 0;

  constructor(private readonly szene: Phaser.Scene) {
    for (const eintrag of durchblickDer(szene)?.gemerkte() ?? []) {
      const zeilen = INNEN[eintrag.moebel.name];
      if (zeilen) this.scheiben.push({ glas: this.scheibe(eintrag, zeilen), moebel: eintrag });
    }
    if (this.scheiben.length === 0) return;
    const schritt = (_zeit: number, delta: number) => this.schritt(delta);
    szene.events.on(Phaser.Scenes.Events.POST_UPDATE, schritt);
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      szene.events.off(Phaser.Scenes.Events.POST_UPDATE, schritt);
    });
  }

  /** Stärke 0 (Tag) bis 1 (Nacht); `sofort` beim Betreten der Karte, sonst weich. */
  zeige(staerke: number, sofort: boolean): void {
    this.ziel = staerke;
    if (sofort) this.staerke = staerke;
    this.schritt(0);
  }

  /** Jedes Bild: weiter zum Ziel; die Scheibe folgt der Deckkraft ihres Möbels (Durchblick). */
  private schritt(deltaMs: number): void {
    this.staerke = staerkeSchritt(this.staerke, this.ziel, deltaMs);
    for (const { glas, moebel } of this.scheiben) {
      const alpha = this.staerke * (moebel.bild.alpha / (moebel.grund || 1));
      if (glas.alpha !== alpha) glas.setAlpha(alpha);
    }
  }

  /** Das Bild einer Scheibe: Lage, Form, Zuschnitt und Tiefe wie das Möbelbild, direkt darüber. */
  private scheibe({ moebel, bild, zuschnitt }: Gemerkt, zeilen: readonly Glaszeile[]) {
    const glas = this.szene.add
      .image(bild.x, bild.y, this.textur(moebel, bild, zeilen))
      .setOrigin(bild.originX, bild.originY)
      .setScale(bild.scaleX, bild.scaleY)
      .setAngle(bild.angle)
      .setFlip(bild.flipX, bild.flipY)
      .setDepth(bild.depth)
      .setTint(NACHTGLAS)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setAlpha(0);
    if (zuschnitt) glas.setCrop(zuschnitt.x, zuschnitt.y, zuschnitt.breite, zuschnitt.hoehe);
    this.szene.children.moveAbove(glas, bild);
    return glas;
  }

  /** Weiße Glaspixel so groß wie der Rahmen des Möbelbildes (mit Zuschnitt aus dem Editor). */
  private textur(
    m: Gemerkt["moebel"],
    bild: Phaser.GameObjects.Image,
    zeilen: readonly Glaszeile[],
  ): string {
    const [links = 0, oben = 0] = m.form?.zuschnitt ?? [];
    const schluessel = `${TEXTUR}:${m.name}:${links},${oben}`;
    if (this.szene.textures.exists(schluessel)) return schluessel;
    const { cutWidth: breite, cutHeight: hoehe } = bild.frame;
    const textur = this.szene.textures.createCanvas(schluessel, breite, hoehe);
    const ctx = textur?.getContext();
    if (!textur || !ctx) return schluessel;
    ctx.fillStyle = "#ffffff";
    for (const r of glaszeilen(zeilen, links, oben)) ctx.fillRect(r.x, r.y, r.breite, 1);
    textur.refresh();
    textur.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return schluessel;
  }
}
