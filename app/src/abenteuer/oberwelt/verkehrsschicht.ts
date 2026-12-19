/**
 * Verkehrsschicht (Wunsch des Autors, 11.12.2026): zeichnet die Fahrzeuge der Routen einer Karte
 * (verkehr.ts) in Phaser, sperrt mit ihrem Körper den Helden und sagt ihnen, wer im Weg steht.
 *
 * Rolle im Gesamtbild: szene.ts legt die Schicht in create() an und ruft `aktualisiere` je Bild.
 * Die Regeln (Takt, Halten, Anfahren, Verschwinden außer Sicht) stehen in verkehr.ts; hier nur
 * Bild, Körper und Belegung. Bilder: bis die Fahrzeugbögen da sind (Absprache mit S3) das Möbelbild
 * gleichen Namens, wenn die Karte es geladen hat (moebel.ts), sonst ein Platzhalterrechteck.
 * Abhängigkeiten: Phaser, verkehr.ts, verkehrsroute.ts, heldkoerper.ts, moebel.ts (Typ).
 * Beispiel: Desert Springs, Hauptstraße: alle ein bis zwei Minuten ein Pickup von links bis zum
 * Bahnhof; steht der Held auf der Fahrbahn, hält es ein bis zwei Felder vor ihm und fährt an, wenn er geht.
 * Fahrende und stehende Fahrzeuge sperren den Helden; ihre Felder (`belegtesFeld`) meiden Statisten,
 * Tiere und Wege aus `#gehe` (verkehrsbelegung.ts, Befund des Autors 19.12.2026). Jede Route hat
 * ihre eigene Größe der Bögen nach ihrer Spur (fahrzeugpassung.ts).
 * Sonderfälle: Steht ein Fahrzeug schon auf dem Helden (er lief seitlich hinein), schaltet sein
 * Körper ab, bis beide frei sind: Der Held wird nie eingeklemmt.
 */
import Phaser from "phaser";
import type { Feld } from "./belebung";
import { brueckenflaechen, tiefeUnterBruecke, type Brueckenflaeche } from "./bruecke";
import { liesFahrbahnen, spurlage, type Fahrbahn } from "./fahrbahn";
import { passeBoegenAn } from "./fahrzeugpassung";
import { routenMitGegenverkehr, verkehrsbelegung } from "./verkehrsbelegung";
import type { Moebel } from "./moebel";
import { blendeStandbilder, standbilder, type Standbild } from "./standbild";
import {
  bildnummer,
  dichteVon,
  fahrzeuglaenge,
  gleislage,
  KUPPLUNG_PX,
  ladeFahrzeugbilder,
  teileVon,
  wagenlaenge,
  type Fahrzeugbild,
} from "./fahrzeugbogen";
import {
  FAHRZEUGLAENGE,
  fahreAb,
  fahrzeugfelder,
  lageVon,
  neuerVerkehr,
  schrittVerkehr,
  setzeZumHalt,
  stelleAnDenHalt,
  wartetAufFeld,
  type Belegt,
  type Fahrzeug,
  type Sicht,
  type Verkehr,
} from "./verkehr";
import { laenge, lageBei, streckeZu, type Lage, type Route } from "./verkehrsroute";

/** Platzhalter: Textur und Farbe, bis ein Bild da ist. */
const PLATZHALTER = "verkehr:platzhalter";
const PLATZHALTER_FARBE = 0x8a3b2e;
/** Längster Rechenschritt (Sekunden), damit ein Ruckler kein Fahrzeug durch den Helden springt. */
const LAENGSTER_SCHRITT = 0.1;
const MS_JE_S = 1000;
/** Untergrenze des Routentempos für die Fahrbilder (Felder je Sekunde; Tempo 0 hieße teilen durch 0). */
const KLEINSTES_TEMPO = 1;

/** Deckkraft an einer Stelle der Route: über ein Feld am Anfang ein-, am Ende ausblenden. */
const randblende = (r: Route, strecke: number): number =>
  Phaser.Math.Clamp(Math.min(strecke, laenge(r) - strecke), 0, 1);

/** Texturschlüssel eines Fahrzeugbogens. */
const bogenschluessel = (teil: string) => `fahrzeug:${teil}`;

/** Ein Fahrzeug im Bild: ein Bild je Wagen (Auto: eins), dazu der Körper, der den Helden sperrt. */
interface Darstellung {
  readonly bilder: Phaser.GameObjects.Image[];
  readonly sperre: Phaser.GameObjects.Rectangle;
}

