/**
 * Durchblick in der Szene (durchblick.ts): Wo Möbelbilder den Helden, eine Figur des laufenden
 * Gesprächs oder Mitgehende verdecken (Haus, Baumkrone, Mast des Basketballkorbs, Teleskop), öffnet
 * sich um sie ein weiches rundes Loch (guckloch.ts) und schließt danach wieder. Die Zeichentiefe
 * bleibt, wie sie ist; Kollision und Sperren ändern sich nicht. Ohne WebGL blenden die Bilder ganz.
 *
 * Warum: Spieltest P6 (Akt 1 aus Kindersicht, Bündel 2): Im Gespräch war der Held oft nicht zu
 * sehen (unter der Krone neben Ronja und Luis, in der Tanne bei Lotte, im Ständer des Korbs).
 * Sitz- und Liegemöbel zählen nicht: Ihr Vordergrund deckt Sitzende mit Absicht (vordergrund.ts),
 * und eine Bank, in der eine Figur verschwände, meiden die Zielfelder (fuehrungsschicht.ts).
 * Gemessen wird je Rahmen einmal (deckende Pixel, sitzumriss.ts); je Bild prüft die Schicht nur
 * Bilder über der Figur, deren Rahmen sie schneidet: wenige Dutzend Punkte je Bild.
 * Rolle im Gesamtbild: szene.ts legt die Schicht an (richteDurchblickEin, Bilder aus
 * stelleMoebelAuf), sie prüft nach jedem update; useBuehne.ts nennt die Sprecher des Gesprächs (`beteilige`, `entlasse`).
 * Abhängigkeiten: Phaser, durchblick.ts, lochschicht.ts, gucklochzeichner.ts, heldtiefe.ts, sitzumriss.ts, vordergrund.ts.
 */
import Phaser from "phaser";
import {
  bildpixel,
  deckanteile,
  deckkraftSchritt,
  deckmaskeAus,
  DURCHSICHT,
  istVerdeckt,
  ueberlappen,
  ZIEL_ANTEIL,
  type Bildlage,
  type Deckbild,
  type Deckmaske,
  type Rechteck,
} from "./durchblick";
import { heldtiefe, sichtbaresHeldbild, type Tiefenmoebel } from "./heldtiefe";
import { Gucklochzeichner, kannGucklocher } from "./gucklochzeichner";
import { Lochschicht, type Lochbild, type Lochfigur } from "./lochschicht";
import type { Moebel } from "./moebel";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import type { Feld } from "./gefuehrterweg";
import { punktAuf } from "./standlage";
import { pixelDesRahmens, sichtbarImSprite } from "./sitzumriss";
import { VORGABE_AB } from "./vordergrund";

/** Betten erkennt man am Namen (wie vordergrund.ts); ihre Decke deckt die Liegende mit Absicht. */
const BETT = /Bett/;
/** Lichtkegel durchs Fenster: Ihre Deckkraft führt allein lampenschein.ts nach dem Tageslicht. */
const LICHTKEGEL = "licht";

/** Namen der Sprites, die mit dem Helden gehen. */
const MITGEHEND = /^(gefolge|begleiter):/;

/** Eine Figur der Szene mit ihrem Namen („held“, Name des Sprites). */
interface Figur {
  readonly name: string;
  readonly sprite: Phaser.GameObjects.Sprite;
}

/** Ein Möbelbild oder Bildteil, wie andere Schichten es brauchen (glasschicht.ts). */
export interface Gemerkt {
  readonly moebel: Moebel;
  readonly bild: Phaser.GameObjects.Image;
  readonly zuschnitt: Rechteck | undefined;
  /** Eigene Deckkraft des Bildes (Katalog `deckkraft`), Ziel ohne Verdeckung. */
  readonly grund: number;
}

/** Ein Möbelbild, das durchsichtig werden darf. */
type Blendbild = Gemerkt;

/** Gemessene Deckmasken je „Textur|Rahmen“, jede einmal. */
const masken = new Map<string, Deckmaske | null>();

