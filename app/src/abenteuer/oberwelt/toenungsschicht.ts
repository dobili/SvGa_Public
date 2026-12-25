/**
 * Tönung in der Phaser-Szene: ein Schleier über dem Bildausschnitt (Nebel, Nacht, Abend) oder
 * Dunkelheit mit Lichtkreis um den Helden (Dunkel, mit Laterne vier Felder weit).
 *
 * Rolle im Gesamtbild: Teil von oberwelt/szene.ts, ausgelagert, damit die Szene klein bleibt. Die
 * Werte stehen in toenung.ts; Sepia ist ein CSS-Filter der Hülle (Oberwelt.tsx), hier nichts.
 * Leistung: Die Dunkelheit ist ein einziges vorgezeichnetes Bild (Canvas) mit Loch, das dem Helden
 * folgt; kein Zeichnen je Bild. Hat die dunkle Karte Lichtquellen (Grubenlampen, Laternen,
 * lichtquellen.ts), übernimmt lichtkarte.ts: Lampenlicht fest im Grundbild, das Heldenlicht wird
 * nur bei Bewegung neu herausradiert.
 * Übergang (Atmosphäre T6): Ein Wechsel während des Besuchs blendet in zwei Sekunden um (alter
 * Schleier aus, neuer ein); beim Betreten der Karte steht das Licht sofort. Gleitet das Tageslicht
 * (tageslicht.ts) von einer Lichtfarbe zur nächsten, wechselt dieselbe Fläche ihre Farbe in zwei
 * Sekunden, ohne Überblenden zweier Flächen (das hätte kurz doppelt gedunkelt). Gleiches Licht
 * wird nicht neu gesetzt.
 * Abends und nachts geben dieselben Lichtquellen über dem Schleier einen warmen Schein
 * (lampenschein.ts, Abendfotos 1.12.2026), stärker, je dunkler das Tageslicht; innen endet er an
 * den Wänden des Raums (scheinmaske.ts).
 * Mit derselben Stärke wird innen der Himmel im Fenster dunkel, und außen leuchten Fenster (glasschicht.ts).
 * Offene Flammen liegen über Schleier und Schein und bleiben hell (feuerglut.ts).
 * Abhängigkeiten: Phaser, toenung.ts, glasschicht.ts, feuerglut.ts, kameraregie.ts (sichtbare Fläche bei vergrößernder Kamera),
 * lichtkarte.ts, lichtquellen.ts, lampenschein.ts, scheinmaske.ts (nur der Typ).
 */
import Phaser from "phaser";
import { Feuerglut } from "./feuerglut";
import { Glasschicht } from "./glasschicht";
import { festerPunkt, sichtflaeche } from "./kameraregie";
import { Lampenschein } from "./lampenschein";
import { lampenscheinStaerke } from "./lampenscheinstaerke";
import { Lichtkarte } from "./lichtkarte";
import type { Lichtquelle } from "./lichtquellen";
import { setzeNachtstaerke } from "./nachtstaerke";
import type { Wandkarte } from "./scheinmaske";
import { DUNKEL_DECKKRAFT, lichtkreis, type Licht, type Schleier } from "./toenung";

/** Über allem, auch über fliegenden Vögeln (belebungsschicht.ts). */
const TIEFE = 200000;
/** Weicher Rand des Lichtkreises: Anteil des Halbmessers, auf dem das Licht ausläuft. */
const WEICHER_RAND = 0.35;
/** Dauer des Umblendens bei einem Lichtwechsel (ms, Atmosphäre T6). */
const UMBLENDEN_MS = 2000;

type Schicht = Phaser.GameObjects.Rectangle | Phaser.GameObjects.Image;

export class Toenungsschicht {
  private schleier: Phaser.GameObjects.Rectangle | null = null;
  private dunkel: Phaser.GameObjects.Image | null = null;
  /** Schon einmal gesetzt? Erst danach wird umgeblendet. */
  private gesetzt = false;
  /** Was gerade gezeigt wird (Vergleich, damit gleiches Licht nicht neu blendet). */
  private zuletzt: { licht: Licht; laterne: boolean } | null = null;
  /** Der laufende Farbwechsel des Tageslichts. */
  private farbwechsel: Phaser.Tweens.Tween | null = null;
  /** Lichtquellen der Karte und ihre Größe in Pixeln (setzeLichtquellen). */
  private lampen: { liste: readonly Lichtquelle[]; breite: number; hoehe: number } | null = null;
  /** Dunkelheit mit Lampen, solange sie gezeigt wird. */
  private lichtkarte: Lichtkarte | null = null;
  /** Warmer Schein der Lampen am Abend und in der Nacht (lampenschein.ts), über dem Schleier. */
  private readonly schein: Lampenschein;
  /** Fensterscheiben nach der Tageszeit (glasschicht.ts), an den Möbelbildern der Karte. */
  private glas: Glasschicht | null = null;
  /** Hell leuchtende Flammen der Feuer (feuerglut.ts), an den Möbelbildern der Karte. */
  private glut: Feuerglut | null = null;

