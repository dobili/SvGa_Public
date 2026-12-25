/**
 * Spielt Musik und Geräusche des Abenteuers mit Web Audio: je eine Spur für Musik und Dauergeräusch
 * mit Überblenden, dazu einmalige Klänge (Atmosphäre T1, T2) und eine Spur für die Klangquelle in
 * der Nähe des Helden (T28), deren Lautstärke dem Abstand folgt; die Musik der Karte weicht ihr.
 * Das Dauergeräusch läuft über einen Raumregler (Grundpegel, Ankunft, Nähe zur Quelle: ton/raumregie.ts).
 *
 * Rolle im Gesamtbild: dünne Schicht unter ton/tonregie.ts; was klingen soll, entscheidet
 * ton/tonplan.ts. Die Dateien kommen über `lade` (im Spiel aus dem Paket, im Test erfunden).
 * Fehlt eine Datei, bleibt die Spur still: Es gibt noch keine Tondatei, und das Spiel muss ohne
 * sie fehlerfrei laufen (docs/spiel/23_Technik_Atmosphaere.md, Grundsätze).
 * Einmalige Stücke (musik/einmal.json, Satzplan `schleife=False`: Erinnerung, Walzer, Abspann …)
 * laufen nicht als Schleife. Danach bleibt die Spur still, bis ein anderer Wunsch kommt (Marke,
 * Dialogende, Kartenwechsel); derselbe Wunsch startet das Stück nicht neu, denn die Regie wiederholt
 * ihn bei jeder Dialogzeile (ton/tonregie.ts `spiele`). Leise Geräusche hebt klang/pegel.json an.
 * Abhängigkeiten: Browser-Schnittstelle AudioContext, ton/tonplan.ts (Dateinamen),
 * ton/tonangaben.ts (Tabellen einmalig und Anhebung), ton/puffervorrat.ts (Budget der dekodierten
 * Puffer: Ohne Grenze wuchs der Speicher in langen Sitzungen mit jeder Karte).
 */
import { imHintergrund } from "../../app/tonruhe";
import { raumpegel } from "./geraeuschraum";
import { motivFuer } from "./motive";
import {
  halteJetzt,
  MUSIK_AUS_S,
  MUSIK_EIN_S,
  Musikblende,
  RUECKKEHR_AUS_S,
  RUECKKEHR_EIN_S,
} from "./musikblende";
import { Musikspuren, type Musikmessung } from "./musikspuren";
import { klangziel, type Einmalklang } from "./einmalklang";
import type { Mischlage } from "./spurenmischung";
import { spieleMotiv } from "./motivspieler";
import { ladeTonangaben, stammVon, weicheAnhebung, type Tonangaben } from "./tonangaben";
import { vermerke } from "./tonprotokoll";
import { Tonvorrat, type Geladen, type Laden } from "./tonvorrat";
import type { Musikzustand } from "./tonwaechter";
import { dateienFuer } from "./tonplan";

/** Überblenden beim Wechsel der Musik (Sekunden je Richtung). */
export const UEBERBLENDEN_S = 1.5;
/** Ausblenden bei `#musik:aus` und am Ende (Sekunden). */
export const AUSBLENDEN_S = 2;
/** Eine Spur gilt als still unter diesem Pegel (exponentielle Rampen dürfen nicht bis 0). */
const STILLE = 0.0001;
/** Kürzeste Blende (Sekunden), damit eine Rampe nie auf ihren eigenen Startpunkt fällt. */
const KUERZESTE_BLENDE_S = 0.01;

/** Eine laufende Schleife: ihre Quelle, ihr Regler und die Angabe, die sie spielt. */
interface Schleife {
  readonly angabe: string;
  readonly quelle: AudioBufferSourceNode;
  readonly regler: GainNode;
}

type Spur = "musik" | "geraeusch" | "quelle";
type Ordner = "musik" | "klang";

/** Wie schnell die Nähe einer Klangquelle der Bewegung folgt (Zeitkonstante, Sekunden). */
const NAEHE_S = 0.3;
/** Wie schnell der Pegel des Dauergeräuschs folgt (Zeitkonstante, Sekunden): kein Sprung. */
const RAUM_S = 0.25;
/** Musik unter Dialogzeilen (Klangplan A0, Regel 3): 3 dB leiser, weich (Zeitkonstante, s). */
export const DIALOG_DB = -3;
const DIALOG_S = 0.4;
const DEZIBEL_JE_ZEHNFACH = 20;

