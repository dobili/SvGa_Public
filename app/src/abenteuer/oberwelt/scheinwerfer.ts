/**
 * Scheinwerfer und Rücklichter fahrender und wartender Fahrzeuge bei Nacht (Wunsch des Autors,
 * 24.12.2026), mit derselben Lichttechnik wie Laternen und leuchtende Fenster, ohne neue Bilder.
 *
 * Je Fahrzeug:
 * - je Scheinwerfer ein weicher, warmer Lichtkegel in Fahrtrichtung, beide in einer Textur, addiert, über dem Boden und unter
 *   allem, was darauf steht (Figuren, Laternen, Häuser); der Nachtschleier dunkelt ihn mit ab.
 *   Unter einem Brückendeck bleibt nur ein Hauch davon (lichtkegel.ts, unterDeck).
 * - je Lampe (fahrzeuglampen.ts) ein kleiner Schein mit hellem Kern über dem Schleier, nur wo nichts
 *   die Lampe verdeckt (Dach, Baum, Brücke, anderer Wagen, Figur).
 * Rücklichter ebenso in Rot. Bei einem Zug hat der erste Wagen die Scheinwerfer, der letzte die
 * Rücklichter. Stärke: nachtstaerke.ts, also mit den Laternen ab der Dämmerung. Alles wandert mit
 * der ungerundeten Lage des Wagens und ruckelt deshalb nicht dagegen.
 * Geparkte Autos sind Möbel, keine Fahrzeuge, und bleiben dunkel.
 * Leistung: tagsüber nichts; nachts nur für Fahrzeuge im Bild ein Kegelbild und höchstens vier Lampen
 * (lichtbild.ts).
 * Rolle im Gesamtbild: Teil von verkehrsschicht.ts. Abhängigkeiten: Phaser, lichtbild.ts, fahrzeuglampen.ts.
 * Beispiel: Maple Falls, 22 Uhr: Ein Auto fährt nach rechts, vor ihm ein flacher Kegel von 4 Feldern.
 */
import Phaser from "phaser";
import { decksUeber } from "./bruecke";
import { BODENTIEFE } from "./zeichentiefe";
import type { Himmel } from "./fahrzeugbogen";
import { dichteVon, himmelVon } from "./fahrzeugbogen";
import { lampenVon } from "./fahrzeuglampen";
import {
  aufDeck,
  Kegel,
  Lampe,
  lampeFrei,
  merkeDecks,
  type Bild,
  type Lampenart,
} from "./lichtbild";
import { richtungsvektor, type Kegelform, type Lichtflaeche, type Ort } from "./lichtkegel";
import { nachtstaerke } from "./nachtstaerke";
import type { Fahrzeug } from "./verkehr";
import type { Wagenlage } from "./wagenlage";

/** Kegel der Straßenfahrzeuge und Züge. */
const FORM: Readonly<Record<"strasse" | "zug", Kegelform>> = {
  strasse: { reichweite: 62, breite: 4, hoehe: 4 },
  zug: { reichweite: 96, breite: 4, hoehe: 14 },
};
/** Farben und Deckkraft bei voller Nacht. */
const KEGEL = { farbe: 0xffd9a0, deckkraft: 0.85 } as const;
const VORN: Lampenart = { farbe: 0xffe4b8, deckkraft: 1, halbmesser: 6 };
const HINTEN: Lampenart = { farbe: 0xff3424, deckkraft: 0.85, halbmesser: 4 };
/** So groß ist eine Figur höchstens: Rand beim Aussortieren außerhalb des Bildes. */
const FIGUR_PX = 48;
/** Nur in jedem sechsten Bild (zehnmal je Sekunde) wird geprüft, was eine Lampe verdeckt (Leistung). */
const PRUEFE_JEDES = 6;
/** So viel bleibt von einer Lampe unter dem Glas einer Brücke: nie heller als ihr Wagen darunter. */
const LAMPE_UNTER_DECK = 0.3;
/** So viel vom Abstand der Lampen sieht man seitlich als Höhe (Boden schräg von oben). */
const SEITLICH_HOEHER = 0.35;