  constructor(
    private readonly szene: Phaser.Scene,
    private readonly kachel: number,
    /** Innenraum: Der Lampenschein endet an den Wänden (scheinmaske.ts); draußen nicht. */
    private readonly innen = false,
  ) {
    this.schein = new Lampenschein(szene, TIEFE + 1);
  }

  /**
   * Lichtquellen der Karte (lichtquellen.ts) und ihre Größe in Pixeln; vor dem ersten `setze`.
   * Innen kennt der Schein die Wände der Karte (Ebene „waende“ mit Kollision, scheinmaske.ts).
   */
  setzeLichtquellen(liste: readonly Lichtquelle[], karte: Phaser.Tilemaps.Tilemap): void {
    const [breite, hoehe] = [karte.widthInPixels, karte.heightInPixels];
    this.lampen = liste.length > 0 ? { liste, breite, hoehe } : null;
    const waende = this.innen ? wandkarteAus(karte, this.kachel) : null;
    this.schein.setzeLampen(liste, breite, hoehe, waende);
    this.glas = new Glasschicht(this.szene, TIEFE + 1, { breite, hoehe });
    this.glut = new Feuerglut(this.szene, TIEFE + 2, TIEFE);
  }

  /**
   * Setzt das Licht neu (Tönung und Schleier) und ob der Held eine Laterne trägt. Mit `sofort`
   * ohne Umblenden: Erzählt eine Gesprächszeile die Nacht (`#licht:nacht`), ist sie in dieser
   * Zeile schon zu sehen (Spieltest Akt 3, 8.12.2026: „In der Nacht …“ stand zwei Sekunden lang
   * im Tageslicht, das Foto der Zeile war hell).
   */
  setze(licht: Licht, laterne: boolean, sofortGewuenscht = false): void {
    const staerke = lampenscheinStaerke(licht);
    if (licht.wach) this.glas?.setzeWache(licht.wach);
    this.glas?.zeige(staerke, sofortGewuenscht || !this.gesetzt);
    this.glut?.zeige(staerke, sofortGewuenscht || !this.gesetzt);
    // Für die Scheinwerfer der Fahrzeuge (scheinwerfer.ts).
    setzeNachtstaerke(this.szene, staerke, sofortGewuenscht || !this.gesetzt ? 0 : UMBLENDEN_MS);
    const vorher = this.zuletzt;
    if (vorher && gleich(vorher.licht, licht) && vorher.laterne === laterne) return;
    this.zuletzt = { licht, laterne };
    const sofort = sofortGewuenscht || !this.gesetzt;
    this.schein.zeige(staerke, sofort);
    if (!sofort && this.gleite(vorher?.licht ?? null, licht)) return;
    this.gesetzt = true;
    this.farbwechsel?.stop();
    this.blendeAus(this.schleier, sofort);
    this.blendeAus(this.dunkel, sofort, this.lichtkarte);
    this.schleier = null;
    this.dunkel = null;
    this.lichtkarte = null;
    if (licht.toenung === "dunkel") {
      this.dunkel = this.dunkelheit(laterne);
      this.blendeEin(this.dunkel, 1, sofort);
      return;
    }
    if (!licht.schleier) return;
    this.schleier = this.flaeche(licht.schleier);
    this.blendeEin(this.schleier, 1, sofort);
  }

  /**
   * Ein festes Objekt über dem ganzen Bild; die Kamera vergrößert auch feste Objekte um die
   * Bildmitte (Variante B, weltmassstab.ts), deshalb die sichtbare Fläche in Kartenpixeln.
   */
  private flaeche(schleier: Schleier): Phaser.GameObjects.Rectangle {
    const kamera = this.szene.cameras.main;
    const { sichtBreite, sichtHoehe } = sichtflaeche(kamera);
    const ecke = festerPunkt(kamera, 0, 0);
    const mischung = schleier.mischung ? Phaser.BlendModes.MULTIPLY : Phaser.BlendModes.NORMAL;
    return this.szene.add
      .rectangle(ecke.x, ecke.y, sichtBreite, sichtHoehe, schleier.farbe, schleier.deckkraft)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(TIEFE)
      .setBlendMode(mischung);
  }