export class Tonspieler {
  /** Laden, Dekodieren, Speicherbudget und Gedächtnis für Fehlschläge (ton/tonvorrat.ts). */
  private readonly vorrat: Tonvorrat;
  private angaben: Promise<Tonangaben> | null = null;
  private readonly laufend: Record<Spur, Schleife | null> = {
    musik: null,
    geraeusch: null,
    quelle: null,
  };
  /** Zähler je Spur: Ein späterer Wunsch macht einen früheren, noch ladenden ungültig. */
  private readonly wunsch: Record<Spur, number> = { musik: 0, geraeusch: 0, quelle: 0 };
  /** Nummer des Musikwunschs, der gerade lädt (0: keiner). */
  private musikLaedt = 0;
  /** Misst, ob am Ausgang der Musik etwas ankommt (Wächter); null ohne Unterstützung. */
  private readonly messer: AnalyserNode | null;
  /** Musik, die gerade lädt, während das Kampfthema noch klingt (`rueckkehr`). */
  private inVorbereitung: string | null = null;
  private readonly gesamt: Record<"musik" | "geraeusche", GainNode>;
  /** Anteil der Kartenmusik und der Klangquelle (T28), zusammen 1. */
  private readonly anteil: Record<"karte" | "quelle", GainNode>;
  /** Pegel des Dauergeräuschs nach Ort und Ankunft (ton/raumregie.ts); `#klang` geht vorbei. */
  private readonly raum: GainNode;
  /** Musik unter Dialogzeilen 3 dB leiser (zwischen Musikregler und Ausgang). */
  private readonly dialog: GainNode;
  /** Ortsthemen in Spuren (ton/musikspuren.ts); sonst spielt die Musik als eine Datei. */
  private readonly spuren: Musikspuren;
  /** Wann die alte Musik still ist, ab wann die neue einsetzt (ton/musikblende.ts). */
  private readonly blende = new Musikblende();

  constructor(
    private readonly ctx: AudioContext,
    private readonly lade: Laden,
  ) {
    this.vorrat = new Tonvorrat(ctx, lade);
    this.gesamt = { musik: ctx.createGain(), geraeusche: ctx.createGain() };
    this.dialog = ctx.createGain();
    // Der Messer sitzt im Weg, nicht daneben: So misst er in jedem Browser, was hinausgeht.
    this.messer = typeof ctx.createAnalyser === "function" ? ctx.createAnalyser() : null;
    if (this.messer) this.dialog.connect(this.messer).connect(ctx.destination);
    else this.dialog.connect(ctx.destination);
    this.gesamt.musik.connect(this.dialog);
    this.gesamt.geraeusche.connect(ctx.destination);
    this.anteil = { karte: ctx.createGain(), quelle: ctx.createGain() };
    this.anteil.karte.connect(this.gesamt.musik);
    this.anteil.quelle.connect(this.gesamt.musik);
    this.anteil.quelle.gain.value = 0;
    this.raum = ctx.createGain();
    this.raum.gain.value = raumpegel(0, 0);
    this.raum.connect(this.gesamt.geraeusche);
    this.spuren = new Musikspuren(
      ctx,
      this.anteil.karte,
      async (schluessel, pfade) => (await this.vorrat.hole(schluessel, pfade))?.puffer ?? null,
      (schluessel) => this.vorrat.vergiss(schluessel),
      this.blende,
    );
  }

  /** Lage der Spurenmischung (Innenraum, Siege, Nähe zum Musiker; ton/spurenmischung.ts). */
  setzeMischlage(lage: Mischlage): void {
    this.spuren.setzeLage(lage);
  }

  /** Eine Karte wurde betreten: Das Ausdünnen zählt die Schleifen neu. */
  neueKarte(): void {
    this.spuren.neueKarte();
  }

  /** Während einer Dialogzeile klingt die Musik 3 dB leiser. */
  setzeDialog(aktiv: boolean): void {
    const faktor = aktiv ? 10 ** (DIALOG_DB / DEZIBEL_JE_ZEHNFACH) : 1;
    this.dialog.gain.setTargetAtTime(faktor, this.ctx.currentTime, DIALOG_S);
  }

  /** Was an Musikspuren klingt (Tonmesser für Oberflächentests und Pegelprotokoll). */
  musikmessung(): Musikmessung | null {
    return this.spuren.messung();
  }

