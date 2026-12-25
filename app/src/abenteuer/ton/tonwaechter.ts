/**
 * Der Wächter der Musik als reine Regel: Soll Musik klingen und kommt nichts an, sagt er, was zu tun
 * ist (Befund des Autors, 23.12.2026: Musik blieb nach Partien und Rätseln weg, bis man die Karte
 * wechselte).
 *
 * Stufen: Zuerst startet er das Stück neu. Hilft das zweimal nicht oder steht die Uhr des
 * Tonerzeugers, weckt er ihn bei der nächsten Berührung (anhalten und fortsetzen), danach legt er bei
 * der nächsten Berührung einen neuen an. iPhones geben Ton nur in einer Berührung frei, deshalb
 * wartet er darauf. Nach HOECHSTENS Eingriffen gibt er Ruhe, bis ein anderes Stück klingen soll.
 * Nichts tut er bei gewollter Stille: kein Stück verlangt, Ton stumm, Datei nicht im Paket,
 * verklungenes einmaliges Stück, Ton noch von keiner Berührung freigegeben.
 * Rolle im Gesamtbild: tonwache.ts fragt jede Sekunde und führt aus. Abhängigkeiten: keine.
 */

/** Was der Spieler über seine Musik weiß (tonspieler.ts, `musikzustand`). */
export interface Musikzustand {
  /** Das laufende Stück, null ohne. */
  readonly spielt: string | null;
  /** Ein Stück lädt gerade. */
  readonly laedt: boolean;
  /** Das laufende Stück spielt nur einmal und darf verklingen. */
  readonly einmalig: boolean;
  /** Das verlangte Stück gibt es im Paket nicht. */
  readonly fehlt: boolean;
  /** Spitze am Ausgang der Musik jetzt, bezogen auf volle Lautstärke; null, wenn nicht messbar. */
  readonly spitze: number | null;
}

/** Eine Beobachtung. */
export interface Tonlage {
  /** Zeit der Seite in Millisekunden. */
  readonly jetzt: number;
  /** Was klingen soll, null bei gewollter Stille. */
  readonly soll: string | null;
  readonly musik: Musikzustand | null;
  /** Zustand und Uhr (Sekunden) des Tonerzeugers. */
  readonly zustand: string;
  readonly uhr: number;
}

export type Eingriff = "neustart" | "wecken" | "erneuern";

/** So lange (ms) darf kein Stück spielen, bevor er eingreift. */
export const OHNE_STUECK_MS = 3000;
/** So lange (ms) darf ein spielendes Stück unhörbar sein (Blende bis 2,7 s, leise Stellen). */
export const UNHOERBAR_MS = 6000;
/** Länger (ms) wartet er nicht auf ein ladendes Stück. */
export const LADEFRIST_MS = 20_000;
/** Unter dieser Spitze (−80 dB) kommt nichts an. */
const UNHOERBAR = 0.0001;
/** Die Uhr steht, wenn sie über UHR_MS weniger als diesen Anteil der echten Zeit läuft. */
const UHR_ANTEIL = 0.2;
const UHR_MS = 2500;
/** Lag so viel Zeit (ms) zwischen zwei Blicken, schlief die Seite: neu beginnen. */
const SCHLAF_MS = 5000;
/** Neustarts, bevor er den Tonerzeuger verdächtigt, und Eingriffe je Stück insgesamt. */
const NEUSTARTS = 2;
export const HOECHSTENS = 6;
/** So lange (ms) nach einer Berührung muss der Ton freigegeben sein. */
const FREIGABE_MS = 1500;

export class Tonwaechter {
  private soll: string | null = null;
  private eingriffe = 0;
  private stillSeit: number | null = null;
  private zuletzt = 0;
  private uhrAb: { readonly jetzt: number; readonly uhr: number } | null = null;
  /** Lief die Uhr beim letzten Vergleich? Erst dann gilt Klang als Erfolg. */
  private uhrGut = false;
  /** Eingriff, der auf die nächste Berührung wartet. */
  private offen: Eingriff | null = null;
  /** Warum er zuletzt eingriff, für das Tonprotokoll. */
  anlass = "";
  /** Berührung, nach der der Tonerzeuger noch nicht lief. */
  private vergeblichSeit: number | null = null;

  /** Die Seite geht in den Hintergrund: Dort steht die Uhr des Tonerzeugers gewollt; danach neu messen. */
  ruhe(): void {
    this.zuletzt = Number.NEGATIVE_INFINITY;
  }