/** Die Deckmaske des aktuellen Rahmens eines Bildes, oder null ohne Pixel. */
function maskeVon(bild: Phaser.GameObjects.Image): Deckmaske | null {
  const schluessel = `${bild.texture.key}|${String(bild.frame.name)}`;
  if (!masken.has(schluessel)) {
    const daten = pixelDesRahmens(bild.frame);
    const [b, h] = [bild.frame.cutWidth, bild.frame.cutHeight];
    masken.set(schluessel, daten ? deckmaskeAus(daten, b, h) : null);
  }
  return masken.get(schluessel) ?? null;
}

/** Lage eines Phaser-Bildes für durchblick.ts (bildpixel). */
function lageVon(bild: Phaser.GameObjects.Image, zuschnitt: Rechteck | undefined): Bildlage {
  return {
    x: bild.x,
    y: bild.y,
    ursprungX: bild.originX,
    ursprungY: bild.originY,
    massstabX: bild.scaleX,
    massstabY: bild.scaleY,
    drehung: bild.rotation,
    spiegeln: bild.flipX,
    breite: bild.frame.cutWidth,
    hoehe: bild.frame.cutHeight,
    zuschnitt,
  };
}

/** Rahmen eines Bildes in Weltpixeln (für den schnellen Ausschluss). */
function grenzenVon(bild: Phaser.GameObjects.Image): Rechteck {
  const r = bild.getBounds();
  return { x: r.x, y: r.y, breite: r.width, hoehe: r.height };
}

/** Ein Möbelbild mit seinem Zuschnitt. */
interface Moebelteil {
  readonly bild: Phaser.GameObjects.Image;
  readonly zuschnitt?: Rechteck | undefined;
}

/** Kantenlänge eines Fachs im Raster der Möbelbilder (Weltpixel). */
const FACH_PX = 32;
const rasterfach = (x: number, y: number): string =>
  `${Math.floor(x / FACH_PX)},${Math.floor(y / FACH_PX)}`;

/** Trägt jedes Bild in alle Fächer ein, die sein Rahmen berührt. */
function rasterAus(teile: readonly Moebelteil[]): Map<string, Moebelteil[]> {
  const raster = new Map<string, Moebelteil[]>();
  for (const teil of teile) {
    const r = grenzenVon(teil.bild);
    for (let y = Math.floor(r.y / FACH_PX); y * FACH_PX < r.y + r.hoehe; y++)
      for (let x = Math.floor(r.x / FACH_PX); x * FACH_PX < r.x + r.breite; x++) {
        const fach = `${x},${y}`;
        raster.set(fach, [...(raster.get(fach) ?? []), teil]);
      }
  }
  return raster;
}

/** Hat das Bild an diesem Punkt (Weltpixel) ein deckendes Pixel? */
export function decktPunkt(
  bild: Phaser.GameObjects.Image,
  x: number,
  y: number,
  zuschnitt?: Rechteck,
): boolean {
  if (!bild.visible || !ueberlappen(grenzenVon(bild), { x, y, breite: 0, hoehe: 0 })) return false;
  const p = bildpixel(lageVon(bild, zuschnitt), x, y);
  const maske = p && maskeVon(bild);
  return !!maske && maske.deckt[p.y * maske.breite + p.x] === 1;
}

/**
 * Darf das Möbel durchsichtig werden? Nicht Sitz- und Liegemöbel (ihr Vordergrund deckt mit Absicht) und keine
 * Lichtkegel: Der Durchblick zog sie nachts auf volle Deckkraft zurück, auf dem Dachboden lag um
 * 23 Uhr Sonnenlicht (Befund 22.12.2026). Sie sind so zart, dass sie niemanden verdecken.
 */
export function darfBlenden(m: Pick<Moebel, "name" | "angabe">): boolean {
  const art = m.angabe.art ?? "";
  return !(art in VORGABE_AB) && art !== LICHTKEGEL && art !== "bett" && !BETT.test(m.name);
}