  /** Pegel des Dauergeräuschs (Faktor, ton/geraeuschraum.ts), weich ohne Sprung. */
  setzeRaum(faktor: number): void {
    this.raum.gain.setTargetAtTime(faktor, this.ctx.currentTime, RAUM_S);
  }

  /** Nähe der Klangquelle 0 bis 1 (T28): die Quelle so laut, die Kartenmusik um so viel leiser. */
  setzeNaehe(anteil: number): void {
    const jetzt = this.ctx.currentTime;
    this.anteil.quelle.gain.setTargetAtTime(anteil, jetzt, NAEHE_S);
    this.anteil.karte.gain.setTargetAtTime(1 - anteil, jetzt, NAEHE_S);
  }

  /** Pegel 0 bis 1 für Musik und Geräusche (Einstellungen, ton/tonplan.ts `pegel`). */
  setzePegel(musik: number, geraeusche: number): void {
    const jetzt = this.ctx.currentTime;
    this.gesamt.musik.gain.setTargetAtTime(musik, jetzt, AUSBLENDEN_S / 4);
    this.gesamt.geraeusche.gain.setTargetAtTime(geraeusche, jetzt, AUSBLENDEN_S / 4);
  }

  /**
   * Lässt auf der Spur die Angabe laufen (null: ausblenden), als Schleife außer bei einmaligen
   * Stücken. Ist sie schon die laufende (auch ein verklungenes einmaliges Stück), ändert sich
   * nichts; sonst blendet die alte aus und die neue ein. `ausblenden` (Sekunden) gilt nur für
   * null: Die Titelmusik geht beim Spielbeginn in 1 s (ton/tonregie.ts `titelAus`), sonst 2 s.
   * `rueckkehr`: Musik mit der kürzeren Blende vom Kampfthema zurück zur Karte;
   * das Kampfthema klingt, bis sie geladen ist, damit zwischen beiden nur die Blende liegt.
   */
  async spieleSchleife(
    spur: Spur,
    angabe: string | null,
    ausblenden: number = AUSBLENDEN_S,
    rueckkehr = false,
  ): Promise<void> {
    if (this.laufend[spur]?.angabe === angabe) return;
    if (spur === "musik" && angabe !== null && this.spuren.spielt(angabe)) return;
    // Dieselbe Musik lädt schon (die Karte wird gleich nach der Rückkehr betreten).
    if (spur === "musik" && angabe !== null && angabe === this.inVorbereitung) return;
    const nummer = ++this.wunsch[spur];
    if (spur === "musik") {
      this.musikLaedt = angabe === null ? 0 : nummer;
      this.inVorbereitung = rueckkehr ? angabe : null;
      if (rueckkehr && angabe !== null) await this.bereiteVor(angabe);
      if (nummer !== this.wunsch.musik) return;
      this.inVorbereitung = null;
    }
    // Musik: erst bis null aus, dann das neue Stück ein (ton/musikblende.ts, 10.12.2026).
    const musikAus = angabe === null ? ausblenden : rueckkehr ? RUECKKEHR_AUS_S : MUSIK_AUS_S;
    const musikEin = rueckkehr ? RUECKKEHR_EIN_S : MUSIK_EIN_S;
    const blende = spur === "musik" ? musikAus : angabe === null ? ausblenden : UEBERBLENDEN_S;
    this.blendeAus(spur, blende);
    if (spur === "musik") this.spuren.stoppe(blende);
    if (angabe === null) return;
    if (spur === "musik" && (await this.spieleSpuren(angabe, nummer, musikEin)))
      return this.musikGeladen(nummer);
    const ordner: Ordner = spur === "geraeusch" ? "klang" : "musik";
    const [geladen, angaben] = await Promise.all([
      this.holePuffer(ordner, angabe),
      this.tabellen(),
    ]);
    if (spur === "musik") this.musikGeladen(nummer);
    if (!geladen || nummer !== this.wunsch[spur]) return;
    const regler = this.ctx.createGain();
    const jetzt = this.ctx.currentTime;
    // Geräusche überblenden wie bisher; Musik setzt erst ein, wenn das alte Stück still ist.
    const ein =
      spur === "musik"
        ? this.blende.einblenden(jetzt, musikEin)
        : { ab: jetzt, voll: jetzt + UEBERBLENDEN_S };
    regler.gain.setValueAtTime(STILLE, jetzt);
    regler.gain.setValueAtTime(STILLE, ein.ab);
    regler.gain.exponentialRampToValueAtTime(1, ein.voll);
    regler.connect(this.ziel(spur));
    const quelle = this.ctx.createBufferSource();
    quelle.buffer = geladen.puffer;
    quelle.loop = !(ordner === "musik" && angaben.einmalig.has(geladen.stamm));
    this.verbinde(quelle, regler, ordner, geladen.stamm, angaben);
    quelle.start(ein.ab);
    this.laufend[spur] = { angabe, quelle, regler };
    if (spur === "musik") vermerke(`Musik beginnt: ${angabe}`);
  }