/** Proben setzen `window.__verkehrSofort = true`: kein Warten auf den ersten Takt. */
const verkehrSofort = () => (globalThis as { __verkehrSofort?: unknown }).__verkehrSofort === true;
/** Fährt das Fahrzeug nach rechts (auch schräg)? */
const nachRechts = (l: Lage) => l.richtung.toLowerCase().includes("rechts");
/**
 * Blick des Katalogbildes (moebel.json `blick`: links, rechts, oben, unten). Ohne Angabe „links“:
 * So sind die Autos im Katalog gezeichnet (rvAutoBlau, Foto 11.12.2026: Rücklichter rechts).
 */
const bildblick = (m: Moebel | undefined): string => {
  const angabe: { readonly blick?: unknown } = m?.angabe ?? {};
  return typeof angabe.blick === "string" ? angabe.blick : "links";
};
/** Fährt es senkrecht (oben oder unten)? */
const senkrecht = (l: Lage) => l.richtung === "oben" || l.richtung === "unten";
/** Fährt es schräg (in einer Kurve, Hinweis des Hauptchats 19.12.2026)? */
const schraeg = (l: Lage) => !senkrecht(l) && l.richtung !== "links" && l.richtung !== "rechts";

export class Verkehrsschicht {
  private readonly verkehr: Verkehr;
  private readonly darstellungen = new Map<number, Darstellung>();
  private readonly gruppe: Phaser.Physics.Arcade.StaticGroup;
  /** Bögen der Fahrzeuge (S3); bis sie geladen sind, fährt nichts. */
  private boegen: Readonly<Record<string, Fahrzeugbild>> = {};
  /** Dieselben Bögen je Route, in ihre Spur eingepasst (fahrzeugpassung.ts). */
  private routenboegen = new Map<string, Readonly<Record<string, Fahrzeugbild>>>();
  /** Felder unter den Fahrzeugen jetzt (Figuren warten davor, verkehrsbelegung.ts). */
  private felder = new Set<string>();
  private geladen = false;
  /** Gemessene Straßenquerschnitte der Karte (fahrbahn.ts): Autos liegen in ihrer Spur. */
  private readonly fahrbahnen: readonly Fahrbahn[];
  private readonly bruecken: readonly Brueckenflaeche[];
  private readonly standbilder: readonly Standbild[]; // gemalte Busse am Halt (standbild.ts)

  constructor(
    private readonly szene: Phaser.Scene,
    karte: object,
    private readonly moebel: readonly Moebel[],
    private readonly kachel: number,
    private readonly held: Phaser.Physics.Arcade.Sprite,
  ) {
    const laengeVon = (b: string, r: Route) => this.laenge(b, r);
    this.verkehr = neuerVerkehr(routenMitGegenverkehr(karte), Math.random, laengeVon);
    this.fahrbahnen = liesFahrbahnen(karte);
    this.bruecken = brueckenflaechen(moebel, kachel);
    this.standbilder = standbilder(moebel, this.verkehr.routen, kachel);
    this.gruppe = szene.physics.add.staticGroup();
    szene.physics.add.collider(held, this.gruppe);
    if (!szene.textures.exists(PLATZHALTER)) this.erzeugePlatzhalter();
    if (!this.leer) void this.ladeBoegen();
    // Fotos und Proben (verkehrsfoto.spec.ts): das erste Fahrzeug je Route kommt sofort.
    if (!verkehrSofort()) return;
    for (const r of this.verkehr.routen) this.verkehr.bisNaechstes.set(r.name, 0);
    (globalThis as { __verkehrsschicht?: Verkehrsschicht }).__verkehrsschicht = this; // Probe liest
  }

  /** Hat die Karte Verkehr? Ohne Routen rechnet die Schicht nichts. */
  get leer(): boolean {
    return this.verkehr.routen.length === 0;
  }

  /** Die Fahrzeuge jetzt (Tests, Durchlauf). */
  fahrzeuge(): readonly Fahrzeug[] {
    return this.verkehr.fahrzeuge;
  }

  /** Ein Bild weiter; belegt sind Held, Figuren, Begleiter und was die Belebung meldet (tierweg.ts). */
  aktualisiere(deltaMs: number, held: Feld, belebung?: Belegt): void {
    if (this.leer || !this.geladen) return;
    const belegt = verkehrsbelegung(this.szene, held, this.kachel, belebung ?? null);
    const dt = Math.min(deltaMs / MS_JE_S, LAENGSTER_SCHRITT);
    for (const f of schrittVerkehr(this.verkehr, dt, this.sicht(), belegt)) this.entferne(f);
    const heldfeld = { x: Math.round(held.x), y: Math.round(held.y) };
    for (const f of this.verkehr.fahrzeuge) this.zeige(f, heldfeld);
    for (const d of this.darstellungen.values()) this.unterBruecken(d);
    this.felder = fahrzeugfelder(this.verkehr.fahrzeuge);
    blendeStandbilder(this.szene, this.standbilder, this.verkehr.fahrzeuge);
  }