/** Durchblick einer Szene: Bilder merken, je Bild prüfen, Löcher führen. */
export class Durchblick {
  private readonly bilder: Blendbild[] = [];
  /** Sitz- und Liegemöbel: blenden nicht, zählen aber für Zielfelder (`verdecktAuf`). */
  private readonly sitzbilder: { bild: Phaser.GameObjects.Image; zuschnitt?: Rechteck }[] = [];
  /** Alle Möbelbilder nach Ort (punktVerdeckt); entsteht beim ersten Fragen, Möbel stehen fest. */
  private raster: Map<string, Moebelteil[]> | null = null;
  private readonly beteiligte = new Set<string>();
  /** Figuren (Name, „held“), die im letzten Bild verdeckt waren. */
  private readonly verdeckte = new Set<string>();
  private readonly auflagen: Phaser.GameObjects.Image[] = [];
  private lochliste: readonly Lochbild[] = [];
  private readonly rahmen = new WeakMap<Phaser.GameObjects.Image, Rechteck>();
  /** Null ohne WebGL (dann blenden die Bilder ganz). */
  private readonly loecher: Lochschicht | null;

  constructor(private readonly szene: Phaser.Scene) {
    this.loecher = kannGucklocher(szene)
      ? new Lochschicht(
          new Gucklochzeichner(szene.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer),
        )
      : null;
  }

  /** Rückruf für stelleMoebelAuf (moebel.ts): jedes Bild und Bildteil mit seinem Zuschnitt. */
  merke(m: Moebel, bild: Phaser.GameObjects.Image, zuschnitt?: Rechteck): void {
    if (!darfBlenden(m)) {
      this.sitzbilder.push({ bild, ...(zuschnitt ? { zuschnitt } : {}) });
      return;
    }
    this.bilder.push({ moebel: m, bild, zuschnitt, grund: m.deckkraft ?? 1 });
  }

  /** Alle gemerkten Bilder und Bildteile der Karte mit ihrem Möbel (glasschicht.ts). */
  gemerkte(): readonly Gemerkt[] {
    return this.bilder;
  }

  /** Ein Bild, das auf einem Möbel liegt (leuchtende Scheibe, Glut): Es bekommt dieselben Löcher. */
  begleite(auflage: Phaser.GameObjects.Image): void {
    this.auflagen.push(auflage);
  }

  /** Eine Figur spricht im Gespräch (`#sprecher`, Name des Sprites): Sie darf nicht verdeckt sein. */
  beteilige(name: string): void {
    this.beteiligte.add(name);
  }

  /** Das Gespräch ist zu Ende: nur noch der Held zählt. */
  entlasse(): void {
    this.beteiligte.clear();
  }

  /** Jedes Bild (nach update der Szene, richteDurchblickEin): Verdeckung prüfen, Löcher führen. */
  schritt(deltaMs: number, held: Phaser.GameObjects.Sprite): void {
    const davor = new Set<Blendbild>();
    const figuren = this.figuren(held).map((f) => this.pruefe(f, davor));
    if (this.loecher) this.loecher.schritt(deltaMs, figuren, () => this.lochbilder());
    else this.blendeGanz(deltaMs, davor);
  }

  /** Held, Sprechende und wer mit dem Helden geht (Juno, Mama, Ambrose), jeder einmal. */
  private figuren(held: Phaser.GameObjects.Sprite): Figur[] {
    const alle = [
      { name: "held", sprite: held },
      ...this.figurenImGespraech(),
      ...this.mitgehende(),
    ];
    return alle.filter((f, i) => alle.findIndex((g) => g.sprite === f.sprite) === i);
  }

  /**
   * Ist die Figur verdeckt? Alle Bilder vor ihr zählen zusammen; verdecken sie sie, kommen sie in
   * `davor` (für das Blenden ohne WebGL). Jede Figur für sich: Tritt der Held heraus und Juno steht
   * noch dahinter, bleibt ihr Loch offen (Nachprüfung 22.12.2026).
   */
  private pruefe({ name, sprite }: Figur, davor: Set<Blendbild>): Lochfigur {
    const rechteck = sichtbaresHeldbild(sprite, sichtbarImSprite(sprite));
    const zuSehen = sprite.visible && sprite.alpha > 0;
    const bilder = zuSehen ? this.bilderVor(sprite.depth, rechteck) : [];
    const anteile = deckanteile(
      bilder.map((b) => b.deckbild),
      rechteck,
    );
    const verdeckt = bilder.length > 0 && istVerdeckt(anteile, this.verdeckte.has(name));
    if (verdeckt) this.verdeckte.add(name);
    else this.verdeckte.delete(name);
    if (verdeckt) for (const { eintrag } of bilder) davor.add(eintrag);
    return { name, rechteck, tiefe: sprite.depth, verdeckt };
  }