  /**
   * Spielt ein Geräusch einmal (`#klang`); fehlt die Datei, geschieht nichts. Ist die Kennung ein
   * erzeugtes Motiv (ton/motive.ts: aha, hale, blindschach.e4 …), erzeugt der Browser es selbst und
   * spielt es mit der Musik (Regler „Musik“). Mit `wie` beginnt eine Datei später und spielt leiser (Zug, der schon nah ist).
   */
  async spieleEinmal(angabe: string, wie?: Einmalklang): Promise<void> {
    if (imHintergrund()) return; // sonst klänge alles Verpasste bei der Rückkehr auf einmal
    const motiv = motivFuer(angabe);
    if (motiv) {
      spieleMotiv(this.ctx, this.gesamt.musik, motiv);
      return;
    }
    const [geladen, angaben] = await Promise.all([
      this.holePuffer("klang", angabe),
      this.tabellen(),
    ]);
    if (!geladen || imHintergrund()) return;
    const quelle = this.ctx.createBufferSource();
    quelle.buffer = geladen.puffer;
    const ziel = klangziel(this.ctx, this.gesamt.geraeusche, wie);
    this.verbinde(quelle, ziel, "klang", geladen.stamm, angaben);
    quelle.start(this.ctx.currentTime, wie?.versatz ?? 0);
  }

  /** Belegter Speicher der dekodierten Puffer (Bytes), für Messungen. */
  pufferBytes(): number {
    return this.vorrat.belegt();
  }

  /** Blendet alles aus (Abenteuer verlassen). */
  stoppeAlles(): void {
    this.inVorbereitung = null;
    for (const spur of ["musik", "geraeusch", "quelle"] as const) {
      this.wunsch[spur]++;
      this.blendeAus(spur, AUSBLENDEN_S);
    }
    this.spuren.stoppe(AUSBLENDEN_S);
  }

  /**
   * Ein Stück in Spuren (spuren.json nennt es, der Grund ist da): true, wenn es so spielt oder der
   * Wunsch inzwischen überholt ist; false, dann spielt die volle Mischung als eine Datei.
   */
  private async spieleSpuren(angabe: string, nummer: number, einDauer: number): Promise<boolean> {
    const angaben = await this.tabellen();
    const stamm = stammVon(dateienFuer("musik", angabe)[0] ?? angabe);
    const a = angaben.spuren.get(stamm);
    if (!a) return false;
    const gilt = () => nummer === this.wunsch.musik;
    const spielt = await this.spuren.starte(angabe, stamm, a, gilt, einDauer);
    if (spielt && gilt()) vermerke(`Musik beginnt in Spuren: ${angabe}`);
    return spielt;
  }

  /** Lädt ein Musikstück in den Vorrat (Spuren oder volle Mischung), ohne es zu spielen. */
  private async bereiteVor(angabe: string): Promise<void> {
    const { spuren } = await this.tabellen();
    const stamm = stammVon(dateienFuer("musik", angabe)[0] ?? angabe);
    const a = spuren.get(stamm);
    if (a) await this.spuren.ladeSpuren(stamm, a);
    else await this.holePuffer("musik", angabe);
  }

  /** Die Tabellen des Pakets, einmal geladen (ton/tonangaben.ts). */
  private tabellen(): Promise<Tonangaben> {
    if (this.angaben) return this.angaben;
    let gescheitert = false;
    const angaben = ladeTonangaben((pfad) =>
      this.lade(pfad).catch((fehler: unknown) => {
        gescheitert = true;
        throw fehler;
      }),
    );
    this.angaben = angaben;
    // Scheiterte das Laden, gelten leere Tabellen nur dieses Mal.
    void angaben.then(() => {
      if (gescheitert) this.angaben = null;
    });
    return angaben;
  }

