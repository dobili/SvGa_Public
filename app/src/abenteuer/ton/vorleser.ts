/**
 * Ambroses Stimme: liest Zeilen mit der Sprachausgabe des Geräts vor (Web Speech API,
 * speechSynthesis), offline, wo das Gerät Stimmen mitbringt.
 *
 * Rolle im Gesamtbild: Der Dialog (dialog/Dialog.tsx über ton/useVorlesen.ts) gibt jede neue Zeile
 * hierher; gelesen wird nur, wer in VORLESENDE steht (bisher Ambrose, der Geist und Mentor). Weitere
 * Sprecher kommen mit einem Eintrag dazu (Tempo und Tonhöhe je Figur). Die Stimme wählt
 * ton/stimmwahl.ts, den Text richtet ton/vorlesetext.ts her. Während Ambrose spricht, meldet der
 * Vorleser das an die Tonregie (Musik leiser, ton/tonregie.ts `stimme`).
 * Eigenheiten der Geräte: Chrome und Android liefern die Stimmen erst nach „voiceschanged“, Safari
 * manchmal ohne das Ereignis (deshalb Suche mit Frist); iOS spricht erst, nachdem ein Tippen einmal
 * etwas gesprochen hat (`entsperre`); Chrome vergisst Äußerungen ohne Verweis (onend bleibt aus)
 * und bricht lange Äußerungen nach etwa 15 Sekunden ab (Sätze einzeln, Verweise gehalten); Android
 * hält die Ausgabe nach dem Wechsel in den Hintergrund an (`resume` vor dem Sprechen). Ein Abbruch
 * meldet „interrupted“ oder „canceled“: erwartet, kein Fehler. Andere Fehler stehen in der Konsole.
 * Abhängigkeiten: ton/stimmwahl.ts, ton/vorlesetext.ts.
 */
import { stimmenFuer, waehleStimme, type Geraetestimme } from "./stimmwahl";
import { vorlesetext } from "./vorlesetext";

/** Tempo und Tonhöhe einer Figur (1 ist die Vorgabe des Geräts). */
export interface Stimmprofil {
  readonly tempo: number;
  readonly tonhoehe: number;
}

/**
 * Wer vorgelesen wird, mit Profil. Ambrose: ruhig und tiefer (ein alter Herr aus dem Delta); so
 * klingt auch eine Frauenstimme, falls das Gerät keine Männerstimme hat, etwas dunkler.
 */
export const VORLESENDE: Readonly<Record<string, Stimmprofil>> = {
  ambrose: { tempo: 0.88, tonhoehe: 0.78 },
};

/** Ein Satz für die Sprachausgabe mit den Rückmeldungen. */
export interface Satzauftrag {
  readonly text: string;
  readonly sprache: string;
  readonly stimme: Geraetestimme | null;
  readonly profil: Stimmprofil;
  readonly lautstaerke: number;
  readonly beiBeginn: () => void;
  readonly beiEnde: () => void;
  readonly beiFehler: (art: string) => void;
}

/** Was der Vorleser vom Gerät braucht (im Browser `browserwerk`, im Test eine Fälschung). */
export interface Sprachwerk {
  stimmen(): readonly Geraetestimme[];
  sprich(auftrag: Satzauftrag): void;
  brichAb(): void;
  /** Meldet, wenn das Gerät neue Stimmen hat; gibt die Abmeldung zurück. */
  beiStimmwechsel(rueckruf: () => void): () => void;
}

/** Stand der Stimmen für die Einstellungen. */
export interface Stimmlage {
  /** Kann das Gerät überhaupt sprechen (Web Speech API da)? */
  readonly moeglich: boolean;
  /** Läuft die Suche noch (Stimmen kommen asynchron)? */
  readonly sucht: boolean;
  readonly stimmen: readonly Geraetestimme[];
}

/** So lange wartet die Suche auf Stimmen, bevor „keine Stimme“ gilt (Safari meldet nicht immer). */
export const STIMMSUCHE_MS = 2500;
/** Längste Äußerung am Stück (Zeichen); längere Zeilen gehen satzweise (Chrome bricht sonst ab). */
const SATZ_HOECHSTENS = 180;
/** Fehlerarten, die ein gewollter Abbruch auslöst. */
const ABBRUCH = new Set(["interrupted", "canceled"]);

/** Teilt einen Text in Sätze, die zusammen höchstens SATZ_HOECHSTENS Zeichen lang sind. */
export function saetze(text: string): readonly string[] {
  const teile = text.split(/(?<=[.!?;:])\s+/).filter((t) => t.length > 0);
  const ergebnis: string[] = [];
  for (const teil of teile) {
    const letzter = ergebnis.at(-1);
    if (letzter !== undefined && letzter.length + teil.length + 1 <= SATZ_HOECHSTENS) {
      ergebnis[ergebnis.length - 1] = `${letzter} ${teil}`;
    } else ergebnis.push(teil);
  }
  return ergebnis;
}

/** Der Vorleser: Stimmenliste, Sprechen, Abbrechen, Ducking-Meldung. */
export class Vorleser {
  private liste: readonly Geraetestimme[] = [];
  private sucht: boolean;
  private lage: Stimmlage;
  private readonly hoerer = new Set<() => void>();
  /** Zählt Aufträge: Rückmeldungen eines abgebrochenen Auftrags zählen nicht mehr. */
  private auftrag = 0;
  private spricht = false;
  private entsperrt = false;

