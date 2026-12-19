/**
 * Die Phaser-Szene der Oberwelt: Tiled-Karte, Held, Kollision, Auslöser, Belebung und Verkehr.
 * Rolle im Gesamtbild: Phaser zeichnet nur Karte und Figuren (Entscheidung C4), der Rest ist React
 * (Oberwelt.tsx). Nach oben der `Melder` (Auslöser betreten, verlassen, Position), nach unten
 * `setzeSteuerung` (Joystick, acht Richtungen, heldsteuerung.ts) und `laufenErlaubt` (Dialog).
 * Kacheln 16 px (inhalte/abenteuer/README.md), Faktor ZOOM, Figuren mit 2/3 (weltmassstab.ts).
 * Abhängigkeiten: phaser (MIT, docs/spiel/LIZENZEN.md), schnittstelle/spielstand.ts (Weltposition).
 */
import { imGespraech } from "./gespraechsruhe";
import Phaser from "phaser";
import {
  liesAusloeser,
  MELDE_START,
  meldeschritt,
  type Ausloeser,
  type Meldezustand,
} from "./ausloeserebene";
import { OHNE_RAENDER, type Raender } from "./kamera";
import { Kamerafuehrung } from "./kamerafuehrung";
import { ZOOM } from "./weltmassstab";
import { bewegeHeld, tippRichtung } from "./heldlauf";
import { Heldsteuerung, type Steuereingabe } from "./heldsteuerung";
import { Zielmarker, type Zielfeld } from "./zielmarker";
import type { Weltposition } from "../schnittstelle/spielstand";
import {
  erzeugeLaufanimationen,
  ladeFigurbogen,
  legePlatzhalterkoerper,
  standbild,
  stelleAufKachel,
  BILD_JE_RICHTUNG,
} from "./figurbilder";
import { festeFelder } from "./tierweg";
import { setzeHeldtiefe, tiefenmoebelAus, type Tiefenmoebel } from "./heldtiefe";
import { fusskachel } from "./heldkoerper";
import { richteRueckenEin } from "./figurkoerper";
import { richteTuerenEin } from "./tuerschicht";
import { ladeMoebelbilder, richteMoebelrahmenEin, stelleMoebelAuf, teileJeTextur } from "./moebel";
import { stelleFigurenAuf } from "./figurenaufstellung";
import { richteDurchblickEin } from "./durchblickschicht";
import { richteGefolgeEin } from "./gefolgeschicht";
import { sitzmoebelAus } from "./sitzplatz";
import { heldRuht } from "./stellschicht";
import { moebelbildMerker, sichtbarImSprite, sichtbarMesser } from "./sitzumriss";
import { erscheineAlsGeist } from "./geisterscheinung";
import type { Fuehrungszugang, Heldfuehrung } from "./fuehrungsschicht";
import { Gangartsteuerung } from "./gangart";
import { Heldbild } from "./heldbild";
import { ladeRadboegen } from "./radbild";
import { radfaktor } from "./radfahrt";
import { EINGABEPAUSE_MS, gegenrichtung, pausenschritt } from "./eingabepause";
import { baueSperrkarte, LEERE_SPERRKARTE, type Sperrkarte } from "./sperrkarte";
import { stelleAuf } from "./standlage";
import { lichtAus, type Licht } from "./toenung";
import { zeigeTeilchen } from "./teilchen";
import { Toenungsschicht } from "./toenungsschicht";
import { lichtquellenAus } from "./lichtquellen";
import { faerbeJahreszeitlich, mitSchnee } from "./jahreszeitfarben";
import { liesBelebung, type Belebung, type Feld } from "./belebung";
import { Belebungsschicht, ladeBelebungsbilder } from "./belebungsschicht";
import { Verkehrsschicht } from "./verkehrsschicht";
import { aufgestellteFiguren, richteAuftritteEin, type Auftrittsschicht } from "./auftrittsschicht";
import type { Szenendaten } from "./szenentypen";
import { bindeLader, mitAdresse } from "./texturanbindung";
export type { Ausloesertreffer, Melder, Szenendaten } from "./szenentypen";
export type Richtung = Weltposition["richtung"];

/** Kachelgröße der Karten in Pixeln; Laufgeschwindigkeit des Helden in Kachelpixeln je Sekunde. */
export const KACHEL = 16;
const TEMPO = 56;
const EBENEN = ["boden", "waende", "objekte"] as const;
const AUSLOESER_EBENE = "ausloeser";
const KACHELRAHMEN = { frameWidth: KACHEL, frameHeight: KACHEL };