  /** Verbindet eine Quelle mit ihrem Ziel; leise Geräusche über die weiche Anhebung (pegel.json). */
  private verbinde(
    quelle: AudioBufferSourceNode,
    ziel: AudioNode,
    ordner: Ordner,
    stamm: string,
    angaben: Tonangaben,
  ): void {
    const db = ordner === "klang" ? angaben.anhebungDb.get(stamm) : undefined;
    if (db === undefined || db <= 0) {
      quelle.connect(ziel);
      return;
    }
    const anhebung = weicheAnhebung(this.ctx, db);
    quelle.connect(anhebung);
    anhebung.connect(ziel);
  }

  /** Wohin eine Spur klingt: Musik und Quelle über ihren Anteil, das Dauergeräusch über den Raum. */
  private ziel(spur: Spur): GainNode {
    if (spur === "musik") return this.anteil.karte;
    if (spur === "quelle") return this.anteil.quelle;
    return this.raum;
  }

  private blendeAus(spur: Spur, voll: number): void {
    const alt = this.laufend[spur];
    if (!alt) return;
    this.laufend[spur] = null;
    const jetzt = this.ctx.currentTime;
    // Musik: vom jetzigen Pegel aus (ein Stück mitten im Einblenden ist schneller still).
    const dauer =
      spur === "musik"
        ? Math.max(this.blende.ausblenden(jetzt, alt.regler.gain.value, voll), KUERZESTE_BLENDE_S)
        : voll;
    halteJetzt(alt.regler.gain, jetzt);
    alt.regler.gain.exponentialRampToValueAtTime(STILLE, jetzt + dauer);
    alt.quelle.stop(jetzt + dauer);
  }

  /** Der dekodierte Puffer zu einer Angabe: erste Datei, die es gibt (m4a vor ogg), sonst null. */
  private holePuffer(ordner: Ordner, angabe: string): Promise<Geladen | null> {
    return this.vorrat.hole(`${ordner}:${angabe}`, dateienFuer(ordner, angabe));
  }

  /** Vergisst Fehlschläge und fehlende Dateien: Der nächste Wunsch lädt sie neu (tonvorrat.ts). */
  vergissFehlende(): void {
    this.vorrat.vergissFehlende();
  }

  /** Was die Musik gerade tut, gemessen am verlangten Stück (Wächter, ton/tonwaechter.ts). */
  musikzustand(soll: string | null): Musikzustand {
    const laufend = this.laufend.musik;
    const spielt = this.spuren.messung()?.angabe ?? laufend?.angabe ?? null;
    return {
      spielt,
      laedt: this.musikLaedt !== 0,
      einmalig: laufend !== null && !laufend.quelle.loop,
      fehlt: soll !== null && this.fehltGanz(soll),
      spitze: this.spitze(),
    };
  }

  /** Gibt es das Stück im Paket nicht? Scheiterte nur eine Spur, lohnt ein neuer Versuch. */
  private fehltGanz(angabe: string): boolean {
    const stamm = stammVon(dateienFuer("musik", angabe)[0] ?? angabe);
    return this.vorrat.fehlt(`musik:${angabe}`) && !this.vorrat.scheiterte(`musik:${stamm}.`);
  }

  /** Nimmt die Musik ganz weg und vergisst Fehlschläge: Der nächste Wunsch startet sie neu (Wächter). */
  vergissMusik(): void {
    this.wunsch.musik++;
    this.inVorbereitung = null;
    this.blendeAus("musik", KUERZESTE_BLENDE_S);
    this.spuren.stoppe(KUERZESTE_BLENDE_S);
    this.vergissFehlende();
  }

  /** Das Laden dieses Musikwunschs ist zu Ende (ein späterer lädt vielleicht noch). */
  private musikGeladen(nummer: number): void {
    if (this.musikLaedt === nummer) this.musikLaedt = 0;
  }

  /** Spitze am Ausgang der Musik, bezogen auf vollen Regler (leise gestellt ist nicht still), oder null. */
  private spitze(): number | null {
    const regler = this.gesamt.musik.gain.value;
    if (!this.messer || regler < STILLE) return null;
    const werte = new Float32Array(this.messer.fftSize);
    this.messer.getFloatTimeDomainData(werte);
    return werte.reduce((hoechste, w) => Math.max(hoechste, Math.abs(w)), 0) / regler;
  }
}
