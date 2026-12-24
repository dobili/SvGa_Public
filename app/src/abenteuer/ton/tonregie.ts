/**
 * Die Tonregie des Abenteuers: hält die Lage (ton/tonplan.ts) und sagt dem Spieler, was klingen
 * soll. Oberwelt, Dialog und Ansicht rufen nur diese Funktionen auf (Atmosphäre T1, T2).
 *
 * Rolle im Gesamtbild: Eine Regie für das ganze Abenteuer, weil Musik über Dialog, Karte und
 * Partie hinweg weiterläuft. Ohne Web Audio oder vor der ersten Berührung (iPhone) bleibt sie
 * stumm, merkt sich aber die Lage, damit nach dem Entsperren das Richtige spielt.
 * Geräusche als Text (ton/untertitel.ts): Ist die Einstellung an, meldet die Regie Musik beim
 * Wechsel, das Dauergeräusch beim Betreten einer Karte oder beim Wechsel im Dialog und jedes
 * einmalige Geräusch, auch wenn der Ton aus ist (wer nicht hört, schaltet ihn oft gar nicht ein).
 * Titelmusik (28.11.2026): Unter Startbild und Hauptmenü spielt das Titelstück durchgehend
 * (`titelAn`, ton/useTitelmusik.ts); beim Spielbeginn blendet es in 1 s aus (`titelAus`).
 * Abhängigkeiten: ton/tonplan.ts, ton/spielwerk.ts (Spieler), ton/untertitel.ts, app/ton.ts.
 */
import {
  EINZELSCHLAG,
  GLOCKE_NACH_UHR,
  SCHLAGABSTAND_MS,
  schlaegeFuerZeile,
} from "./glockenschlag";
import { istGestoppterTon } from "../../app/ton";
import { beiTonladestand, tonladestand } from "../paket/aktton";
import {
  befehleAus,
  betritt,
  dialogEnde,
  pegel,
  soll,
  STILLE_LAGE,
  wende,
  type Abenteuerton,
  type Tonlage,
} from "./tonplan";
import type { Geraeuschquelle } from "./geraeuschraum";
import { KEINE_NAEHE, naehe, type Klangort, type Naehe } from "./klangquelle";
import { artVon, Raumregie, type Raumuhr } from "./raumregie";
import type { Einmalklang } from "./einmalklang";
import { Mischregie } from "./mischregie";
import type { Musikmessung } from "./musikspuren";
import type { Mischlage } from "./spurenmischung";
import { spielwerk, tonfehler, type Spielwerk } from "./spielwerk";
import { leereUntertitel, meldeUntertitel, type Untertitelart } from "./untertitel";

/**
 * Das Titelstück (Klangplan A3 `titel`: Gitarre mit dem Thema von Maple Falls, Ambroses Kopf, das
 * Aha; Schleife). Es spielt unter Startbild und Hauptmenü (Wunsch des Autors, 28.11.2026).
 */
export const TITELMUSIK = "titel";
/** So schnell geht die Titelmusik, wenn das Spiel beginnt (Sekunden). */
export const TITEL_AUSBLENDEN_S = 1;

/** Was zuletzt als Text gemeldet wurde je Spur; undefined heißt „beim nächsten Mal melden“. */
type Gemeldet = Partial<Record<"musik" | "geraeusch" | "quelle", string | null>>;

/** Was der Tonmesser meldet (Oberflächentests, Pegelprotokoll): Musik, Spuren, Dialog, Raum. */
export interface Tonmessung {
  readonly musik: string | null;
  /** Was die Lage spielen will, auch stumm (Oberflächentests: Kampfmusik ohne Ton im Testbrowser). */
  readonly soll: string | null;
  readonly spuren: Musikmessung | null;
  readonly dialog: boolean;
  readonly raum: number | null;
  readonly mischlage: Mischlage;
  /** Spitze am Ausgang der Musik gerade jetzt (0 bis 1): Kommt wirklich etwas an? */
  readonly spitze: number | null;
}

type Tags = Readonly<Record<string, string>>;