/** Tiefe des Hintergrundbilds: unter Möbeln an der Wand (Tiefe 0) und allem anderen. */
const HINTERGRUND_TIEFE = -1;
/** Schlüssel des Heldenbogens im Format von LimeZu. */
const HELDFIGUR = "heldfigur";

export class Oberweltszene extends Phaser.Scene {
  /** Der Held; null, bis create() gelaufen ist (die Hülle kann vorher schon fragen). */
  private held: Phaser.Physics.Arcade.Sprite | null = null;
  /** Joystick, Tastatur und Tippschritt (heldsteuerung.ts); die Tastatur kommt in create(). */
  private steuerung = new Heldsteuerung();
  private laufen = true;
  private blick: Richtung;
  private ausloeser: Ausloeser[] = [];
  /** Letzter Treffer und ob der Held noch auf seinem Startauslöser steht (ausloeserebene.ts). */
  private meldezustand: Meldezustand = MELDE_START;
  private geht = false; // in diesem Bild ist eine Richtung gedrückt (Durchgang, R060)
  /** Rest der Eingabepause nach dem Kartenwechsel in Millisekunden (eingabepause.ts). */
  private pause = EINGABEPAUSE_MS;
  private letzteKachel: string | null = null; // zuletzt gemeldet („x,y“), beiKachel nur bei Änderung
  gangart = new Gangartsteuerung(false); // Rennen draußen (gangart.ts), Oberwelt setzt das Kreuz
  private belebung: Belebung[] = []; // Statisten und Tiere der Karte (Objektebene), Schicht darunter
  belebungsschicht: Belebungsschicht | null = null; // öffentlich: Verscheuchen (useVerscheuchen.ts)
  verkehr: Verkehrsschicht | null = null; // Fahrzeuge der Routen (verkehrsschicht.ts), Story-Fahrten
  private toenungsschicht: Toenungsschicht | null = null;
  private sperren: Sperrkarte = LEERE_SPERRKARTE; // Tiere, Laufhilfe, Held (sperrkarte.ts)
  private tiefen: Tiefenmoebel[] = []; // feste Möbel: Held daneben davor (heldtiefe.ts)
  /** Zielhinweis (zielmarker.ts) und das Ziel, das schon vor create() kommen kann. */
  private zielmarker: Zielmarker | null = null;
  private ziel: { feld: Zielfeld | null; an: boolean } = { feld: null, an: true };
  /** Ränder unter festen Bedienelementen in Spielpixeln (kamera.ts, kameraregie.ts). */
  private verdeckt: Raender = OHNE_RAENDER;
  private kamerafuehrung: Kamerafuehrung | null = null; // vorausschauend (kameravoraus.ts)
  private fuehrung: Heldfuehrung | null = null; // geführter Weg aus dem Dialog (fuehrungsschicht.ts)
  private auftritte: Auftrittsschicht | null = null; // Figuren kommen und gehen (auftrittsschicht.ts)
  private auftrittFrei = false; // die Oberwelt hat die Auftritte freigegeben (auch vor create())
  private heldbild: Heldbild | null = null; // Bild des Helden, zu Fuß und auf dem Rad (heldbild.ts)

  constructor(private readonly daten: Szenendaten) {
    super("oberwelt");
    this.blick = daten.start.richtung;
  }

  preload(): void {
    bindeLader(this); // Bilder, die das Spiel schon hat, bleiben (texturanbindung.ts)
    this.load.image(mitAdresse("kacheln", this.daten.kachelbild), this.daten.kachelbild);
    this.load.spritesheet("held", this.daten.heldbild, KACHELRAHMEN);
    this.load.spritesheet("figur", this.daten.figurbild, KACHELRAHMEN);
    if (this.daten.heldfigur) ladeFigurbogen(this, HELDFIGUR, this.daten.heldfigur);
    for (const [name, adresse] of Object.entries(this.daten.figurenbilder ?? {})) {
      ladeFigurbogen(this, `figur:${name}`, adresse);
    }
    ladeRadboegen(this, this.daten.heldfigur ? HELDFIGUR : null, this.daten.rad); // nach den Gehbögen
    ladeMoebelbilder(this, this.daten.moebel ?? []);
    this.belebung = liesBelebung(this.daten.karte);
    ladeBelebungsbilder(this, this.belebung, this.daten.belebungsbilder ?? {});
    const hintergrund = this.daten.hintergrund;
    if (hintergrund) this.load.image(mitAdresse("hintergrund", hintergrund), hintergrund);
  }

