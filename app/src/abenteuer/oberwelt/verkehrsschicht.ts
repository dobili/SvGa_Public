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
 * Fahrende und stehende Fahrzeuge sperren den Helden mit dem Grundriss jedes Wagens (seit
 * 21.12.2026, fahrzeuggrundriss.ts, fahrzeugkoerper.ts: von keiner Richtung durch ein Fahrzeug);
 * ihre Felder (`belegtesFeld`) meiden Statisten, Tiere und Wege aus `#gehe` (verkehrsbelegung.ts).
 * Kein Fahrzeug fährt in den Helden, eine Figur oder einen Begleiter (verkehr.ts, Darf); es wartet,
 * bis der Weg frei ist, und verschwindet nach WARTEN_HOECHSTENS nur außer Sicht. An Endpunkten auf
 * der Karte hält es und verschwindet ebenfalls erst außer Sicht (verkehrssicht.ts). Jede Route hat
 * ihre eigene Größe der Bögen nach ihrer Spur (fahrzeugpassung.ts).
 */
import Phaser from "phaser";
import type { Feld } from "./belebung";
import { brueckenVon, decksUeber, legeUnterBruecken, ohneDecks, type Bruecken } from "./bruecke";
import { liesFahrbahnen, type Fahrbahn } from "./fahrbahn";
import { passeBoegenAn } from "./fahrzeugpassung";
import {
  fusskoerper,
  misseUmrisse,
  ueberschneiden,
  type Rechteck,
  type Umrisse,
} from "./fahrzeuggrundriss";
import { Fahrzeugkoerper, WARTEN_HOECHSTENS, type Zellen } from "./fahrzeugkoerper";
import { ladeBoegenInSzene } from "./fahrzeugladen";
import { haltewegVon, type Halteweg } from "./haltweg";
import { koerperFuer, routenMitGegenverkehr, verkehrsbelegung } from "./verkehrsbelegung";
import { Durchfahrten, sperrfelder, spurfelder } from "./verkehrsruecksicht";
import { wagengrundrisse, wagenlagen, type Wagenlage } from "./wagenlage";
import { fahrzeugAusserSicht, mitInnenenden, randblende } from "./verkehrssicht";
import {
  erzeugePlatzhalter,
  kataloglaenge,
  katalogbild,
  bildlage,
  zeigeKatalogbild,
} from "./fahrzeugkatalog";
import type { Moebel } from "./moebel";
import { blendeStandbilder, standbilder, type Standbild } from "./standbild";
import { Scheinwerfer } from "./scheinwerfer";
import {
  bildnummer,
  dichteVon,
  fahrzeuglaenge,
  ladeFahrzeugbilder,
  teileVon,
  type Fahrzeugbild,
} from "./fahrzeugbogen";
import {
  ANFAHRFREI,
  fahreAb,
  lageVon,
  neuerVerkehr,
  schrittVerkehr,
  setzeZumHalt,
  stelleAnDenHalt,
  wartetAufFeld,
  wegFrei,
  type Belegt,
  type Darf,
  type Fahrzeug,
  type Sicht,
  type Verkehr,
} from "./verkehr";
import { lageBei, streckeZu, type Route } from "./verkehrsroute";
import { Vorbeigeraeusch } from "./vorbeifahrt";

/** Längster Rechenschritt (Sekunden), damit ein Ruckler kein Fahrzeug durch den Helden springt. */
const LAENGSTER_SCHRITT = 0.1;
const MS_JE_S = 1000;
/** Mitte einer Kachel (Standpunkt einer Figur auf ihrem Feld). */
const MITTE = 0.5;
/** Untergrenze des Routentempos für die Fahrbilder (Felder je Sekunde; Tempo 0 hieße teilen durch 0). */
const KLEINSTES_TEMPO = 1;

/** Texturschlüssel eines Fahrzeugbogens. */
const bogenschluessel = (teil: string) => `fahrzeug:${teil}`;

/** Ein Fahrzeug im Bild: ein Bild je Wagen (Auto: eins); die Körper hält fahrzeugkoerper.ts. */
interface Darstellung {
  readonly bilder: Phaser.GameObjects.Image[];
  wagen: readonly Wagenlage[]; // zuletzt gezeichnete Lage (scheinwerfer.ts)
}