/** Der Fehlerweg eines Spielers (spielwerk.ts, `tonfehler`). */
const fehlerVon = (werk: Spielwerk) => (fehler: unknown) => tonfehler(fehler, werk);

export class Tonregie {
  private lage: Tonlage = STILLE_LAGE;
  private letzteKarte: Tonlage | null = null; // für partieMitKartenton
  /** Das Kampfthema der laufenden Partie; `rueckkehr`: Die nächste Musik folgt darauf (kurze Blende). */
  private kampfthema: string | null = null;
  private rueckkehr = false;
  private laut = false;
  /** Klangquellen der aktuellen Karte (T28) und was davon gerade beim Helden klingt. */
  private orte: readonly Klangort[] = [];
  private nah: Naehe = KEINE_NAEHE;
  private untertitelAn = false;
  private gemeldet: Gemeldet = {};
  /** Pegel des Dauergeräuschs nach Ort und Ankunft (räumliche Geräusche, 22.11.2026). */
  private readonly raum: Raumregie;
  /** Lage der Spurenmischung: Innenraum, Siege, Musiker (Klangplan A0.1). */
  private readonly mischung: Mischregie;
  private dialogAktiv = false;
  /** Zuletzt eingestellte Pegel und der Spieler, der sie schon hat (undefined: noch keiner gefragt). */
  private pegel: { readonly musik: number; readonly geraeusche: number } | null = null;
  private eingerichtet: Spielwerk | null | undefined = undefined;

  constructor(
    private readonly werk: () => Spielwerk | null,
    private readonly melde: (art: Untertitelart, angabe: string) => void = meldeUntertitel,
    uhr?: Raumuhr,
  ) {
    this.raum = new Raumregie((faktor) => this.mitWerk((w) => w.setzeRaum?.(faktor)), uhr);
    this.mischung = new Mischregie((arbeit) =>
      this.mitWerk((w) =>
        arbeit({ setzeMischlage: (l) => w.setzeMischlage?.(l), neueKarte: () => w.neueKarte?.() }),
      ),
    );
  }

  /** Was gerade klingt, für Oberflächentests und das Pegelprotokoll (ton/tonmesser). */
  messung(): Tonmessung {
    const werk = this.werk();
    return {
      musik: this.laut ? soll(this.lage).musik : null,
      soll: soll(this.lage).musik,
      spuren: werk?.musikmessung?.() ?? null,
      dialog: this.dialogAktiv,
      raum: this.raum.pegel,
      mischlage: this.mischung.lage,
      spitze: werk?.musikzustand?.(null).spitze ?? null,
    };
  }

  /**
   * Startbild oder Hauptmenü: die Titelmusik statt des Tons einer Karte (auch nach dem Rückweg aus
   * der Welt). Läuft sie schon, spielt sie weiter, ohne neu zu beginnen; fehlte sie (Paket noch
   * nicht da), versucht der Aufruf sie neu. Ohne Paket oder Ton bleibt es still.
   */
  titelAn(): void {
    if (this.lage.karteMusik !== TITELMUSIK || this.lage.szeneMusik !== undefined) {
      this.lage = { ...STILLE_LAGE, karteMusik: TITELMUSIK };
      this.orte = [];
      this.nah = KEINE_NAEHE;
      this.setzeDialog(false);
    }
    this.mitWerk((w) => w.vergissFehlende?.());
    this.spiele();
  }

  /**
   * Das Spiel beginnt oder geht weiter: Die Titelmusik blendet in 1 s aus. Hat die Welt schon eine
   * Karte betreten (deren Musik überblendet dann selbst), ändert sich nichts.
   */
  titelAus(): void {
    if (this.lage.karteMusik !== TITELMUSIK) return;
    this.lage = STILLE_LAGE;
    this.spiele(TITEL_AUSBLENDEN_S);
  }