  create(): void {
    this.cache.tilemap.add("karte", {
      format: Phaser.Tilemaps.Formats.TILED_JSON,
      data: this.daten.karte,
    });
    const karte = this.make.tilemap({ key: "karte" });
    const kachelbild = mitAdresse("kacheln", this.daten.kachelbild);
    const kacheln = karte.addTilesetImage(this.daten.kachelsatz, kachelbild);
    if (!kacheln) throw new Error(`Kachelsatz ${this.daten.kachelsatz} fehlt in der Karte`);
    const feste: Phaser.Tilemaps.TilemapLayer[] = [];
    for (const name of EBENEN) {
      const ebene = karte.createLayer(name, kacheln);
      // Die Kollision braucht die gewöhnliche Ebene (createLayer), nicht TilemapGPULayer.
      if (!(ebene instanceof Phaser.Tilemaps.TilemapLayer)) continue;
      ebene.setCollisionByProperty({ kollision: true });
      if (this.daten.hintergrund) ebene.setVisible(false);
      feste.push(ebene);
    }
    const bild = this.daten.hintergrund && mitAdresse("hintergrund", this.daten.hintergrund);
    if (bild) this.add.image(0, 0, bild).setOrigin(0, 0).setDepth(HINTERGRUND_TIEFE);
    const { x, y } = this.daten.start;
    const echt = Boolean(this.daten.heldfigur);
    const held = this.physics.add.sprite(
      x * KACHEL + KACHEL / 2,
      y * KACHEL + KACHEL / 2,
      echt ? HELDFIGUR : "held",
      echt ? standbild(this.blick) : BILD_JE_RICHTUNG[this.blick],
    );
    this.held = held;
    held.setCollideWorldBounds(true);
    if (echt) erzeugeLaufanimationen(this, HELDFIGUR);
    if (echt) stelleAufKachel(held, KACHEL);
    else legePlatzhalterkoerper(held, KACHEL); // Fußstreifen wie stelleAufKachel
    const rad = this.daten.rad?.held ?? null; // draußen mit Fahrrad auf dem Rad (radfahrt.ts)
    this.heldbild = new Heldbild(this, held, echt ? HELDFIGUR : null, rad, KACHEL);
    for (const ebene of feste) this.physics.add.collider(held, ebene);
    this.physics.world.setBounds(0, 0, karte.widthInPixels, karte.heightInPixels);
    const kamera = this.cameras.main;
    const { melder, karte: tiledkarte } = this.daten;
    this.kamerafuehrung = new Kamerafuehrung(kamera, KACHEL, () => this.ausloeser, melder);
    this.verdeckt = this.kamerafuehrung.richteEin(karte.widthInPixels, karte.heightInPixels, ZOOM);
    kamera.startFollow(held, true).setRoundPixels(true);
    this.zielmarker = new Zielmarker(this, KACHEL, () => this.verdeckt);
    this.zielmarker.setze(this.ziel.feld, this.ziel.an);
    this.ausloeser = liesAusloeserAus(karte);
    this.pause = EINGABEPAUSE_MS;
    const liste = this.daten.moebel ?? [];
    faerbeJahreszeitlich(this, teileJeTextur(liste), this.daten.jahreszeit ?? null, tiledkarte);
    richteMoebelrahmenEin(this, liste);
    const sitze = sitzmoebelAus(liste, KACHEL, sichtbarMesser(this)); // sitzplatz.ts, sitzumriss.ts
    this.tiefen = tiefenmoebelAus(liste, KACHEL, sichtbarMesser(this)); // Held, Stehende (sichtbar)
    const merke = richteTuerenEin(this, KACHEL, moebelbildMerker(this)); // Türen, Vordergrund
    const merker = [merke, richteDurchblickEin(this, held)] as const; // Durchblick (Krone)
    const moebel = stelleMoebelAuf(this, liste, KACHEL, this.daten.karte, ...merker);
    const sperrkarte = baueSperrkarte(karte, feste, moebel, KACHEL);
    this.sperren = sperrkarte; // vor den Figuren: Standpunkt auf Stegen (standlage.ts)
    const lagen = { sitze, tiefen: this.tiefen, punkt: sperrkarte.stand.punkt };
    stelleFigurenAuf(this, held, this.ausloeser, this.daten, KACHEL, BILD_JE_RICHTUNG.unten, lagen);
    this.physics.add.collider(held, moebel);
    stelleAuf(held, sperrkarte.stand, this.daten.start, KACHEL); // frei zwischen Geländern
    richteRueckenEin(this, sperrkarte.kachel, KACHEL); // vor Sperren: ganze Kachel (figurkoerper.ts)
    this.ausloeser = sperrkarte.durchgaenge(this.ausloeser, this.daten.uebergaenge ?? []);
    const stunde = this.daten.stunde ?? new Date().getHours();
    const angaben = [this.belebung, KACHEL, stunde, "figur", lagen, this.sperren.kachel] as const;
    const schicht = new Belebungsschicht(this, ...angaben);
    this.physics.add.collider(held, schicht.sperren());
    this.belebungsschicht = schicht;
    this.verkehr = new Verkehrsschicht(this, tiledkarte, liste, KACHEL, held);
    schicht.tierweg.setzeFeste(festeFelder(liste, this.ausloeser, KACHEL)); // Sitze, Betten, Figuren
    this.toenungsschicht = new Toenungsschicht(this, KACHEL, this.daten.innen === true);
    this.toenungsschicht.setzeLichtquellen(lichtquellenAus(liste, KACHEL), karte);
    this.setzeToenung(this.daten.licht ?? lichtAus(null));
    zeigeTeilchen(this, mitSchnee(this.daten.jahreszeit, this.daten.teilchen), true);
    this.steuerung = new Heldsteuerung(this.input.keyboard);
    this.gangart = new Gangartsteuerung(this.daten.rennenErlaubt === true, this.input.keyboard);
    const faehrt = () => this.heldbild?.faehrt() === true && !imGespraech(this); // Gefolge fährt mit
    richteGefolgeEin(this.fuehrungszugang(), () => this.blick, { ...this.daten, faehrt });
    this.auftritte = richteAuftritteEin(this.fuehrungszugang(), this.daten, this.auftrittFrei);
  }