/** Die Lichter eines Fahrzeugs; Lampen entstehen, wenn eine Richtung sie braucht. */
interface Lichter {
  readonly kegel: Kegel;
  readonly vorn: Lampe[];
  readonly hinten: Lampe[];
}
/** Ein Fahrzeug im Bild (verkehrsschicht.ts): Bilder und Lagen seiner Wagen. */
interface Darstellung {
  readonly bilder: readonly Bild[];
  readonly wagen: readonly Wagenlage[];
}

/** Die Lampen eines Wagens in Weltpixeln, vorn oder hinten; `himmel` statt seiner Richtung. */
export function lampenorte(
  w: Wagenlage,
  seite: "vorn" | "hinten",
  himmel: Himmel = himmelVon(w.lage.richtung),
): readonly Ort[] {
  const { angabe } = w.bogen;
  const d = dichteVon(angabe);
  return lampenVon(w.teil, himmel, angabe.zelle)[seite].map(([x, y]) => ({
    x: w.x + (x + 0.5 - angabe.zelle / 2) / d,
    y: w.y + (y + 0.5 - angabe.zelle / 2) / d,
  }));
}

/**
 * Wo die Kegel beginnen: an jeder sichtbaren Lampe, dazu an der verdeckten zweiten, die man nur an
 * ihrem Licht ahnt: seitlich etwas höher am Boden (hinter der ersten), schräg nach oben auf der
 * abgewandten Seite, nach oben beide an der Vorderkante. Züge nach dem gezeichneten Bild: seitlich und
 * schräg nach oben eine Lampe.
 * Beispiel: Pkw nach O, Lampe (69, 49) → zweiter Kegel an derselben Stelle, 5 Pixel höher.
 */
export function kegelquellen(w: Wagenlage, zug: boolean): readonly Ort[] {
  const vorn = lampenorte(w, "vorn");
  const v = richtungsvektor(w.lage.richtung);
  if (v.x === 0 && v.y < 0) {
    return lampenorte(w, "vorn", "S").map((o) => ({ x: o.x, y: w.grundriss.y }));
  }
  const [eine] = vorn;
  if (!eine || vorn.length > 1 || zug) return vorn;
  // Abstand der beiden Lampen aus einer Ansicht, die beide zeigt.
  const [a, b] = lampenorte(w, "vorn", v.y === 0 ? "S" : "SO");
  if (!a || !b) return vorn;
  const [dx, dy] = [Math.abs(a.x - b.x), Math.abs(a.y - b.y)];
  if (v.y === 0) return [eine, { x: eine.x, y: eine.y - dx * SEITLICH_HOEHER }];
  return [eine, { x: eine.x - Math.sign(v.x) * dx, y: eine.y - dy }];
}

/** Die Lichter aller Fahrzeuge einer Karte. */
export class Scheinwerfer {
  private readonly jeFahrzeug = new Map<number, Lichter>();
  /** Fahrzeuge und Figuren im Bild: Was davon vor einer Lampe steht, verdeckt ihren Schein. */
  private davor: readonly (Bild | Phaser.GameObjects.Sprite)[] = [];
  private sicht: Phaser.Geom.Rectangle | null = null;
  /** Wird in diesem Bild geprüft, was die Lampen verdeckt? */
  private pruefe = true;
  private bildnummer = 0;

  /** `decks`: Brückendecks der Karte in Kartenpixeln (bruecke.ts). */
  constructor(
    private readonly szene: Phaser.Scene,
    private readonly decks: readonly Lichtflaeche[],
  ) {
    merkeDecks(szene, decks);
  }

  /** Führt nach dem Zeichnen der Fahrzeuge alle Lichter nach (Lage und Tiefe stehen dann). */
  zeige(fahrzeuge: readonly Fahrzeug[], bilder: ReadonlyMap<number, Darstellung>): void {
    const staerke = nachtstaerke(this.szene);
    if (staerke === 0) {
      for (const id of [...this.jeFahrzeug.keys()]) this.entferne(id);
      return;
    }
    this.sicht = this.szene.cameras.main.worldView;
    this.pruefe = this.bildnummer++ % PRUEFE_JEDES === 0;
    if (this.pruefe) this.sammleDavor(bilder);
    for (const f of fahrzeuge) {
      const d = bilder.get(f.id);
      if (d) this.zeigeEines(f.id, d, f.route.art === "zug" ? "zug" : "strasse", staerke);
    }
  }