  /** Bilder, die über dieser Tiefe liegen und das Rechteck schneiden, mit ihren deckenden Pixeln. */
  private bilderVor(
    tiefe: number,
    rechteck: Rechteck,
  ): { eintrag: Blendbild; deckbild: Deckbild }[] {
    return this.bilder.flatMap((eintrag) => {
      const { bild, zuschnitt } = eintrag;
      if (!bild.active || !bild.visible || bild.depth <= tiefe) return [];
      if (!ueberlappen(this.grenzen(bild), rechteck)) return [];
      const maske = maskeVon(bild);
      return maske ? [{ eintrag, deckbild: { lage: lageVon(bild, zuschnitt), maske } }] : [];
    });
  }

  /** Rahmen eines Möbelbildes, einmal gemessen: Möbel stehen fest. */
  private grenzen(bild: Phaser.GameObjects.Image): Rechteck {
    const bekannt = this.rahmen.get(bild);
    if (bekannt) return bekannt;
    const neu = grenzenVon(bild);
    this.rahmen.set(bild, neu);
    return neu;
  }

  /** Alles, was ein Loch bekommen kann: Möbelbilder und was auf ihnen liegt (`begleite`). */
  private lochbilder(): readonly Lochbild[] {
    // Möbel und Auflagen kommen nur beim Aufbau der Karte dazu; je Rahmen eine neue Liste bremste.
    if (this.lochliste.length !== this.bilder.length + this.auflagen.length)
      this.lochliste = [...this.bilder.map((b) => b.bild), ...this.auflagen].map((bild) => ({
        bild,
        grenzen: this.grenzen(bild),
      }));
    return this.lochliste;
  }

  /** Ohne WebGL gibt es keine Löcher: Was eine Figur verdeckt, blendet ganz. */
  private blendeGanz(deltaMs: number, davor: ReadonlySet<Blendbild>): void {
    for (const eintrag of this.bilder) {
      const { bild, grund } = eintrag;
      const ziel = davor.has(eintrag) ? grund * DURCHSICHT : grund;
      if (bild.active && bild.alpha !== ziel) {
        bild.setAlpha(deckkraftSchritt(bild.alpha, ziel, deltaMs));
      }
    }
  }

  /** Juno, Mama und Ambrose neben dem Helden (gefolgeschicht.ts, begleiterschicht.ts). */
  private mitgehende(): Figur[] {
    return this.szene.children.list.flatMap((kind) =>
      MITGEHEND.test(kind.name) && kind instanceof Phaser.GameObjects.Sprite
        ? [{ name: kind.name, sprite: kind }]
        : [],
    );
  }

  /**
   * Stünde eine Figur auf dem Punkt (Fußpunkt in Weltpixeln) in einem Möbel oder unter einer Krone?
   * Die Figur hat die Maße des Helden (sein sichtbarer Umriss, an den Punkt verschoben), ihre Tiefe
   * die Regel des Helden (heldtiefe.ts). Verdeckt ab ZIEL_ANTEIL der ganzen Figur (auch Sitzmöbel
   * zählen hier: Juno in der Parkbank). Für die Wahl der Zielfelder (fuehrungsschicht.ts).
   */
  verdecktAuf(
    punkt: { x: number; y: number },
    held: Phaser.GameObjects.Sprite,
    tiefen: readonly Tiefenmoebel[],
    kachel: number,
  ): boolean {
    const vorlage = sichtbaresHeldbild(held, sichtbarImSprite(held));
    const figur = { ...vorlage, x: vorlage.x + punkt.x - held.x, y: vorlage.y + punkt.y - held.y };
    const tiefe = heldtiefe(punkt.x, punkt.y, figur, tiefen, kachel).tiefe;
    return [...this.bilder, ...this.sitzbilder].some(({ bild, zuschnitt }) => {
      if (bild.depth <= tiefe || !ueberlappen(grenzenVon(bild), figur)) return false;
      const maske = maskeVon(bild);
      return (
        maske !== null &&
        deckanteile([{ lage: lageVon(bild, zuschnitt), maske }], figur).ganz >= ZIEL_ANTEIL
      );
    });
  }