/** Proben setzen `window.__verkehrSofort = true`: kein Warten auf den ersten Takt. */
const verkehrSofort = () => (globalThis as { __verkehrSofort?: unknown }).__verkehrSofort === true;
export class Verkehrsschicht {
  readonly verkehr: Verkehr; // auch für Vorbeifahrten (fahrzeugregie.ts)
  private readonly geraeusch = new Vorbeigeraeusch();
  private readonly licht: Scheinwerfer; // nachts (scheinwerfer.ts)
  private readonly darstellungen = new Map<number, Darstellung>();
  readonly koerper: Fahrzeugkoerper; // Probe liest heldImFahrzeug
  /** Gemessene Umrisse je Bogen und Blickrichtung (fahrzeuggrundriss.ts). */
  private umrisse = new Map<string, Umrisse>();
  private angehalten = new Set<number>(); // in diesem Bild vor jemandem (Darf)
  private readonly durchfahrten = new Durchfahrten(); // außer Sicht über jemandem
  private belegt: Belegt = () => false; // im letzten Bild
  private boegen: Readonly<Record<string, Fahrzeugbild>> = {};
  /** Dieselben Bögen je Route, in ihre Spur eingepasst (fahrzeugpassung.ts). */
  private routenboegen = new Map<string, Readonly<Record<string, Fahrzeugbild>>>();
  private felder = new Set<string>(); // unter den Fahrzeugen: Figuren warten davor
  private geladen = false;
  private readonly fahrbahnen: readonly Fahrbahn[]; // gemessen (fahrbahn.ts): Autos in ihrer Spur
  private readonly bruecken: Bruecken;
  private readonly standbilder: readonly Standbild[]; // gemalte Busse am Halt (standbild.ts)

  constructor(
    private readonly szene: Phaser.Scene,
    karte: object,
    private readonly moebel: readonly Moebel[],
    private readonly kachel: number,
    held: Phaser.Physics.Arcade.Sprite,
    zellen: Zellen | null = null,
  ) {
    const routen = mitInnenenden(routenMitGegenverkehr(karte), karte);
    this.verkehr = neuerVerkehr(routen, Math.random, (b, r) => this.laenge(b, r));
    const spur = spurfelder(routen);
    this.strasse = { verkehr: this.belegtesFeld, spur: (x, y) => spur.has(`${x},${y}`) };
    this.fahrbahnen = liesFahrbahnen(karte);
    this.bruecken = brueckenVon(moebel, kachel);
    this.licht = new Scheinwerfer(szene, this.bruecken.decks);
    this.standbilder = standbilder(moebel, this.verkehr.routen, kachel);
    this.koerper = new Fahrzeugkoerper(szene, held, zellen);
    erzeugePlatzhalter(szene, kachel);
    if (!this.leer) void this.ladeBoegen();
    // Prüfhaken für Proben (nur lesen); auch ohne __verkehrSofort, das den Takt ändert.
    (globalThis as { __verkehrsschicht?: Verkehrsschicht }).__verkehrsschicht = this;
    if (verkehrSofort()) this.sofort(); // Fotos und Proben (verkehrsfoto.spec.ts)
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
    const drin = this.koerper.eingestiegen;
    const sicht = this.sicht();
    const { szene, kachel } = this;
    const { decks, flaechen } = this.bruecken;
    this.belegt = verkehrsbelegung(szene, held, kachel, belebung ?? null, drin, sicht, decks);
    const dt = Math.min(deltaMs / MS_JE_S, LAENGSTER_SCHRITT);
    const geschuetzt = koerperFuer(this.szene, this.kachel, sicht);
    this.angehalten = new Set();
    const darf: Darf = (f, neu) => {
      const amHalt =
        f.haltBei !== null && f.strecke <= f.haltBei ? this.grundrisse(f, f.haltBei) : [];
      const frei = !this.koerper.trifft(this.grundrisse(f, neu), geschuetzt(f), amHalt);
      if (!frei) this.angehalten.add(f.id);
      return frei;
    };
    const weg = schrittVerkehr(this.verkehr, dt, sicht, this.belegt, undefined, darf);
    for (const f of weg) this.entferne(f);
    this.geraeusch.melde(this.verkehr.fahrzeuge, held);
    const heldfeld = { x: Math.round(held.x), y: Math.round(held.y) };
    this.weicheAus(dt, heldfeld, sicht);
    const unter = (f?: Fahrzeug) => this.koerper.kacheln(this.kachel, f?.id);
    const { fahrzeuge } = this.verkehr;
    this.durchfahrten.zuRaeumen(fahrzeuge, unter, this.belegt, sicht).forEach(this.entferneGanz);
    for (const f of this.verkehr.fahrzeuge) this.zeige(f);
    for (const d of this.darstellungen.values()) legeUnterBruecken(d.bilder, flaechen, kachel);
    this.licht.zeige(this.verkehr.fahrzeuge, this.darstellungen);
    this.koerper.befreie();
    this.felder = new Set([...sperrfelder(this.verkehr.fahrzeuge, decks, kachel), ...unter()]);
    blendeStandbilder(this.szene, this.standbilder, this.verkehr.fahrzeuge);
  }