  private sammleDavor(bilder: ReadonlyMap<number, Darstellung>): void {
    const figuren = this.szene.children.list.filter(
      (o): o is Phaser.GameObjects.Sprite =>
        o instanceof Phaser.GameObjects.Sprite && o.visible && this.nahImBild(o, 0),
    );
    this.davor = [...[...bilder.values()].flatMap((d) => d.bilder), ...figuren];
  }

  /** Liegt der Punkt im Bild, mit so viel Rand (Spielpixel)? */
  private nahImBild(o: Ort, rand: number): boolean {
    const s = this.sicht;
    const weit = rand + FIGUR_PX;
    return (
      !!s && o.x > s.x - weit && o.x < s.right + weit && o.y > s.y - weit && o.y < s.bottom + weit
    );
  }

  /** Lichter eines Fahrzeugs: Kegel und Lampen am ersten, Rücklichter am letzten Wagen. */
  private zeigeEines(id: number, d: Darstellung, art: keyof typeof FORM, staerke: number): void {
    const [erster, letzter] = [d.wagen[0], d.wagen.at(-1)];
    const form = FORM[art];
    const rand = (w: Wagenlage) => form.reichweite + w.grundriss.breite;
    if (!erster || !letzter || !d.wagen.some((w) => this.nahImBild(w, rand(w)))) {
      this.entferne(id);
      return;
    }
    const lichter = this.jeFahrzeug.get(id) ?? this.neu(id);
    // Am Anfang und Ende der Route blenden die Wagen, und ihre Lichter mit.
    const alpha = (w: Wagenlage) => staerke * (d.bilder[w.index]?.alpha ?? 0);
    lichter.kegel.zeige({
      quellen: kegelquellen(erster, art === "zug"),
      richtung: erster.lage.richtung,
      form,
      deckkraft: KEGEL.deckkraft * alpha(erster),
      unter: this.decksUeber(erster),
    });
    this.stelle(
      lichter.vorn,
      VORN,
      lampenorte(erster, "vorn"),
      d.bilder[erster.index],
      staerke,
      this.decksUeber(erster),
    );
    this.stelle(
      lichter.hinten,
      HINTEN,
      lampenorte(letzter, "hinten"),
      d.bilder[letzter.index],
      staerke,
      this.decksUeber(letzter),
    );
  }

  /** Die Decks, unter denen der Wagen durchfährt; auf einer Brücke leuchtet er voll (bruecke.ts). */
  private decksUeber(w: Wagenlage): readonly Lichtflaeche[] {
    return decksUeber(w.lage.winkel, this.decks);
  }

  /** Das Fahrzeug ist fort (oder es ist Tag): seine Lichter auch. */
  entferne(id: number): void {
    const lichter = this.jeFahrzeug.get(id);
    if (!lichter) return;
    for (const l of [lichter.kegel, ...lichter.vorn, ...lichter.hinten]) l.entferne();
    this.jeFahrzeug.delete(id);
  }

  private neu(id: number): Lichter {
    const lichter = { kegel: new Kegel(this.szene, KEGEL.farbe), vorn: [], hinten: [] };
    this.jeFahrzeug.set(id, lichter);
    return lichter;
  }

  /** Stellt die Lampen eines Wagens an ihre Punkte; überzählige bleiben unsichtbar. */
  private stelle(
    lampen: Lampe[],
    art: Lampenart,
    orte: readonly Ort[],
    wagen: Bild | undefined,
    staerke: number,
    decks: readonly Lichtflaeche[],
  ): void {
    while (lampen.length < orte.length) lampen.push(new Lampe(this.szene, art));
    // Tiefe des gezeichneten Bildes: Unter einer Brücke legt bruecke.ts es unter das Deck. Flache
    // Bilder (auch der Glasboden) verdecken keine Lampe, das Deck dämpft sie nur (LAMPE_UNTER_DECK).
    const { depth = 0, alpha = 0 } = wagen ?? {};
    lampen.forEach((lampe, i) => {
      const o = orte[i];
      const frei = () =>
        o !== undefined && lampeFrei(this.szene, this.davor, o, Math.max(depth, BODENTIEFE));
      const unterDeck = o !== undefined && aufDeck(this.szene, o, decks) ? LAMPE_UNTER_DECK : 1;
      lampe.zeige(o, staerke * alpha * unterDeck, frei, this.pruefe);
    });
  }
}