  /** Jede Sekunde: was jetzt zu tun ist; null heißt nichts (oder auf eine Berührung warten). */
  pruefe(l: Tonlage): Eingriff | null {
    if (l.soll !== this.soll) this.beginneNeu(l.soll);
    const schlief = l.jetzt - this.zuletzt > SCHLAF_MS;
    this.zuletzt = l.jetzt;
    if (l.zustand === "running") this.vergeblichSeit = null;
    if (schlief || l.zustand !== "running" || !erwartet(l)) {
      this.stillSeit = null;
      this.uhrAb = null;
      return null;
    }
    // Kleiner als zuletzt: ein anderer Tonerzeuger, seine Uhr beginnt bei 0.
    if (this.uhrAb && l.uhr < this.uhrAb.uhr) this.vergissUhr();
    if (this.uhrSteht(l))
      return this.greifeEin(this.eingriffe === 0 ? "wecken" : "erneuern", "die Uhr steht");
    if (klingt(l)) {
      this.stillSeit = null;
      if (this.uhrGut) {
        this.eingriffe = 0;
        this.offen = null;
      }
      return null;
    }
    this.stillSeit ??= l.jetzt;
    if (l.jetzt - this.stillSeit < frist(l)) return null;
    this.stillSeit = l.jetzt;
    const grund = `${frist(l) / 1000} s ${stille(l)}`;
    if (this.eingriffe < NEUSTARTS) return this.greifeEin("neustart", grund);
    return this.greifeEin(this.eingriffe === NEUSTARTS ? "wecken" : "erneuern", grund);
  }

  /**
   * Eine Berührung des Spielers: Jetzt gibt das iPhone Ton frei. Ausgabe: der Eingriff, der darauf
   * wartete; oder „erneuern“, wenn der Tonerzeuger trotz einer früheren Berührung nicht läuft.
   */
  beruehrung(jetzt: number, zustand: string): Eingriff | null {
    const { offen } = this;
    this.offen = null;
    if (offen) {
      this.vergissUhr();
      return offen;
    }
    if (zustand === "running") {
      this.vergeblichSeit = null;
      return null;
    }
    this.vergeblichSeit ??= jetzt;
    if (jetzt - this.vergeblichSeit < FREIGABE_MS || this.eingriffe >= HOECHSTENS) return null;
    this.vergeblichSeit = null;
    this.vergissUhr();
    this.eingriffe++;
    this.anlass = `trotz Berührung ${zustand}`;
    return "erneuern";
  }

  private beginneNeu(soll: string | null): void {
    this.soll = soll;
    this.eingriffe = 0;
    this.stillSeit = null;
    this.offen = null;
  }

  /**
   * Nach einem Eingriff am Tonerzeuger neu messen. Warum (Verifizierer, 23.12.2026): Gegen den alten
   * Stand schien die Uhr des neuen zu stehen, und er legte 2 s später grundlos noch einen an.
   */
  private vergissUhr(): void {
    this.uhrAb = null;
    this.uhrGut = false;
    this.stillSeit = null;
  }

  /** Zählt den Eingriff; „neustart“ gilt gleich, die anderen warten auf die nächste Berührung. */
  private greifeEin(art: Eingriff, anlass: string): Eingriff | null {
    if (this.eingriffe >= HOECHSTENS || this.offen) return null;
    this.anlass = anlass;
    this.eingriffe++;
    if (art === "neustart") return art;
    this.offen = art;
    return null;
  }

  /** Läuft der Tonerzeuger angeblich, aber seine Uhr kommt nicht voran? */
  private uhrSteht(l: Tonlage): boolean {
    this.uhrAb ??= { jetzt: l.jetzt, uhr: l.uhr };
    const vergangen = l.jetzt - this.uhrAb.jetzt;
    if (vergangen < UHR_MS) return false;
    const gelaufen = (l.uhr - this.uhrAb.uhr) * 1000;
    this.uhrAb = { jetzt: l.jetzt, uhr: l.uhr };
    this.uhrGut = gelaufen >= vergangen * UHR_ANTEIL;
    return !this.uhrGut;
  }
}

/** Müsste gerade Musik zu hören sein? */
function erwartet({ soll, musik }: Tonlage): boolean {
  if (soll === null || !musik || musik.fehlt) return false;
  return !(musik.einmalig && musik.spielt === soll);
}

/** Spielt das verlangte Stück, und kommt am Ausgang etwas an? */
const klingt = ({ soll, musik }: Tonlage): boolean =>
  musik?.spielt === soll && (musik.spitze === null || musik.spitze > UNHOERBAR);

/** Welche Art von Stille es ist (Tonprotokoll). */
function stille({ soll, musik }: Tonlage): string {
  if (musik?.spielt === soll) return "kein Pegel, obwohl das Stück läuft";
  return musik?.laedt ? "lädt das Stück" : "läuft kein Stück";
}

/** Wie lange Stille jetzt noch in Ordnung ist. */
function frist({ soll, musik }: Tonlage): number {
  if (musik?.spielt === soll) return UNHOERBAR_MS;
  return musik?.laedt ? LADEFRIST_MS : OHNE_STUECK_MS;
}