  /** Proben (verkehrsfoto.spec.ts): Auf jeder Route kommt das nächste Fahrzeug sofort. */
  sofort(): void {
    for (const r of this.verkehr.routen) this.verkehr.bisNaechstes.set(r.name, 0);
  }

  /** Bilder der Fahrzeuge (Probe verkehrsfoto.spec.ts): Lage, Tiefe, Sichtbarkeit, Textur. */
  bildlagen(): readonly object[] {
    const erste = [...this.darstellungen.values()].flatMap(({ bilder: [b] }) => (b ? [b] : []));
    return erste.map((b) => ({
      ...{ x: b.x, y: b.y, tiefe: b.depth, sichtbar: b.visible, alpha: b.alpha },
      ...{ textur: b.texture.key, rahmen: b.frame.name, breite: b.displayWidth },
    }));
  }

  /** Steht auf diesem Feld ein Fahrzeug (fahrend oder stehend)? Für Figuren und `#gehe`. */
  readonly belegtesFeld = (x: number, y: number): boolean => this.felder.has(`${x},${y}`);

  /** Sind die Bögen geladen (vorher setzt die Schicht keine Fahrzeuge ein)? */
  get bereit(): boolean {
    return this.leer || this.geladen;
  }

  /**
   * Story-Fahrt `ankunft` (fahrzeugregie.ts): ein Fahrzeug der Route fährt bis zu ihrem Halt und
   * bleibt dort stehen. Ausgabe: das Fahrzeug, oder null (keine Route, Anfang besetzt).
   */
  ankunft(routenname: string): Fahrzeug | null {
    const r = this.verkehr.routen.find((x) => x.name === routenname);
    if (!r) return null;
    // Steht schon eines am Halt (Routeneigenschaft `steht`), ist es angekommen: kein zweites.
    const da = this.verkehr.fahrzeuge.find((x) => x.route.name === r.name && x.haltBei !== null);
    if (da) return da;
    const halt = r.halt ? streckeZu(r, r.halt) : null;
    return setzeZumHalt(this.verkehr, r, halt);
  }

  /** Story-Fahrt `abfahrt`: das gehaltene Fahrzeug der Route fährt weiter bis zum Ende. */
  abfahrt(routenname: string): Fahrzeug | null {
    const f = this.verkehr.fahrzeuge.find((x) => x.route.name === routenname && x.haltBei !== null);
    if (f) fahreAb(f);
    return f ?? null;
  }

  /**
   * Lädt die Bögen aller Bilder der Routen aus dem Paket und dann in Phaser; danach fährt der
   * Verkehr. Ohne Bögen (ohne gekaufte Grafik) fahren Katalogbilder oder Platzhalter.
   */
  private async ladeBoegen(): Promise<void> {
    try {
      this.boegen = await ladeFahrzeugbilder(this.verkehr.routen.flatMap((r) => r.bilder));
    } catch (fehler) {
      console.warn("Fahrzeugbögen nicht geladen", fehler);
    }
    const lader = this.szene.load;
    const neu = Object.entries(this.boegen).filter(
      ([t]) => !this.szene.textures.exists(bogenschluessel(t)),
    );
    for (const [teil, b] of neu) {
      const groesse = { frameWidth: b.angabe.zelle, frameHeight: b.angabe.zelle };
      lader.spritesheet(bogenschluessel(teil), b.adresse, groesse);
    }
    if (neu.length === 0) return this.alsGeladen();
    lader.once(Phaser.Loader.Events.COMPLETE, this.alsGeladen);
    lader.start();
  }

  /** Bögen geladen: jedes Fahrzeug in die schmalste Spur seiner Route einpassen (fahrzeugpassung.ts). */
  private readonly alsGeladen = (): void => {
    const { szene, boegen, verkehr, fahrbahnen, kachel } = this;
    this.routenboegen = passeBoegenAn(
      szene,
      boegen,
      verkehr.routen,
      fahrbahnen,
      kachel,
      bogenschluessel,
    );
    this.geladen = true;
    // Routen mit `steht` (verkehrsroute.ts): das Fahrzeug wartet schon am Halt.
    for (const r of verkehr.routen) {
      if (r.stehtAmHalt && r.halt) stelleAnDenHalt(verkehr, r, streckeZu(r, r.halt));
    }
  };