  /**
   * Eine Partie beginnt: ihr Kampfthema (ton/kampfmusik.ts) als Musik der Szene, bis die Welt
   * nach der Partie die Karte wieder betritt. `null` lässt die Musik, wie sie ist.
   */
  partieBeginnt(kampfthema: string | null): void {
    if (kampfthema === null || this.lage.bleibt) return;
    this.kampfthema = kampfthema;
    // Dauergeräusch und Klangquellen der Karte schweigen in der Partie.
    this.lage = { ...this.lage, szeneMusik: kampfthema, szeneGeraeusch: null };
    this.orte = [];
    this.nah = KEINE_NAEHE;
    this.spiele();
  }

  /** Partie ohne Kampfthema (Reisebrett, Finale): Der Ton der verlassenen Karte läuft weiter. */
  partieMitKartenton(): void {
    if (this.lage !== STILLE_LAGE || this.letzteKarte === null) return;
    this.lage = this.letzteKarte;
    this.spiele();
  }

  /** Eine Partie oder Runde ist zu Ende (Steigerung des Kampfthemas je Sieg). */
  ergebnis(sieg: boolean): void {
    this.mischung.ergebnis(sieg);
  }

  /** Ist Ton zu hören (Ton der App an, nicht stumm, ein Regler über 0)? */
  get hoerbar(): boolean {
    return this.laut;
  }

  /** Lautstärken und Stummschalter (Einstellungen); `tonAn` ist der allgemeine Ton der App. */
  stelleEin(e: Abenteuerton, tonAn: boolean): void {
    const p = pegel(e, tonAn);
    this.pegel = p;
    this.laut = p.musik > 0 || p.geraeusche > 0;
    // Frisch eingeschaltet: Was gerade klingt, gleich als Text zeigen.
    if (e.untertitel && !this.untertitelAn) this.gemeldet = {};
    if (!e.untertitel) leereUntertitel();
    this.untertitelAn = e.untertitel;
    this.mitWerk((w) => w.setzePegel(p.musik, p.geraeusche));
    this.spiele();
  }

  /**
   * Eine Karte wurde betreten: ihre Musik und ihr Dauergeräusch aus orte.json, die Klangquellen
   * der Musik (T28) und die Stellen, von denen das Dauergeräusch kommt (ton/geraeuschraum.ts).
   */
  karteBetreten(
    musik?: string | null,
    geraeusch?: string | null,
    quellen: readonly Klangort[] = [],
    geraeuschquellen: readonly Geraeuschquelle[] = [],
    karte: { readonly kennung: string; readonly innen: boolean } | null = null,
  ): void {
    this.lage = betritt(this.lage, musik, geraeusch);
    this.mischung.betreten(karte?.kennung ?? null, karte?.innen ?? false, geraeuschquellen);
    this.raum.betreten(artVon(soll(this.lage).geraeusch), geraeuschquellen);
    this.orte = quellen;
    this.nah = KEINE_NAEHE;
    // Das Dauergeräusch erscheint bei jedem Betreten als Text, die Musik nur beim Wechsel.
    this.gemeldet = { musik: this.gemeldet.musik };
    this.spiele();
  }

  /** Der Held steht auf einem neuen Feld: Klangquellen in der Nähe lauter oder leiser (T28). */
  heldBei(x: number, y: number): void {
    this.raum.heldBei(x, y);
    this.mischung.heldBei(x, y);
    if (this.orte.length === 0) return;
    this.nah = naehe(this.orte, x, y);
    this.spiele();
  }

  /** Die Marken einer neuen Dialogzeile (`#musik`, `#geraeusch`, `#klang`). */
  dialogzeile(tags: Readonly<Record<string, string>>): void {
    for (const befehl of befehleAus(tags)) {
      if (befehl.art === "klang") {
        if (this.untertitelAn) this.melde("klang", befehl.kennung);
        if (this.laut) this.spieleKlang(befehl.kennung, tags);
      } else this.lage = wende(this.lage, befehl);
    }
    this.setzeDialog(true);
    this.spiele();
  }