  /** Liegt über diesem Punkt (Weltpixel) ein deckendes Möbelbild mit größerer Tiefe (scheinwerfer.ts)? */
  punktVerdeckt(x: number, y: number, tiefe: number): boolean {
    this.raster ??= rasterAus([...this.bilder, ...this.sitzbilder]);
    return (this.raster.get(rasterfach(x, y)) ?? []).some(
      ({ bild, zuschnitt }) =>
        bild.active && bild.depth > tiefe && decktPunkt(bild, x, y, zuschnitt),
    );
  }

  /** Die sichtbaren Figuren des Gesprächs, die auf der Karte stehen. */
  private figurenImGespraech(): Figur[] {
    const liste: Figur[] = [];
    for (const name of this.beteiligte) {
      const sprite = this.szene.children.getByName(name);
      if (sprite instanceof Phaser.GameObjects.Sprite) liste.push({ name, sprite });
    }
    return liste;
  }
}

/** Der Durchblick je Szene (für useBuehne.ts und fuehrungsschicht.ts). */
const jeSzene = new WeakMap<Phaser.Scene, Durchblick>();

/** Der Durchblick der Szene, oder null vor create() und ohne Möbel. */
export function durchblickDer(szene: Phaser.Scene): Durchblick | null {
  return jeSzene.get(szene) ?? null;
}

/**
 * Legt den Durchblick einer Szene an (szene.ts, create, vor stelleMoebelAuf) und prüft nach jedem
 * update der Szene, wenn die Tiefen von Held und Figuren schon stehen (Phaser POST_UPDATE).
 * Ausgabe: der Rückruf `jedes` für stelleMoebelAuf.
 */
export function richteDurchblickEin(
  szene: Phaser.Scene,
  held: Phaser.GameObjects.Sprite,
): (m: Moebel, bild: Phaser.GameObjects.Image, zuschnitt?: Rechteck) => void {
  const durchblick = new Durchblick(szene);
  jeSzene.set(szene, durchblick);
  // Phaser ruft POST_UPDATE mit (Zeit, Delta) auf (Systems.step), ohne die Szene davor. Mit
  // einem Platzhalter vorn war delta undefined, die Deckkraft wurde NaN und das Bild verschwand
  // bis zum Neuladen (Befund des Autors 8.12.2026, Laternen und Marktstand in Riverton, 0.3.153).
  const schritt = (_zeit: number, delta: number) => {
    if (held.active) durchblick.schritt(delta, held);
  };
  szene.events.on(Phaser.Scenes.Events.POST_UPDATE, schritt);
  szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    szene.events.off(Phaser.Scenes.Events.POST_UPDATE, schritt);
    jeSzene.delete(szene);
  });
  return (m, bild, zuschnitt) => durchblick.merke(m, bild, zuschnitt);
}

/**
 * Prüfung „stünde eine Figur auf diesem Feld in einem Möbel?“ für die Wege im Gespräch
 * (fuehrungsschicht.ts, fuehre; Spieltest P6: Juno in der Parkbank, im Teleskop). Punkt der Figur
 * wie ihr Weg (standlage.ts, punktAuf). Ohne Durchblick (Szene ohne Möbel): undefined.
 */
export function feldVerdeckt(z: Fuehrungszugang): ((f: Feld) => boolean) | undefined {
  const durchblick = durchblickDer(z.szene);
  if (!durchblick) return undefined;
  const tiefen = z.tiefen ?? [];
  return (f) =>
    durchblick.verdecktAuf(punktAuf(z.weg ?? z.frei, f, z.kachel), z.held, tiefen, z.kachel);
}