  /** Die Bögen einer Route (eingepasst), vor dem Einpassen die geladenen. */
  private boegenVon(r: Route): Readonly<Record<string, Fahrzeugbild>> {
    return this.routenboegen.get(r.name) ?? this.boegen;
  }

  /** Länge eines Fahrzeugs in Feldern: aus dem Bogen, sonst Katalogbild (Breite oder Höhe). */
  private laenge(bild: string, r: Route): number {
    const ausBogen = fahrzeuglaenge(bild, this.boegenVon(r), this.kachel);
    if (ausBogen !== null) return ausBogen;
    const m = this.moebel.find((x) => x.name === bild);
    if (!m) return FAHRZEUGLAENGE;
    const seitlich = bildblick(m) !== "oben" && bildblick(m) !== "unten";
    return Math.max(1, (seitlich ? m.angabe.breite : m.angabe.hoehe) / this.kachel);
  }

  /** Kameraausschnitt in Feldern. */
  private sicht(): Sicht {
    const w = this.szene.cameras.main.worldView;
    const k = this.kachel;
    return { links: w.x / k, oben: w.y / k, rechts: w.right / k, unten: w.bottom / k };
  }

  private zeige(f: Fahrzeug, heldfeld: Feld): void {
    const d = this.darstellungen.get(f.id) ?? this.neueDarstellung(f);
    const l = lageVon(f);
    const k = this.kachel;
    const mitte = { x: (l.x + 0.5) * k, y: (l.y + 0.5) * k };
    if (this.mitBoegen(f.bild)) this.zeigeBoegen(f, d);
    else this.zeigeKatalogbild(f, d.bilder[0], l, randblende(f.route, f.strecke));
    const lang = f.laenge * k;
    // Schräg (Kurve): nur die Mitte sperrt, sonst stünde eine unsichtbare Kante neben dem Bild.
    const [breite, hoehe] = schraeg(l) ? [k, k] : senkrecht(l) ? [k, lang] : [lang, k];
    d.sperre.setPosition(mitte.x, mitte.y).setSize(breite, hoehe);
    const koerper = d.sperre.body as Phaser.Physics.Arcade.StaticBody;
    koerper.setSize(breite, hoehe).position.set(mitte.x - breite / 2, mitte.y - hoehe / 2);
    // Fahrend und stehend (Befund des Autors 19.12.2026: Figur lief durch einen Pkw); nie einklemmen,
    // und wer im Stand auf den Helden wartet, lässt ihn vorbei (S17 am Diner, sonst Verklemmung).
    koerper.enable = !this.ueberlapptHeld(koerper) && !wartetAufFeld(f, heldfeld);
  }

  /** Unter einer Brücke liegt jeder Wagen unter Deck und Aufbauten (bruecke.ts). */
  private unterBruecken(d: Darstellung): void {
    if (this.bruecken.length === 0) return;
    for (const b of d.bilder) {
      const tiefe = tiefeUnterBruecke(this.bruecken, b.x, b.depth);
      if (tiefe !== null) b.setDepth(tiefe);
    }
  }

  /** Haben alle Wagen des Fahrzeugs einen Bogen? */
  private mitBoegen(bild: string): boolean {
    return teileVon(bild).every((t) => this.boegen[t] !== undefined);
  }

  /**
   * Wagen für Wagen von vorn nach hinten auf der Route (Züge biegen so sauber um die Ecke): Spalte
   * nach der eigenen Richtung, Fahrbild nach der Zeit, Unterkante des Wagens auf der Unterkante
   * des Felds (Tiefe danach), Züge mit `gleismitte` auf der Gleismitte (fahrzeugbogen.ts). Jeder Wagen blendet für sich
   * am Routenende aus und am Anfang ein (ein Zug fährt Wagen für Wagen in den Bahnhof).
   */
  private zeigeBoegen(f: Fahrzeug, d: Darstellung): void {
    const k = this.kachel;
    let vorn = f.strecke + f.laenge / 2;
    const zug = f.route.art === "zug";
    teileVon(f.bild).forEach((teil, i) => {
      const b = this.boegenVon(f.route)[teil];
      const bild = d.bilder[i];
      if (!b || !bild) return;
      const lang = wagenlaenge(b.angabe) / k;
      const strecke = vorn - lang / 2;
      // Im Bogen zeigt jeder Wagen das Bild nach der Tangente an seiner Mitte (8 Richtungen, S3).
      const l = lageBei(f.route, strecke);
      vorn -= lang + KUPPLUNG_PX / k;
      const lage = (zug && gleislage(b.angabe, l, k)) || spurlage(b, l, k, this.fahrbahnen);
      // Fahrbilder nach der Strecke, nicht der Uhr: Wer steht, wackelt nicht (Befund 0.3.201).
      bild.setFrame(
        bildnummer(b.angabe, l.richtung, f.strecke / Math.max(f.route.tempo, KLEINSTES_TEMPO)),
      );
      bild.setPosition(lage.x, lage.y).setDepth(lage.tiefe);
      bild.setAlpha(randblende(f.route, strecke));
    });
  }