  /** Keine Ergebniskarte mehr vor der Karte: Neue Figuren kommen herein (auftrittsschicht.ts). */
  gibAuftritteFrei(): void {
    this.auftrittFrei = true;
    this.auftritte?.gibFrei();
  }

  /** Wer sichtbar wo steht und der Bildausschnitt (Gedächtnis der Auftritte); vor create() null. */
  aufstellung(): ReturnType<typeof aufgestellteFiguren> {
    return aufgestellteFiguren(this.fuehrungszugang());
  }

  /**
   * Der Joystick: Laufrichtung und Blick, oder null (Daumen weg). Ein kurzes Antippen läuft bis zur
   * nächsten Kachel weiter (tippschritt.ts), wenn der Held seine Kachel noch nicht verlassen hat.
   */
  setzeSteuerung(eingabe: Steuereingabe | null): void {
    const mitte = this.held ? { x: this.held.x, y: this.held.y } : null;
    const gilt = this.laufen && this.pause === 0;
    this.steuerung.setze(eingabe, mitte, gilt, KACHEL, this.sperren.stand);
  }

  /** Neue Größe des Bildes (Gerät gedreht, oberweltspiel.ts): Kamera neu einrichten. */
  passeKameraAn(): void {
    const welt = this.physics.world.bounds;
    this.verdeckt = this.kamerafuehrung?.richteEin(welt.width, welt.height, ZOOM) ?? this.verdeckt;
  }

  /** Ziel des Zielhinweises (Kachelfeld oder null) und ob er an ist (Spielmenü). */
  setzeZiel(feld: Zielfeld | null, an: boolean): void {
    this.ziel = { feld, an };
    this.zielmarker?.setze(feld, an);
  }

  /**
   * Eine Figur erscheint als Geist, wenn der Dialog es sagt (`#erscheint`), sie aber nicht auf
   * der Karte steht (geistfigur.ts): zwei Felder vor dem Helden, dort, wohin er schaut (auf dem
   * Dachboden über dem Brett). Ohne geladenen Bogen der Figur oder wenn sie schon da ist: nichts.
   */
  erscheine(name: string): void {
    if (this.held) erscheineAlsGeist(this, name, this.held, this.blick, KACHEL);
  }