  /**
   * Tageslicht zu Tageslicht: dieselbe Fläche wechselt ihre Farbe weich. Ausgabe: ob es so ging
   * (sonst blendet `setze` zwei Flächen über).
   */
  private gleite(vorher: Licht | null, licht: Licht): boolean {
    const alt = vorher?.schleier;
    const neu = licht.schleier;
    const flaeche = this.schleier;
    if (!flaeche || !alt?.mischung || !neu?.mischung) return false;
    this.farbwechsel?.stop();
    const von = Phaser.Display.Color.IntegerToColor(alt.farbe);
    const bis = Phaser.Display.Color.IntegerToColor(neu.farbe);
    this.farbwechsel = this.szene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: UMBLENDEN_MS,
      onUpdate: (t) => {
        const anteil = t.getValue() ?? 1;
        const mitte = Phaser.Display.Color.Interpolate.ColorWithColor(von, bis, 1, anteil);
        flaeche.setFillStyle(Phaser.Display.Color.GetColor(mitte.r, mitte.g, mitte.b), 1);
      },
    });
    return true;
  }

  /**
   * Die Dunkelheit: mit Lichtquellen die Lichtkarte (lichtkarte.ts), sonst das Bild mit einem
   * Loch um den Helden.
   */
  private dunkelheit(laterne: boolean): Phaser.GameObjects.Image {
    const halbmesser = lichtkreis(laterne) * this.kachel;
    if (this.lampen) {
      const { sichtBreite, sichtHoehe } = sichtflaeche(this.szene.cameras.main);
      const rand = Math.ceil(Math.max(sichtBreite, sichtHoehe));
      const { liste, breite, hoehe } = this.lampen;
      const angabe = { lichter: liste, breite, hoehe, rand, heldHalbmesser: halbmesser };
      this.lichtkarte = new Lichtkarte(this.szene, { ...angabe, tiefe: TIEFE });
      return this.lichtkarte.bild;
    }
    return this.szene.add.image(0, 0, this.dunkelbild(lichtkreis(laterne))).setDepth(TIEFE);
  }

  /** Alte Schicht entfernen, im Besuch mit Ausblenden; eine Lichtkarte samt ihren Texturen. */
  private blendeAus(
    schicht: Schicht | null,
    sofort: boolean,
    lichtkarte?: Lichtkarte | null,
  ): void {
    if (!schicht) return;
    const weg = () => (lichtkarte ? lichtkarte.zerstoere() : schicht.destroy());
    if (sofort) {
      weg();
      return;
    }
    this.szene.tweens.add({ targets: schicht, alpha: 0, duration: UMBLENDEN_MS, onComplete: weg });
  }

  /** Neue Schicht zeigen, im Besuch aus dem Nichts eingeblendet. */
  private blendeEin(schicht: Schicht, ziel: number, sofort: boolean): void {
    if (sofort) return;
    schicht.setAlpha(0);
    this.szene.tweens.add({ targets: schicht, alpha: ziel, duration: UMBLENDEN_MS });
  }

  /** Der Lichtkreis folgt dem Helden (Weltpixel). */
  folge(x: number, y: number): void {
    if (this.lichtkarte) this.lichtkarte.folge(x, y);
    else this.dunkel?.setPosition(x, y);
  }

  /** Ist es gerade dunkel (für Tests und Anzeige)? */
  istDunkel(): boolean {
    return this.dunkel !== null;
  }

  /**
   * Ein Bild doppelter Bildschirmgröße, schwarz bis auf ein weiches Loch in der Mitte; einmal je
   * Halbmesser gezeichnet. So deckt es den Bildausschnitt, wo der Held auch steht.
   */
  private dunkelbild(felder: number): string {
    const schluessel = `dunkel:${felder}`;
    if (this.szene.textures.exists(schluessel)) return schluessel;
    const { sichtBreite, sichtHoehe } = sichtflaeche(this.szene.cameras.main);
    const breite = Math.max(1, Math.ceil(sichtBreite * 2));
    const hoehe = Math.max(1, Math.ceil(sichtHoehe * 2));
    const textur = this.szene.textures.createCanvas(schluessel, breite, hoehe);
    const ctx = textur?.getContext();
    if (!textur || !ctx) return schluessel;
    ctx.fillStyle = `rgba(0, 0, 0, ${DUNKEL_DECKKRAFT})`;
    ctx.fillRect(0, 0, breite, hoehe);
    const halbmesser = felder * this.kachel;
    const verlauf = ctx.createRadialGradient(
      breite / 2,
      hoehe / 2,
      halbmesser * (1 - WEICHER_RAND),
      breite / 2,
      hoehe / 2,
      halbmesser,
    );
    verlauf.addColorStop(0, "rgba(0, 0, 0, 1)");
    verlauf.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = verlauf;
    ctx.fillRect(0, 0, breite, hoehe);
    textur.refresh();
    return schluessel;
  }
}

/** Name der Kachelebene mit den Wänden (szene.ts, EBENEN). */
const WANDEBENE = "waende";

/**
 * Die Wände einer Karte für den Lampenschein: Kacheln der Ebene „waende“ mit Kollision.
 * Sonderfall: Karte ohne diese Ebene → null (Schein ohne Maske).
 */
function wandkarteAus(karte: Phaser.Tilemaps.Tilemap, kachel: number): Wandkarte | null {
  if (!karte.getLayer(WANDEBENE)) return null;
  return {
    breite: karte.width,
    hoehe: karte.height,
    kachel,
    wand: (x, y) => karte.getTileAt(x, y, false, WANDEBENE)?.collides === true,
  };
}

/** Gleiches Licht: gleicher Name und gleicher Schleier. */
function gleich(a: Licht, b: Licht): boolean {
  const x = a.schleier;
  const y = b.schleier;
  const gleicherSchleier =
    x === y ||
    (x !== null &&
      y !== null &&
      x.farbe === y.farbe &&
      x.deckkraft === y.deckkraft &&
      x.mischung === y.mischung);
  return a.toenung === b.toenung && gleicherSchleier;
}
