/**
 * Fensterscheiben nach der Tageszeit: eine zweite Lage genau auf den Glasflächen eines
 * Möbelbildes. Innen wird der Himmel hinter dem Fenster nachts dunkelblau (Befund 22.12.2026: auf
 * dem Dachboden der Whitlocks stand um 23 Uhr blauer Himmel im runden Fenster). Außen leuchten
 * abends die Fenster, hinter denen jemand wach ist (22.12.2026, fensterwache.ts; die Häuser
 * stehen in fensterglas.json).
 *
 * Wie: Zu jedem Möbel, dessen Glas in fensterglas.json steht (Zeilen aus Spalten, gemessen am
 * Bild), ein Bild mit nur diesen Pixeln, deckungsgleich mit dem Möbel und in der Zeichenfolge
 * direkt darüber, in derselben Tiefe: Figuren davor bleiben davor, das Möbelbild bleibt
 * unverändert. Öffnet der Durchblick ein Loch im Möbel, hat die Scheibe dasselbe. Tagsüber hat die Scheibe
 * Deckkraft 0 und wird nicht gezeichnet.
 * Dasselbe gilt für freien Himmel auf einer Innenkarte: Wolkenmeer und Gipfel vor der Plattform der
 * Bergstation blieben nachts taghell neben dunklen Fenstern (23.12.2026); die Halle bleibt hell.
 * Dunkel wird durch Malnehmen: Aus dem hellen Himmel wird Nachtblau, das Laub davor wird dunkel,
 * die Lichtstreifen im Glas bleiben ganz schwach zu sehen. Leuchtende Scheiben sind warm gelb und
 * liegen unter dem Nachtschleier; heller macht sie ein weicher Schein darüber (lampenschein.ts),
 * der wie bei den Laternen auch auf Boden und Figuren vor dem Fenster fällt.
 * Laternen (Nachtblick, 26.12.2026): Ihr Glas blieb nachts grau, nur der Boden darunter war hell.
 * `lampen` nennt ihre Glasflächen; sie leuchten wie ein Fenster, sobald es dunkel ist.
 * Rolle im Gesamtbild: Teil von toenungsschicht.ts, dieselbe Stärke wie der Lampenschein
 * (lampenscheinstaerke.ts). Abhängigkeiten: Phaser, durchblickschicht.ts (gemerkte Möbelbilder),
 * lampenschein.ts.
 * Beispiel: Dachboden Maple Falls, 12 Uhr → Himmel blau; 23 Uhr → Nachthimmel. Diner von außen,
 * 23 Uhr → Schaufenster und Türen leuchten; das Haus des Helden um 3 Uhr → dunkel.
 */
import Phaser from "phaser";
import { durchblickDer, type Gemerkt } from "./durchblickschicht";
import glasdaten from "./fensterglas.json" with { type: "json" };
import { feinheit } from "./feinbild";
import { glaszeilen, type Glaszeile } from "./glasflaeche";
import { hausraeume, mitFeld } from "./hausraum";
import { Lampenschein, UMBLENDEN_MS } from "./lampenschein";

/** Schein eines Fensters: Mitte und Halbmesser in Bildpixeln. */
type Scheinpunkt = readonly [x: number, y: number, halbmesser: number];

/** Ein Haus mit leuchtenden Fenstern (fensterglas.json, `aussen`). */
interface Fensterhaus {
  readonly raum: string;
  readonly schein: readonly Scheinpunkt[];
  readonly zeilen: readonly Glaszeile[];
  /** Schaufenster mit Waren im Bild: nur aufgehellt, damit man sie noch sieht. */
  readonly auslage?: readonly Glaszeile[];
}

/** Glasflächen: Zeile, erste Spalte, Spalte nach der letzten (Bildpixel). */
const SCHEIBEN = glasdaten.scheiben as unknown as Readonly<Record<string, readonly Glaszeile[]>>;
/**
 * Fenster und Glastüren von innen: Möbel → Scheibe; mehrere Namen teilen sich ein Bild (wzFenster,
 * mf2Fenster). „Möbel@x,y“ meint nur das auf diesem Feld (hausraum.ts, mitFeld): Dieselbe Glastür
 * führt in Silicon Bay aus der Lobby ins Freie, im Serverraum in einen hellen Flur.
 */
const INNEN: Readonly<Record<string, string>> = glasdaten.innen;
const WOHNHAEUSER = glasdaten.wohnhaeuser as unknown as Readonly<
  Record<string, Omit<Fensterhaus, "raum">>
>;
/** Laternen und Leuchttürme: Glas, das bei Dunkelheit immer leuchtet; den Schein gibt lichtquellen.ts. */
const LAMPEN = glasdaten.lampen as unknown as Readonly<Record<string, readonly Glaszeile[]>>;
const AUSSEN = glasdaten.aussen as unknown as Readonly<Record<string, Fensterhaus>>;
/** Farbe zum Malnehmen: Himmelblau (0x96c4e8) wird Nachtblau wie im Bild „Fenster bei Nacht“. */
const NACHTGLAS = 0x35_38_58;
/** Farbe leuchtender Scheiben: warmes Zimmerlicht. */
const FENSTERLICHT = 0xff_c8_59;
/** Deckkraft des Lichts über den Waren eines Schaufensters. */
const AUSLAGE_DECKKRAFT = 0.35;
/** Schlüssel der Texturen, je Möbel und Zuschnitt eine. */
const TEXTUR = "glas";