  /** Neues Licht (Dialog, Uhr); `sofort` ohne Umblenden für Gesprächszeilen (useBuehne.ts). */
  setzeToenung(licht: Licht, sofort = false): void {
    this.toenungsschicht?.setze(licht, this.daten.laterne ?? false, sofort);
  }

  /** Dialog offen: Der Held bleibt stehen, Eingaben werden verworfen. */
  laufenErlaubt(erlaubt: boolean): void {
    this.laufen = erlaubt;
    if (!erlaubt) this.steuerung.leere();
  }

  /**
   * Versetzt den Helden auf derselben Karte (etwa Steg über die Schleuse in Lockport, Sperre S3).
   * Der Zielauslöser zählt wie beim Kartenwechsel erst nach dem Verlassen (sonst gleich zurück).
   */
  versetze(x: number, y: number): void {
    if (!this.held) return;
    stelleAuf(this.held, this.sperren.stand, { x, y }, KACHEL); // Standpunkt (standlage.ts)
    this.meldezustand = MELDE_START;
    this.pause = EINGABEPAUSE_MS;
  }

  /** Wo der Held steht, in Kachelkoordinaten (für den Spielstand beim Verlassen). */
  position(): Weltposition {
    // Vor create() (Verlassen während des Hochfahrens) gilt die Startposition weiter.
    if (!this.held) return { ...this.daten.start, richtung: this.blick };
    // Mitten in einem geführten Weg zählt schon das Ziel: Nach dem Neuladen steht er dort.
    const ziel = this.fuehrung?.ziel;
    if (ziel) return { karte: "", ...ziel, richtung: this.fuehrung?.zielblick ?? this.blick };
    // Die Kachel unter dem Fußkörper (heldkoerper.ts): Dicht an einer Bank liegt der Punkt darüber.
    return { karte: "", ...fusskachel(this.held, KACHEL), richtung: this.blick };
  }

  /** Zugang für geführte Wege und Versetzen aus dem Dialog (`#gehe`, `#stelle`), oder null. */
  fuehrungszugang(): Fuehrungszugang | null {
    const held = this.held;
    if (!held) return null;
    return {
      szene: this,
      held,
      kachel: KACHEL,
      frei: (x, y) => this.sperren.kachel(x, y) && this.verkehr?.belegtesFeld(x, y) !== true,
      weg: this.sperren.stand,
      zelle: this.sperren.zelle,
      statisten: () => this.belebungsschicht?.sperren() ?? [],
      tiefen: this.tiefen,
      ausloeser: this.ausloeser,
      uebergaenge: this.daten.uebergaenge ?? [],
      moebel: this.daten.moebel ?? [],
      sitze: sitzmoebelAus(this.daten.moebel ?? [], KACHEL, sichtbarMesser(this)), // `>sitzt`
      setzeFuehrung: (f: Heldfuehrung | null) => (this.fuehrung = f),
      blicke: (b: Richtung) => ((this.blick = b), this.zeigeHeld(null)),
      zuFuss: () => this.heldbild?.zuFuss(this.blick), // vor `#stelle … >sitzt` (stellschicht.ts)
    };
  }

