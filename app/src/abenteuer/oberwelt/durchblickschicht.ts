/**
 * Durchblick in der Szene (durchblick.ts): Möbelbilder, die über dem Helden oder einer Figur des
 * laufenden Gesprächs liegen und sie verdecken (Baumkrone, Mast und Brett des Basketballkorbs,
 * Teleskop), blenden weich auf DURCHSICHT ihrer Deckkraft und danach zurück. Die Zeichentiefe
 * bleibt, wie sie ist; Kollision und Sperren ändern sich nicht.
 *
 * Warum: Spieltest P6 (Akt 1 aus Kindersicht, Bündel 2): Im Gespräch war der Held oft nicht zu
 * sehen (unter der Krone neben Ronja und Luis, in der Tanne bei Lotte, im Ständer des Korbs).
 * Sitz- und Liegemöbel blenden nicht: Ihr Vordergrund deckt Sitzende mit Absicht (vordergrund.ts),
 * und eine Bank, in der eine Figur verschwände, meiden die Zielfelder (fuehrungsschicht.ts).
 * Gemessen wird je Rahmen einmal (deckende Pixel, sitzumriss.ts); je Bild prüft die Schicht nur
 * Bilder über der Figur, deren Rahmen sie schneidet: wenige Dutzend Punkte je Bild.
 * Häuser der Probe (guckloch.ts, 22.12.2026) blenden nicht ganz, sondern öffnen ein Loch.
 * Rolle im Gesamtbild: szene.ts legt die Schicht an (richteDurchblickEin, Bilder aus
 * stelleMoebelAuf), sie prüft nach jedem update; useBuehne.ts nennt die Sprecher des Gesprächs (`beteilige`, `entlasse`).
 * Abhängigkeiten: Phaser, durchblick.ts, gucklochhaus.ts, heldtiefe.ts, sitzumriss.ts, vordergrund.ts.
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
  type Deckmaske,
  type Rechteck,
} from "./durchblick";
import { heldtiefe, sichtbaresHeldbild, type Tiefenmoebel } from "./heldtiefe";
import { GUCKLOCH_HAEUSER } from "./guckloch";
import { Gucklochhaus, type Lochfigur } from "./gucklochhaus";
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

/** Ein Möbelbild, das blenden darf. */
interface Blendbild extends Gemerkt {
  /** Figuren (Name, „held“), die es im letzten Bild verdeckte. */
  readonly verdeckt: Set<string>;
  /** Haus mit Guckloch (guckloch.ts): bleibt deckend, nur um die Figur entsteht ein Loch. */
  readonly haus?: Gucklochhaus;
}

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
 * Darf das Möbel blenden? Nicht Sitz- und Liegemöbel (ihr Vordergrund deckt mit Absicht) und keine
 * Lichtkegel: Der Durchblick zog sie nachts auf volle Deckkraft zurück, auf dem Dachboden lag um
 * 23 Uhr Sonnenlicht (Befund 22.12.2026). Sie sind so zart, dass sie niemanden verdecken.
 */
export function darfBlenden(m: Pick<Moebel, "name" | "angabe">): boolean {
  const art = m.angabe.art ?? "";
  return !(art in VORGABE_AB) && art !== LICHTKEGEL && art !== "bett" && !BETT.test(m.name);
}

/** Durchblick einer Szene: Bilder merken, je Bild prüfen und blenden. */
export class Durchblick {
  private readonly bilder: Blendbild[] = [];
  /** Sitz- und Liegemöbel: blenden nicht, zählen aber für Zielfelder (`verdecktAuf`). */
  private readonly sitzbilder: { bild: Phaser.GameObjects.Image; zuschnitt?: Rechteck }[] = [];
  /** Alle Möbelbilder nach Ort (punktVerdeckt); entsteht beim ersten Fragen, Möbel stehen fest. */
  private raster: Map<string, Moebelteil[]> | null = null;
  private readonly beteiligte = new Set<string>();
  private readonly haeuser = new Map<Moebel, Gucklochhaus>();

  constructor(private readonly szene: Phaser.Scene) {}

  /** Rückruf für stelleMoebelAuf (moebel.ts): jedes Bild und Bildteil mit seinem Zuschnitt. */
  merke(m: Moebel, bild: Phaser.GameObjects.Image, zuschnitt?: Rechteck): void {
    if (!darfBlenden(m)) {
      this.sitzbilder.push({ bild, ...(zuschnitt ? { zuschnitt } : {}) });
      return;
    }
    const haus = this.hausFuer(m, bild);
    const grund = m.deckkraft ?? 1;
    const verdeckt = new Set<string>();
    this.bilder.push({ moebel: m, bild, zuschnitt, grund, verdeckt, ...(haus ? { haus } : {}) });
  }

  /** Alle gemerkten Bilder und Bildteile der Karte mit ihrem Möbel (glasschicht.ts). */
  gemerkte(): readonly Gemerkt[] {
    return this.bilder;
  }