  /**
   * Läge eine Figur auf dem Feld mit ihrem Fußstreifen im Fahrzeug (Türfelder, fahrzeugregie.ts;
   * Urteil des Verifizierers teil18 C: Aussteigende standen im Bus)? Die Figur steht in der Mitte.
   */
  imFahrzeug(f: Fahrzeug, x: number, y: number): boolean {
    const fuss = fusskoerper({ x: (x + MITTE) * this.kachel, y: (y + MITTE) * this.kachel });
    return this.grundrisse(f, f.strecke).some((g) => ueberschneiden(g, fuss));
  }

  /** Der Weg des Fahrzeugs bis zu seinem Halt: Dort macht die Gruppe Platz (haltweg.ts). */
  halteweg(f: Fahrzeug): Halteweg {
    return haltewegVon(f, (s) => this.grundrisse(f, s), this.fahrbahnen, this.kachel);
  }

  /** Steht das Fahrzeug vor jemandem (Held, Figur, Tier), nicht vor einem Wagen (haltwarten.ts)? */
  stehtVorJemandem(f: Fahrzeug): boolean {
    if (this.angehalten.has(f.id)) return true;
    return !wegFrei(f, { ...this.verkehr, fahrzeuge: [] }, this.belegt, ANFAHRFREI);
  }

  /** Grundrisse der Wagen jetzt (Probe verkehrsfoto.spec.ts, Dauertest). */
  grundrisseJetzt(): readonly Rechteck[] {
    return this.koerper.alle();
  }

  /**
   * Wartet ein Fahrzeug länger als WARTEN_HOECHSTENS auf jemanden auf der Fahrbahn, verschwindet es,
   * sobald es außer Sicht ist (Wunsch des Autors 21.12.2026: nichts verschwindet im Bild; der Held
   * geht außen herum). Story-Fahrzeuge und Busse am Halt warten weiter.
   */
  private weicheAus(dt: number, heldfeld: Feld, sicht: Sicht): void {
    for (const f of [...this.verkehr.fahrzeuge]) {
      const story = f.haltBei !== null || f.route.story;
      const steht = f.tempo === 0 && !story;
      const aufJemanden = steht && (wartetAufFeld(f, heldfeld) || this.stehtVorJemandem(f));
      const lange = this.koerper.wartet(f.id, aufJemanden, dt) > WARTEN_HOECHSTENS;
      if (lange && fahrzeugAusserSicht(f, sicht)) this.entferneGanz(f);
    }
  }

  /** Nimmt ein Fahrzeug aus dem Verkehr und aus dem Bild. */
  private readonly entferneGanz = (f: Fahrzeug): void => {
    this.verkehr.fahrzeuge = this.verkehr.fahrzeuge.filter((x) => x !== f);
    this.entferne(f);
  };

  /** Proben (verkehrsfoto.spec.ts): Auf jeder Route kommt das nächste Fahrzeug sofort. */
  sofort(): void {
    for (const r of this.verkehr.routen) this.verkehr.bisNaechstes.set(r.name, 0);
  }

  /** Bilder der Fahrzeuge (Probe verkehrsfoto.spec.ts): Lage, Tiefe, Sichtbarkeit, Textur. */
  bildlagen(): readonly object[] {
    const erste = [...this.darstellungen.values()].flatMap(({ bilder: [b] }) => (b ? [b] : []));
    return erste.map(bildlage);
  }

  /** Steht auf diesem Feld ein Fahrzeug (fahrend oder stehend)? Für Figuren und `#gehe`. */
  readonly belegtesFeld = (x: number, y: number): boolean => this.felder.has(`${x},${y}`);

  /** Für die Belebung: belegte Felder und alle Felder der Routen (dort hält niemand außer Sicht). */
  readonly strasse: { readonly verkehr: Belegt; readonly spur: Belegt };

  /** Sind die Bögen geladen (vorher setzt die Schicht keine Fahrzeuge ein)? */
  get bereit(): boolean {
    return this.leer || this.geladen;
  }