  /** Ein Klang einmal; `turmuhr` ohne Zahl schlägt so oft, wie die Spieluhr zeigt (glockenschlag.ts). */
  private spieleKlang(kennung: string, tags: Tags, wie?: Einmalklang): void {
    const schlaege = kennung === GLOCKE_NACH_UHR ? schlaegeFuerZeile(tags) : 0;
    if (schlaege === 0) {
      this.mitWerk((w) => void w.spieleEinmal(kennung, wie).catch(fehlerVon(w)));
      return;
    }
    for (let i = 0; i < schlaege; i++)
      setTimeout(
        () => this.mitWerk((w) => void w.spieleEinmal(EINZELSCHLAG).catch(fehlerVon(w))),
        i * SCHLAGABSTAND_MS,
      );
  }

  /** Ein Klang außerhalb eines Dialogs (Telefon einer Zeitbrücke, vorbeifahrender Zug), mit Untertitel. */
  klangEinmal(kennung: string, wie?: Einmalklang): void {
    if (this.untertitelAn) this.melde("klang", kennung);
    if (this.laut) this.spieleKlang(kennung, {}, wie);
  }

  /** Der Dialog ist zu Ende: zurück zum Ton der Karte (außer `#musik:bleibt`). */
  dialogBeendet(): void {
    this.lage = dialogEnde(this.lage);
    this.setzeDialog(false);
    this.spiele();
  }

  /** Unter Dialogzeilen klingt die Musik 3 dB leiser (Klangplan A0, Regel 3). */
  private setzeDialog(aktiv: boolean): void {
    if (aktiv === this.dialogAktiv) return;
    this.dialogAktiv = aktiv;
    this.mitWerk((w) => w.setzeDialog?.(aktiv));
  }

  /** Der Ton ist nachgeladen (paket/aktton.ts): Was eben fehlte, jetzt spielen. */
  nachgeladen(): void {
    this.mitWerk((w) => w.vergissFehlende?.());
    this.spiele();
  }

  /**
   * Eine Ansicht des Abenteuers geht, die nächste kommt (ton/tonuebergabe.ts): Was klingt, klingt
   * weiter; es gilt wieder der Ton der Karte, den die nächste Ansicht mit `stelleEin` beginnt.
   * Sonderfall: Ohne bekannte Karte (App in der Partie neu geöffnet) bleibt das Kampfthema, bis die
   * Welt ihre Karte betritt.
   */
  uebergib(): void {
    this.setzeDialog(false);
    leereUntertitel();
    const { karteMusik, karteGeraeusch, szeneMusik } = this.lage;
    // Nur das Kampfthema weicht schnell; Musik eines Moments (Sieg, Finale) klingt gewöhnlich aus.
    this.rueckkehr = this.kampfthema !== null && szeneMusik === this.kampfthema;
    this.kampfthema = null;
    if (karteMusik === null && karteGeraeusch === null) return;
    this.lage = betritt(STILLE_LAGE, karteMusik, karteGeraeusch);
  }

  /** Welche Musik jetzt hörbar sein müsste, null bei gewollter Stille (Wächter, ton/tonwache.ts). */
  get hoerbaresSoll(): string | null {
    return this.laut && this.pegel?.musik ? soll(this.lage).musik : null;
  }

  /** Beginnt die Musik neu, weil sie ausgeblieben ist (Wächter). */
  starteMusikNeu(): void {
    this.mitWerk((w) => w.vergissMusik?.());
    this.spiele();
  }

  /** Das Abenteuer wird verlassen: alles blendet aus, die Lage beginnt neu. */
  verlassen(): void {
    const { karteMusik } = this.lage;
    if (karteMusik !== null && karteMusik !== TITELMUSIK)
      this.letzteKarte = betritt(STILLE_LAGE, karteMusik, this.lage.karteGeraeusch);
    this.lage = STILLE_LAGE;
    this.rueckkehr = false;
    this.orte = [];
    this.nah = KEINE_NAEHE;
    this.gemeldet = {};
    this.setzeDialog(false);
    leereUntertitel();
    this.mitWerk((w) => w.stoppeAlles());
  }

  /** Was gerade klingen soll (für Tests und die Anzeige). */
  get soll() {
    return soll(this.lage);
  }