  /** Das Haus mit Guckloch zu einem Möbel der Probe, sonst undefined (blendet dann ganz). */
  private hausFuer(m: Moebel, bild: Phaser.GameObjects.Image): Gucklochhaus | undefined {
    if (!GUCKLOCH_HAEUSER.has(m.name)) return undefined;
    const haus = this.haeuser.get(m) ?? new Gucklochhaus((b) => lageVon(b, undefined));
    if (!haus.nimm(bild)) return undefined;
    this.haeuser.set(m, haus);
    return haus;
  }

  /** Eine Figur spricht im Gespräch (`#sprecher`, Name des Sprites): Sie darf nicht verdeckt sein. */
  beteilige(name: string): void {
    this.beteiligte.add(name);
  }

  /** Das Gespräch ist zu Ende: nur noch der Held zählt. */
  entlasse(): void {
    this.beteiligte.clear();
  }

  /** Jedes Bild (nach update der Szene, richteDurchblickEin): Verdeckung prüfen, Deckkraft einen Schritt zum Ziel. */
  schritt(deltaMs: number, held: Phaser.GameObjects.Sprite): void {
    const figuren = [{ name: "held", sprite: held }, ...this.figurenImGespraech()];
    for (const eintrag of this.bilder) {
      if (!eintrag.bild.active) continue;
      for (const { name, sprite } of figuren) {
        const vorher = eintrag.verdeckt.has(name);
        if (this.verdeckt(eintrag, sprite, vorher)) eintrag.verdeckt.add(name);
        else eintrag.verdeckt.delete(name);
      }
      if (eintrag.haus) continue;
      const ziel = eintrag.verdeckt.size > 0 ? eintrag.grund * DURCHSICHT : eintrag.grund;
      if (eintrag.bild.alpha !== ziel) {
        eintrag.bild.setAlpha(deckkraftSchritt(eintrag.bild.alpha, ziel, deltaMs));
      }
    }
    if (this.haeuser.size === 0) return;
    const mitgehend = this.mitgehende();
    for (const haus of this.haeuser.values()) this.schrittHaus(haus, deltaMs, figuren, mitgehend);
  }

  /**
   * Löcher eines Hauses: Held, Sprechende und wer mit dem Helden geht, jeder, solange er selbst
   * verdeckt ist. Bis zur Nachprüfung (22.12.2026) schloss sich Junos Loch, sobald der Held
   * heraustrat; blieb sie dahinter stehen, ragte nur ihr Kopf über die Dachkante.
   */
  private schrittHaus(
    haus: Gucklochhaus,
    deltaMs: number,
    figuren: readonly Figur[],
    mitgehend: readonly Figur[],
  ): void {
    const teile = this.bilder.filter((b) => b.haus === haus && b.bild.active);
    for (const { name, sprite } of mitgehend) {
      for (const teil of teile) {
        if (this.verdeckt(teil, sprite, teil.verdeckt.has(name))) teil.verdeckt.add(name);
        else teil.verdeckt.delete(name);
      }
    }
    haus.schritt(
      deltaMs,
      [...figuren, ...mitgehend].map((f) => this.lochfigur(haus, f)),
    );
  }

  /** Juno, Mama und Ambrose neben dem Helden (gefolgeschicht.ts, begleiterschicht.ts). */
  private mitgehende(): Figur[] {
    return this.szene.children.list.flatMap((kind) =>
      kind instanceof Phaser.GameObjects.Sprite && MITGEHEND.test(kind.name)
        ? [{ name: kind.name, sprite: kind }]
        : [],
    );
  }

  /** Lage einer Figur fürs Guckloch; verdeckt, wenn irgendein Teil des Hauses sie verdeckt. */
  private lochfigur(haus: Gucklochhaus, { name, sprite }: Figur): Lochfigur {
    return {
      name,
      rechteck: sichtbaresHeldbild(sprite, sichtbarImSprite(sprite)),
      tiefe: sprite.depth,
      verdeckt: this.bilder.some((b) => b.haus === haus && b.verdeckt.has(name)),
    };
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
        maske !== null && deckanteile(lageVon(bild, zuschnitt), maske, figur).ganz >= ZIEL_ANTEIL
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

  /** Verdeckt das Bild die Figur? Nur über ihr, nur sichtbare Figuren, nur deckende Pixel. */
  private verdeckt(eintrag: Blendbild, figur: Phaser.GameObjects.Sprite, vorher: boolean): boolean {
    const { bild, zuschnitt } = eintrag;
    if (!figur.visible || figur.alpha === 0 || bild.depth <= figur.depth) return false;
    const rechteck = sichtbaresHeldbild(figur, sichtbarImSprite(figur));
    if (!ueberlappen(grenzenVon(bild), rechteck)) return false;
    const maske = maskeVon(bild);
    if (!maske) return false;
    return istVerdeckt(deckanteile(lageVon(bild, zuschnitt), maske, rechteck), vorher);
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