  /**
   * Story-Fahrt `ankunft` (fahrzeugregie.ts): ein Fahrzeug bis zum Halt, mit `amHalt` gleich dort
   * stehend (`>abfahrt` ohne Fahrzeug); null, wenn die Route fehlt oder ihr Anfang besetzt ist.
   */
  ankunft(routenname: string, amHalt = false): Fahrzeug | null {
    const r = this.verkehr.routen.find((x) => x.name === routenname);
    if (!r) return null;
    // Steht schon eines am Halt (Routeneigenschaft `steht`), ist es angekommen: kein zweites.
    const da = this.verkehr.fahrzeuge.find((x) => x.route.name === r.name && x.haltBei !== null);
    if (da) return da;
    const halt = r.halt ? streckeZu(r, r.halt) : null;
    if (amHalt && halt !== null) return stelleAnDenHalt(this.verkehr, r, halt);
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
    ladeBoegenInSzene(this.szene, this.boegen, bogenschluessel, this.alsGeladen);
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
    this.umrisse = misseUmrisse(szene, boegen, bogenschluessel);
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
    return kataloglaenge(
      this.moebel.find((x) => x.name === bild),
      this.kachel,
    );
  }

  /** Kameraausschnitt in Feldern. */
  sicht(): Sicht {
    const w = this.szene.cameras.main.worldView;
    const k = this.kachel;
    return { links: w.x / k, oben: w.y / k, rechts: w.right / k, unten: w.bottom / k };
  }

  private zeige(f: Fahrzeug): void {
    const d = this.darstellungen.get(f.id) ?? this.neueDarstellung(f);
    const l = lageVon(f);
    if (this.mitBoegen(f.bild)) this.zeigeBoegen(f, d);
    else if (d.bilder[0]) {
      const m = this.moebel.find((x) => x.name === f.bild);
      const alpha = randblende(f.route, f.strecke);
      zeigeKatalogbild(d.bilder[0], m, l, this.kachel, alpha, f.laenge);
    }
    this.koerper.setze(f.id, this.grundrisse(f, f.strecke));
  }

  /**
   * Grundrisse der Wagen, wenn die Mitte des Fahrzeugs bei `strecke` steht: je Wagen sein gemessener
   * Umriss der Blickrichtung, ohne Messung oder Bogen der Ersatz über die Länge (fahrzeuggrundriss.ts).
   */
  private grundrisse(f: Fahrzeug, strecke: number): Rechteck[] {
    const boegen = this.mitBoegen(f.bild) ? this.boegenVon(f.route) : {};
    const { umrisse, fahrbahnen, kachel, bruecken } = this;
    const alle = wagengrundrisse(f, strecke, boegen, umrisse, fahrbahnen, kachel);
    return ohneDecks(alle, decksUeber(lageBei(f.route, strecke).winkel, bruecken.decks)); // unter dem Deck sperrt es nicht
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
    const boegen = this.boegenVon(f.route);
    const { fahrbahnen, kachel, umrisse } = this;
    d.wagen = wagenlagen(f, f.strecke, boegen, fahrbahnen, kachel, umrisse);
    for (const w of d.wagen) {
      const bild = d.bilder[w.index];
      if (!bild) continue;
      // Fahrbilder nach der Strecke, nicht der Uhr: Wer steht, wackelt nicht (Befund 0.3.201).
      const zeit = f.strecke / Math.max(f.route.tempo, KLEINSTES_TEMPO);
      bild.setFrame(bildnummer(w.bogen.angabe, w.lage.richtung, zeit));
      bild.setPosition(w.x, w.y).setDepth(w.tiefe);
      bild.setAlpha(randblende(f.route, w.strecke));
    }
  }

  private neueDarstellung(f: Fahrzeug): Darstellung {
    const bilder = this.mitBoegen(f.bild)
      ? teileVon(f.bild).map((t) => this.bogenbild(t, f.route))
      : [katalogbild(this.szene, this.moebel, f)];
    const d: Darstellung = { bilder, wagen: [] };
    this.darstellungen.set(f.id, d);
    return d;
  }

  /** Bild eines Wagens aus seinem Bogen, bei doppelter Dichte halb so groß gezeichnet. */
  private bogenbild(teil: string, r: Route): Phaser.GameObjects.Image {
    const b = this.boegenVon(r)[teil];
    const bild = this.szene.add.image(0, 0, bogenschluessel(teil), 0);
    return b ? bild.setScale(1 / dichteVon(b.angabe)) : bild;
  }

  private entferne(f: Fahrzeug): void {
    const d = this.darstellungen.get(f.id);
    if (!d) return;
    this.koerper.entferne(f.id);
    this.licht.entferne(f.id);
    for (const bild of d.bilder) bild.destroy();
    this.darstellungen.delete(f.id);
  }
}