  /** Bis zu den Bögen: Katalogbild (gespiegelt nach Blick) oder Platzhalter, auf der Fußlinie. */
  private zeigeKatalogbild(
    f: Fahrzeug,
    bild: Phaser.GameObjects.Image | undefined,
    l: Lage,
    alpha: number,
  ): void {
    if (!bild) return;
    const fuss = (l.y + 1) * this.kachel;
    bild
      .setPosition((l.x + 0.5) * this.kachel, fuss)
      .setDepth(fuss)
      .setAlpha(alpha);
    const blick = bildblick(this.moebel.find((x) => x.name === f.bild));
    const gespiegelt = blick === "links" ? nachRechts(l) : blick === "rechts" && !nachRechts(l);
    bild.setFlipX(gespiegelt && !senkrecht(l));
    if (bild.texture.key === PLATZHALTER) bild.setAngle(senkrecht(l) ? 90 : 0);
  }

  /** Liegt der Körper schon auf dem Helden? Dann sperrt er nicht (nie einklemmen). */
  private ueberlapptHeld(koerper: Phaser.Physics.Arcade.StaticBody): boolean {
    const h = this.held.body as Phaser.Physics.Arcade.Body;
    return (
      h.right > koerper.x &&
      h.x < koerper.x + koerper.width &&
      h.bottom > koerper.y &&
      h.y < koerper.y + koerper.height
    );
  }

  private neueDarstellung(f: Fahrzeug): Darstellung {
    const sperre = this.szene.add.rectangle(0, 0, this.kachel, this.kachel).setVisible(false);
    this.gruppe.add(sperre);
    const bilder = this.mitBoegen(f.bild)
      ? teileVon(f.bild).map((t) => this.bogenbild(t, f.route))
      : [this.katalogbild(f)];
    const d = { bilder, sperre };
    this.darstellungen.set(f.id, d);
    return d;
  }

  /** Bild eines Wagens aus seinem Bogen, bei doppelter Dichte halb so groß gezeichnet. */
  private bogenbild(teil: string, r: Route): Phaser.GameObjects.Image {
    const b = this.boegenVon(r)[teil];
    const bild = this.szene.add.image(0, 0, bogenschluessel(teil), 0);
    return b ? bild.setScale(1 / dichteVon(b.angabe)) : bild;
  }

  private katalogbild(f: Fahrzeug): Phaser.GameObjects.Image {
    const m = this.moebel.find((x) => x.name === f.bild);
    const mitBild = m !== undefined && this.szene.textures.exists(m.schluessel);
    const bild = mitBild
      ? this.szene.add.image(0, 0, m.schluessel, m.rahmen ? m.name : undefined)
      : this.szene.add.image(0, 0, PLATZHALTER);
    bild.setOrigin(0.5, 1);
    // Bögen sind feiner als das Spielraster (feinbild.ts): auf das Katalogmaß bringen.
    if (mitBild) bild.setDisplaySize(m.angabe.breite, m.angabe.hoehe);
    return bild;
  }

  private entferne(f: Fahrzeug): void {
    const d = this.darstellungen.get(f.id);
    if (!d) return;
    this.gruppe.remove(d.sperre, true, true);
    for (const bild of d.bilder) bild.destroy();
    this.darstellungen.delete(f.id);
  }

  private erzeugePlatzhalter(): void {
    const k = this.kachel;
    const g = this.szene.make.graphics({}, false);
    g.fillStyle(PLATZHALTER_FARBE).fillRect(0, 0, FAHRZEUGLAENGE * k, k);
    g.generateTexture(PLATZHALTER, FAHRZEUGLAENGE * k, k);
    g.destroy();
  }
}