  constructor(
    private readonly werk: Sprachwerk | null,
    private readonly beiSprechen: (aktiv: boolean) => void = () => undefined,
    uhr: (rueckruf: () => void, ms: number) => void = (r, ms) => void setTimeout(r, ms),
  ) {
    this.sucht = werk !== null;
    this.liste = werk?.stimmen() ?? [];
    if (this.liste.length > 0) this.sucht = false;
    this.lage = this.neueLage();
    if (!werk || !this.sucht) return;
    werk.beiStimmwechsel(() => this.liesStimmen());
    uhr(() => {
      this.sucht = false;
      this.liesStimmen();
    }, STIMMSUCHE_MS);
  }

  /** Der Stand der Stimmen (gleiches Objekt, bis sich etwas ändert; für useSyncExternalStore). */
  stimmlage(): Stimmlage {
    return this.lage;
  }

  /** Meldet Änderungen der Stimmlage; gibt die Abmeldung zurück. */
  abonniere(hoerer: () => void): () => void {
    this.hoerer.add(hoerer);
    return () => this.hoerer.delete(hoerer);
  }

  /** Hat das Gerät eine Stimme in der Sprache? Während der Suche noch nicht entschieden: true. */
  hatStimme(sprache: string): boolean {
    return this.lage.sucht || stimmenFuer(this.lage.stimmen, sprache).length > 0;
  }

  /**
   * Liest eine Zeile vor, wenn der Sprecher in VORLESENDE steht; bricht Laufendes vorher ab.
   * Ausgabe: ob gesprochen wird. Beispiel: („ambrose“, „Ich nahm: 37. Txd7.“, „de“) → true, das
   * Gerät sagt „Ich nahm: Zug 37: Turm schlägt d7.“
   */
  lies(sprecher: string, zeile: string, sprache: string, gewaehlt = ""): boolean {
    const profil = VORLESENDE[sprecher];
    this.brichAb();
    if (!profil) return false;
    return this.sprich(zeile, sprache, profil, gewaehlt);
  }

  /** Probe aus den Einstellungen (im Tippen, damit iOS entsperrt): ein Satz mit Ambroses Profil. */
  probe(text: string, sprache: string, gewaehlt = ""): boolean {
    this.entsperrt = true;
    this.brichAb();
    return this.sprich(text, sprache, VORLESENDE.ambrose ?? { tempo: 1, tonhoehe: 1 }, gewaehlt);
  }

  /**
   * Muss in einem Tippen laufen: iOS gibt die Sprachausgabe erst frei, wenn eine Geste einmal
   * etwas gesprochen hat. Eine stumme, leere Äußerung genügt; nur einmal je Sitzung.
   */
  entsperre(): void {
    if (this.entsperrt || !this.werk) return;
    this.entsperrt = true;
    this.werk.sprich({
      text: " ",
      sprache: "",
      stimme: null,
      profil: { tempo: 1, tonhoehe: 1 },
      lautstaerke: 0,
      beiBeginn: () => undefined,
      beiEnde: () => undefined,
      beiFehler: (art) => this.meldeFehler(art),
    });
  }

  /** Bricht ab, was gerade gesprochen wird (Weitertippen, Gespräch zu); die Musik wird wieder laut. */
  brichAb(): void {
    this.auftrag += 1;
    if (!this.werk) return;
    this.werk.brichAb();
    this.setzeSpricht(false);
  }

  private sprich(zeile: string, sprache: string, profil: Stimmprofil, gewaehlt: string): boolean {
    if (!this.werk) return false;
    const stimme = waehleStimme(this.lage.stimmen, sprache, gewaehlt);
    if (!stimme && !this.lage.sucht) return false;
    const teile = saetze(vorlesetext(zeile, sprache));
    if (teile.length === 0) return false;
    const nummer = this.auftrag;
    const gilt = () => nummer === this.auftrag;
    teile.forEach((text, i) => {
      const letzter = i === teile.length - 1;
      this.werk?.sprich({
        text,
        sprache: stimme?.lang ?? sprache,
        stimme,
        profil,
        lautstaerke: 1,
        beiBeginn: () => gilt() && this.setzeSpricht(true),
        beiEnde: () => letzter && gilt() && this.setzeSpricht(false),
        beiFehler: (art) => {
          this.meldeFehler(art);
          if (gilt()) this.setzeSpricht(false);
        },
      });
    });
    return true;
  }

  private meldeFehler(art: string): void {
    if (!ABBRUCH.has(art)) console.warn("Vorlesen fehlgeschlagen:", art);
  }

  private setzeSpricht(aktiv: boolean): void {
    if (aktiv === this.spricht) return;
    this.spricht = aktiv;
    this.beiSprechen(aktiv);
  }

  private liesStimmen(): void {
    const neu = this.werk?.stimmen() ?? [];
    if (neu.length > 0) this.sucht = false;
    this.liste = neu;
    this.lage = this.neueLage();
    for (const h of this.hoerer) h();
  }

  private neueLage(): Stimmlage {
    return { moeglich: this.werk !== null, sucht: this.sucht, stimmen: this.liste };
  }
}