  override update(_zeit: number, delta: number): void {
    if (!this.held) return;
    const heldfeld: Feld = { x: this.held.x / KACHEL - 0.5, y: this.held.y / KACHEL - 0.5 };
    const verkehr = this.verkehr?.belegtesFeld; // Statisten warten vor Fahrzeugen (tierweg.ts)
    const blick = { heldBlick: this.blick, heldGeht: this.geht, verkehr }; // Angesehene bleiben
    this.belebungsschicht?.aktualisiere(delta, heldfeld, this.sperren.kachel, blick);
    this.verkehr?.aktualisiere(delta, heldfeld, this.belebungsschicht?.tierweg.belegt(heldfeld));
    const gewuenscht = this.steuerung.wunsch(this.blick) ?? this.tippschritt();
    // Der Held kommt mit Blick vom Durchgang weg an; die Gegenrichtung führte zurück hinein.
    const zurueck = gewuenscht?.blick === gegenrichtung(this.daten.start.richtung);
    this.pause = pausenschritt(this.pause, delta, gewuenscht !== null, zurueck);
    this.heldbild?.schritt(delta, this.blick); // Auf- oder Absteigen (Radknopf)
    const tempo = TEMPO * this.tempofaktor();
    const gefuehrt = this.fuehrung?.schritt(this.held, tempo, delta); // ohne Laufhilfe
    const steht = !this.laufen || this.pause || this.heldbild?.sperrt() === true;
    const zug = gefuehrt ?? (gefuehrt === null || steht ? null : gewuenscht);
    this.geht = zug !== null;
    const koerper = this.held.body as Phaser.Physics.Arcade.Body;
    koerper.setVelocity(0, 0);
    this.zeigeHeld(zug);
    if (zug) {
      this.blick = zug.blick;
      const { zelle, stand } = this.sperren;
      if (gefuehrt) koerper.setVelocity(gefuehrt.vx, gefuehrt.vy);
      else bewegeHeld(this.held, zug.richtung, tempo, delta, KACHEL, zelle, stand.punkt);
    }
    const umriss = sichtbarImSprite(this.held); // liegend: Führung, sonst sichtbarer Held
    if (!heldRuht(this.held)) setzeHeldtiefe(this.held, this.tiefen, KACHEL, umriss);
    this.kamerafuehrung?.schritt(delta, zug?.blick ?? null, { x: this.held.x, y: this.held.y });
    this.toenungsschicht?.folge(this.held.x, this.held.y);
    // Während eines geführten Wegs löst der Held nichts aus (keine Tür, kein Gespräch).
    if (!this.fuehrung) this.meldeAusloeser();
    if (!this.fuehrung) this.meldeKachel();
    this.zielmarker?.aktualisiere();
  }

  /** Richtung des laufenden Tippschritts (heldlauf.ts); beendet ihn am Ziel. */
  private tippschritt(): Steuereingabe | null {
    if (!this.held) return null;
    const { richtung, tipp } = tippRichtung(this.held, this.steuerung.tipp);
    this.steuerung.tipp = tipp;
    return richtung && { richtung, blick: richtung };
  }

  /** Tempofaktor: auf dem Rad nach dem Ausschlag (radfahrt.ts), zu Fuß gehen/rennen (gangart.ts). */
  private tempofaktor(): number {
    if (this.heldbild?.faehrt()) return radfaktor(this.gangart.rennt(), this.daten.tempofaktor);
    return this.gangart.faktor();
  }

  /** Bild des Helden zu Zug und Blick (heldbild.ts); auf dem Rad keine Rennbilder. */
  private zeigeHeld(zug: Steuereingabe | null): void {
    const rennt = this.heldbild?.faehrt() !== true && this.gangart.rennt();
    this.heldbild?.zeige(zug, this.blick, { rennt, faktor: this.tempofaktor() });
  }

  /** Meldet die Kachel des Helden nach oben, wenn sie sich geändert hat. */
  private meldeKachel(): void {
    const { x, y } = this.position();
    const kachel = `${x},${y}`;
    if (kachel === this.letzteKachel) return;
    this.letzteKachel = kachel;
    this.daten.melder.beiKachel?.(x, y);
  }

  /**
   * Meldet, wenn der Held einen Auslöser betritt oder verlässt (nur bei Änderung). Gezählt wird
   * die eigene Kachel und die Kachel vor dem Helden: Gegenstände wie das Brett sind Kollision,
   * man steht davor und schaut sie an (wie in Rollenspielen in Draufsicht).
   */
  private meldeAusloeser(): void {
    const alle: readonly Ausloeser[] = [
      ...this.ausloeser,
      ...(this.belebungsschicht?.ansprechbare() ?? []).map((s) => ({
        ...s,
        typ: "statist" as const,
      })),
    ];
    // Regel in ausloeserebene.ts (nur bei Änderung, davor/darauf getrennt), dort mitgeprüft.
    const held = { ...this.position(), geht: this.geht };
    const schritt = meldeschritt(this.meldezustand, alle, held, this.sperren.kachel);
    this.meldezustand = schritt.zustand;
    if (schritt.meldung !== undefined) this.daten.melder.beiAusloeser(schritt.meldung);
  }
}

/** Die Auslöser der Ebene „ausloeser“ einer geladenen Karte (ausloeserebene.ts). */
const liesAusloeserAus = (karte: Phaser.Tilemaps.Tilemap): Ausloeser[] =>
  liesAusloeser(karte.getObjectLayer(AUSLOESER_EBENE)?.objects ?? [], KACHEL);
