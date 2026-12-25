/**
 * Lichter in der Szene (24.12.2026): ein Kegel auf dem Boden und eine Lampe mit kleinem Schein, für
 * Fahrzeuge (scheinwerfer.ts) und Räder (radlicht.ts). Formen: lichtkegel.ts.
 *
 * Leistung: Jede Form wird einmal je Spiel als Textur gezeichnet, danach wandert nur das Bild; vom
 * Kegel wird nur das leuchtende Rechteck gezeichnet.
 * Abhängigkeiten: Phaser, durchblickschicht.ts (was eine Lampe verdeckt).
 */
import Phaser from "phaser";
import type { Achtrichtung } from "./achtrichtung";
import { decktPunkt, durchblickDer } from "./durchblickschicht";
import {
  aufDemDeck,
  lichtrahmen,
  maleKegel,
  maleSchein,
  unterDeck,
  type Kegelform,
  type Lichtbild,
  type Lichtflaeche,
  type Ort,
} from "./lichtkegel";
import { BODENTIEFE } from "./zeichentiefe";

/** Über dem Boden und Bodenbildern, unter allem, was steht. */
export const KEGELTIEFE = BODENTIEFE + 0.5;
/** Über dem Schleier wie der Lampenschein (toenungsschicht.ts, TIEFE + 1). */
const SCHEINTIEFE = 200001;

export type Bild = Phaser.GameObjects.Image;

/** Leuchtender Teil je Kegeltextur. */
const rahmen = new Map<string, ReturnType<typeof lichtrahmen>>();
/** Brückendecks je Szene (verkehrsschicht.ts), für Autos darunter und Räder darauf. */
const decks = new WeakMap<Phaser.Scene, readonly Lichtflaeche[]>();

/** Merkt sich die Brückendecks der Karte (Kartenpixel). */
export const merkeDecks = (szene: Phaser.Scene, flaechen: readonly Lichtflaeche[]): void =>
  void decks.set(szene, flaechen);
/** Die Brückendecks der Karte. */
const decksDer = (szene: Phaser.Scene): readonly Lichtflaeche[] => decks.get(szene) ?? [];
/** Liegt der Punkt im Bild eines Brückendecks (ohne Angabe: irgendeines der Karte)? */
export const aufDeck = (
  szene: Phaser.Scene,
  { x, y }: Ort,
  hier: readonly Lichtflaeche[] = decksDer(szene),
): boolean => hier.some((d) => x >= d.links && x <= d.rechts && y >= d.oben && y <= d.unten);

/** Textur aus einem Lichtbild, einmal je Schlüssel, ein Texel je Spielpixel. */
function lichttextur(szene: Phaser.Scene, schluessel: string, male: () => Lichtbild): string {
  if (szene.textures.exists(schluessel)) return schluessel;
  const licht = male();
  const { kante, deckung } = licht;
  rahmen.set(schluessel, lichtrahmen(licht));
  const textur = szene.textures.createCanvas(schluessel, kante, kante);
  const ctx = textur?.getContext();
  if (!textur || !ctx) return schluessel;
  const bild = ctx.createImageData(kante, kante);
  deckung.forEach((a, i) => bild.data.set([255, 255, 255, a], i * 4));
  ctx.putImageData(bild, 0, 0);
  textur.refresh();
  textur.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return schluessel;
}

/** Was ein Kegel zeigt: Lampen in Weltpixeln, Richtung, Form, Deckkraft. */
export interface Kegelzeige {
  readonly quellen: readonly Ort[];
  readonly richtung: Achtrichtung;
  readonly form: Kegelform;
  readonly deckkraft: number;
  /** Zeichentiefe; ohne Angabe auf dem Boden. */
  readonly tiefe?: number;
  /** Decks, unter denen er liegt: Sie dämpfen ihn (Autos, bruecke.ts, decksUeber). */
  readonly unter?: readonly Lichtflaeche[];
  /** Liegt er auf einer Brücke (Räder)? Dann verblasst er, wo er über ihren Rand hinausfiele. */
  readonly aufBruecke?: boolean;
}

/** Der Lichtkegel eines Fahrzeugs oder Rads: ein Bild, auch bei zwei Lampen. */
export class Kegel {
  private readonly bild: Bild;