/** Eine Scheibe und das Möbelbild darunter. */
interface Scheibe {
  readonly glas: Phaser.GameObjects.Image;
  readonly moebel: Gemerkt;
  /** Räume hinter dem Fenster; null innen und bei Laternen (nur die Zeit zählt). */
  readonly raeume: readonly string[] | null;
  readonly schein: Lampenschein | null;
  /** Nur bei diesem Rahmen des Möbelbildes zu sehen (Stufe einer Tür, tuerschicht.ts); null: immer. */
  readonly rahmen: string | null;
  /** Deckkraft bei voller Stärke. */
  readonly voll: number;
  staerke: number;
  /** Wohin sie zuletzt blendete. */
  ziel: number;
}

/** Größe der Karte in Pixeln: Der Schein endet am Rand. */
interface Kartengroesse {
  readonly breite: number;
  readonly hoehe: number;
}

/** Die Scheiben einer Karte, weich ein- und ausgeblendet. */
export class Glasschicht {
  private readonly scheiben: Scheibe[] = [];
  private nacht = 0;
  private wach: ReadonlySet<string> = new Set();

  /** `scheintiefe`: Zeichentiefe des Scheins, über dem Schleier (toenungsschicht.ts). */
  constructor(
    private readonly szene: Phaser.Scene,
    private readonly scheintiefe: number,
    private readonly karte: Kartengroesse,
  ) {
    for (const eintrag of durchblickDer(szene)?.gemerkte() ?? []) this.nimm(eintrag);
    if (this.scheiben.length === 0) return;
    const schritt = () => this.schritt();
    szene.events.on(Phaser.Scenes.Events.POST_UPDATE, schritt);
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      szene.events.off(Phaser.Scenes.Events.POST_UPDATE, schritt);
    });
  }

  /** Räume, in denen jemand wach ist (fensterwache.ts); wirkt mit dem nächsten `zeige`. */
  setzeWache(raeume: readonly string[]): void {
    this.wach = new Set(raeume);
  }

  /** Stärke 0 (Tag) bis 1 (Nacht); `sofort` beim Betreten der Karte, sonst weich. */
  zeige(nacht: number, sofort: boolean): void {
    this.nacht = nacht;
    for (const s of this.scheiben) {
      const ziel = this.ziel(s);
      s.schein?.zeige(ziel, sofort);
      if (ziel === s.ziel) continue;
      s.ziel = ziel;
      this.szene.tweens.killTweensOf(s);
      if (sofort) s.staerke = ziel;
      else this.szene.tweens.add({ targets: s, staerke: ziel, duration: UMBLENDEN_MS });
    }
    this.schritt();
  }

  /** Wohin die Scheibe blendet: innen nach der Nacht, außen nur, wenn drinnen jemand wach ist. */
  private ziel({ raeume }: Scheibe): number {
    return raeume === null || raeume.some((r) => this.wach.has(r)) ? this.nacht : 0;
  }

  /**
   * Jedes Bild: Die Scheibe folgt der Deckkraft ihres Möbels (Durchblick). Ihre Stärke blendet wie
   * der Schein über einen Tween: Mit dem Delta des Bildes gerechnet, leuchtete sie bei wenigen
   * Bildern je Sekunde noch lange, wenn der Schein schon aus war (Verifizierer, 22.12.2026).
   */
  private schritt(): void {
    for (const s of this.scheiben) {
      const { bild, grund } = s.moebel;
      const passt = s.rahmen === null || s.rahmen === bild.frame.name;
      const alpha = passt ? s.voll * s.staerke * (bild.alpha / (grund || 1)) : 0;
      if (s.glas.alpha !== alpha) s.glas.setAlpha(alpha);
    }
  }

  /** Legt die Scheibe zu einem Möbelbild an, wenn seine Glasflächen bekannt sind. */
  private nimm(eintrag: Gemerkt): void {
    const innen = INNEN[eintrag.moebel.name] ?? INNEN[mitFeld(eintrag.moebel)];
    if (innen) {
      this.nimmInnen(eintrag, innen);
      return;
    }
    const lampe = LAMPEN[eintrag.moebel.name];
    if (lampe) this.nimmLampe(eintrag, lampe);
    const eigenes = AUSSEN[eintrag.moebel.name];
    const haus = eigenes ?? WOHNHAEUSER[eintrag.moebel.name];
    if (!haus) return;
    const raeume = [...(eigenes ? [eigenes.raum] : []), ...hausraeume(eintrag.moebel)];
    const { name } = eintrag.moebel;
    const glas = this.scheibe(eintrag, name, haus.zeilen).setTint(FENSTERLICHT);
    const erstes = !this.scheiben.some((s) => s.moebel.moebel === eintrag.moebel);
    const schein = erstes ? this.scheinVon(eintrag, haus.schein) : null;
    const lage = { moebel: eintrag, raeume, rahmen: null, staerke: 0, ziel: 0 };
    this.scheiben.push({ glas, ...lage, schein, voll: 1 });
    if (!haus.auslage) return;
    const waren = this.scheibe(eintrag, `${name}:auslage`, haus.auslage).setTint(FENSTERLICHT);
    this.scheiben.push({ glas: waren, ...lage, schein: null, voll: AUSLAGE_DECKKRAFT });
  }

  /** Das Glas einer Laterne: bei jeder Dunkelheit hell, ohne eigenen Schein. */
  private nimmLampe(eintrag: Gemerkt, zeilen: readonly Glaszeile[]): void {
    const glas = this.scheibe(eintrag, eintrag.moebel.name, zeilen).setTint(FENSTERLICHT);
    const lage = { moebel: eintrag, raeume: null, rahmen: null, schein: null, voll: 1 };
    this.scheiben.push({ glas, ...lage, staerke: 0, ziel: 0 });
  }

  /**
   * Ein Fenster von innen. Eine Tür, die sich öffnet (tuerbilder.ts), bekommt je Stufe eine Scheibe,
   * zu sehen nur bei deren Bild: Sonst bliebe das Dunkel in der offenen Tür stehen.
   */
  private nimmInnen(eintrag: Gemerkt, scheibe: string): void {
    const { name, tuerbilder } = eintrag.moebel;
    for (const stufe of tuerbilder?.folge ?? [name]) {
      const zeilen = SCHEIBEN[tuerbilder ? (INNEN[stufe] ?? "") : scheibe];
      if (!zeilen) continue; // ganz offen: kein Glas
      const glas = this.scheibe(eintrag, stufe, zeilen);
      glas.setTint(NACHTGLAS).setBlendMode(Phaser.BlendModes.MULTIPLY);
      const lage = { moebel: eintrag, raeume: null, rahmen: tuerbilder ? stufe : null, voll: 1 };
      this.scheiben.push({ glas, ...lage, schein: null, staerke: 0, ziel: 0 });
    }
  }

  /** Der Schein vor den Fenstern eines Hauses, je Haus einmal (nicht je Bildteil). */
  private scheinVon({ moebel, bild }: Gemerkt, punkte: readonly Scheinpunkt[]): Lampenschein {
    const [links = 0, oben = 0] = moebel.form?.zuschnitt ?? [];
    const ecke = bild.getTopLeft();
    const fein = feinheit(moebel.angabe);
    const schein = new Lampenschein(this.szene, this.scheintiefe);
    const lichter = punkte.map(([x, y, halbmesser]) => ({
      x: ecke.x + (x - links) * bild.scaleX * fein,
      y: ecke.y + (y - oben) * bild.scaleY * fein,
      halbmesser,
    }));
    schein.setzeLampen(lichter, this.karte.breite, this.karte.hoehe);
    return schein;
  }

  /**
   * Das Bild einer Scheibe: Lage, Form, Zuschnitt und Tiefe wie das Möbelbild, direkt darüber. Die
   * Glasflächen sind in Spielpixeln gemessen; ein feines Möbelbild (feinbild.ts) wird umgerechnet.
   */
  private scheibe(
    { moebel, bild, zuschnitt }: Gemerkt,
    name: string,
    zeilen: readonly Glaszeile[],
  ) {
    const fein = feinheit(moebel.angabe);
    const glas = this.szene.add
      .image(bild.x, bild.y, this.textur(moebel, name, bild, zeilen))
      .setOrigin(bild.originX, bild.originY)
      .setScale(bild.scaleX * fein, bild.scaleY * fein)
      .setAngle(bild.angle)
      .setFlip(bild.flipX, bild.flipY)
      .setDepth(bild.depth)
      .setAlpha(0);
    if (zuschnitt) {
      const { x, y, breite, hoehe } = zuschnitt;
      glas.setCrop(x / fein, y / fein, breite / fein, hoehe / fein);
    }
    this.szene.children.moveAbove(glas, bild);
    durchblickDer(this.szene)?.begleite(glas);
    return glas;
  }

  /** Weiße Glaspixel so groß wie das Möbel in Spielpixeln (mit Zuschnitt aus dem Editor). */
  private textur(
    m: Gemerkt["moebel"],
    name: string,
    bild: Phaser.GameObjects.Image,
    zeilen: readonly Glaszeile[],
  ): string {
    const [links = 0, oben = 0] = m.form?.zuschnitt ?? [];
    const schluessel = `${TEXTUR}:${name}:${links},${oben}`;
    if (this.szene.textures.exists(schluessel)) return schluessel;
    const fein = feinheit(m.angabe);
    const breite = Math.round(bild.frame.cutWidth / fein);
    const hoehe = Math.round(bild.frame.cutHeight / fein);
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