  /** Meldet als Text, was sich seit der letzten Meldung geändert hat (nur Neues, nicht Stille). */
  private meldeAenderungen(): void {
    const s = soll(this.lage);
    const spuren = [
      ["musik", "musik", s.musik],
      ["geraeusch", "klang", s.geraeusch],
      ["quelle", "musik", this.nah.musik],
    ] as const;
    for (const [spur, art, angabe] of spuren) {
      if (this.gemeldet[spur] === angabe) continue;
      this.gemeldet[spur] = angabe;
      if (this.untertitelAn && angabe) this.melde(art, angabe);
    }
  }

  /** Lässt klingen, was die Lage will; `ausblenden` (s) gilt, wenn die Musik dabei endet. */
  private spiele(ausblenden?: number): void {
    this.meldeAenderungen();
    // Ein Geräusch aus dem Dialog (`#geraeusch`) hat eigene Quellen nicht: Es klingt im Grundpegel.
    this.raum.geraeusch(artVon(soll(this.lage).geraeusch));
    this.mischung.musikJetzt(soll(this.lage).musik, this.lage.szeneMusik);
    const s = this.laut ? soll(this.lage) : { musik: null, geraeusch: null };
    // Die kurze Blende gilt einmal: für die Musik, die das Kampfthema ablöst.
    const rueckkehr = this.rueckkehr && s.musik !== null && this.lage.szeneMusik === undefined;
    this.rueckkehr &&= this.lage.szeneMusik !== undefined;
    this.mitWerk((werk) => {
      const fehler = fehlerVon(werk);
      void werk.spieleSchleife("musik", s.musik, ausblenden, rueckkehr).catch(fehler);
      void werk.spieleSchleife("geraeusch", s.geraeusch).catch(fehler);
      // Die Quelle schweigt im Dialog mit eigener Musik nicht: Sie gehört zum Ort, nicht zur Szene.
      void werk.spieleSchleife("quelle", this.laut ? this.nah.musik : null).catch(fehler);
      werk.setzeNaehe(this.laut && this.nah.musik ? this.nah.anteil : 0);
    });
  }

  /**
   * Ein neuer Spieler kennt weder Lautstärke noch Lage (alle Regler stehen auf 1): beides setzen.
   * Warum (23.12.2026): Nach „Context is stopped“ spielte er sonst mit voller Lautstärke weiter.
   */
  private richteEin(werk: Spielwerk): void {
    this.eingerichtet = werk;
    if (this.pegel) werk.setzePegel(this.pegel.musik, this.pegel.geraeusche);
    if (this.raum.pegel !== null) werk.setzeRaum?.(this.raum.pegel);
    werk.setzeMischlage?.(this.mischung.lage);
    if (this.dialogAktiv) werk.setzeDialog?.(true);
  }

  /**
   * Arbeit am Spieler, wenn es einen gibt. Ist der Tonerzeuger gestoppt (WebKit beim Neuladen:
   * „Context is stopped“), wird er verworfen und der Ton fällt diesmal aus; andere Fehler gehen
   * weiter an den Aufrufer (keine verschluckten Fehler).
   */
  private mitWerk(arbeit: (werk: Spielwerk) => void): void {
    const werk = this.werk();
    if (!werk) {
      this.eingerichtet = null;
      return;
    }
    // Der erste Spieler bekommt alles über die gewöhnlichen Aufrufe.
    if (this.eingerichtet === undefined) this.eingerichtet = werk;
    try {
      if (werk !== this.eingerichtet) this.richteEin(werk);
      arbeit(werk);
    } catch (fehler: unknown) {
      if (!istGestoppterTon(fehler)) throw fehler;
      tonfehler(fehler, werk);
    }
  }
}

/** Die eine Tonregie des Abenteuers. */
export const tonregie = new Tonregie(spielwerk);

// Tonmesser für Oberflächentests und das Pegelprotokoll: liest nur, ändert nichts.
(globalThis as { __tonmesser?: () => Tonmessung }).__tonmesser = () => tonregie.messung();

// Ist der Ton im Hintergrund fertig geladen, spielt, was beim Betreten der Karte noch fehlte.
beiTonladestand(() => {
  if (tonladestand().art === "vollstaendig") tonregie.nachgeladen();
});