  constructor(
    private readonly szene: Phaser.Scene,
    farbe: number,
  ) {
    this.bild = szene.add.image(0, 0, "").setTint(farbe).setBlendMode(Phaser.BlendModes.ADD);
  }

  zeige({ quellen, richtung, form, deckkraft, tiefe, unter, aufBruecke }: Kegelzeige): void {
    const [erste] = quellen;
    this.bild.setVisible(erste !== undefined);
    if (!erste) return;
    // Lage der übrigen Lampen zur ersten in ganzen Pixeln: Alle Autos teilen sich die Texturen.
    const lage = quellen.map((q) => ({
      x: Math.round(q.x - erste.x),
      y: Math.round(q.y - erste.y),
    }));
    const schluessel = `kegel:${richtung}:${form.reichweite}:${form.breite}:${lage.map((l) => `${l.x},${l.y}`).join(";")}`;
    const textur = lichttextur(this.szene, schluessel, maleKegel(richtung, form, lage));
    const r = rahmen.get(textur);
    if (!r) return;
    if (this.bild.texture.key !== textur) {
      this.bild.setTexture(textur).setCrop(r.x, r.y, r.breite, r.hoehe);
    }
    const links = erste.x - this.bild.width / 2 + r.x;
    const oben = erste.y - this.bild.height / 2 + r.y;
    const flaeche = { links, oben, rechts: links + r.breite, unten: oben + r.hoehe };
    const daempfung = aufBruecke
      ? aufDemDeck(flaeche, decksDer(this.szene))
      : unterDeck(flaeche, unter ?? []);
    this.bild
      .setPosition(erste.x, erste.y)
      .setAlpha(deckkraft * daempfung)
      .setDepth(tiefe ?? KEGELTIEFE);
  }

  entferne(): void {
    this.bild.destroy();
  }
}

/** Aussehen einer Lampe. */
export interface Lampenart {
  readonly farbe: number;
  readonly deckkraft: number;
  readonly halbmesser: number;
}

/** Eine Lampe: ihr Schein über dem Schleier, unsichtbar, solange etwas sie verdeckt. */
export class Lampe {
  private readonly schein: Bild;
  private frei: boolean | null = null;

  constructor(
    szene: Phaser.Scene,
    private readonly art: Lampenart,
  ) {
    const textur = lichttextur(szene, `schein:${art.halbmesser}`, maleSchein(art.halbmesser));
    this.schein = szene.add.image(0, 0, textur);
    this.schein.setTint(art.farbe).setBlendMode(Phaser.BlendModes.ADD).setDepth(SCHEINTIEFE);
  }

  /** `pruefeFrei` nur, wenn neu geprüft werden soll (sonst gilt das letzte Ergebnis). */
  zeige(ort: Ort | undefined, deckkraft: number, pruefeFrei: () => boolean, pruefe: boolean): void {
    if (ort && (pruefe || this.frei === null)) this.frei = pruefeFrei();
    this.schein.setVisible(ort !== undefined && this.frei === true);
    if (ort) this.schein.setPosition(ort.x, ort.y).setAlpha(this.art.deckkraft * deckkraft);
  }

  entferne(): void {
    this.schein.destroy();
  }
}

/** Könnte das Bild den Punkt decken (grob, ohne Rahmen und Pixel zu lesen)? */
const nah = (b: Bild | Phaser.GameObjects.Sprite, o: Ort): boolean =>
  Math.abs(b.x - o.x) <= b.displayWidth && Math.abs(b.y - o.y) <= b.displayHeight;

/** Liegt nichts über der Lampe: kein Bild aus `davor` (Wagen, Figuren), kein Möbel? */
export function lampeFrei(
  szene: Phaser.Scene,
  davor: readonly (Bild | Phaser.GameObjects.Sprite)[],
  o: Ort,
  tiefe: number,
): boolean {
  return (
    !davor.some((b) => b.depth > tiefe && nah(b, o) && decktPunkt(b, o.x, o.y)) &&
    !durchblickDer(szene)?.punktVerdeckt(o.x, o.y, tiefe)
  );
}
