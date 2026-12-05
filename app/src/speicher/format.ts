/**
 * Format der Nutzerdaten mit Versionsnummer, leere Daten und Umwandlung älterer Formate.
 *
 * Rolle im Gesamtbild: Vertrag des Moduls Speicher (Konzept 4.7 „Nutzerdaten“, 6.4, 9.4). Alles,
 * was der Leser selbst erarbeitet, steht in einem Objekt mit `schemaVersion`. Jede neue Version
 * der App wandelt ältere Formate um (Konzept 9.4); die Umwandlung ist rein und getestet
 * (Konzept 13: „Jedes frühere Format wird korrekt umgewandelt“).
 * Formate:
 * - Format 0: die Merker der ersten Testversionen im localStorage („svga.einstellungen“,
 *   „svga.lernstand“). Sie werden beim ersten Laden übernommen (format0.ts, wandleUm).
 * - Format 1: Einstellungen, Lernstand, Fortschritt, letzte Sicherung.
 * - Format 2 (ab AP 11): dazu „spiel“ mit laufender Partie, beendeten Partien und Vorlieben
 *   (speicher/partien.ts).
 * - Format 3 (ab AP 13): dazu „karten“, die Wiederholungskarten (training/wiederholung.ts).
 * - Format 4: dazu „fehler“, die Fehlerdatenbank (training/fehlerdatenbank.ts).
 * - Format 5: dazu „sammlung“, die Lernsammlung aus Konzept 4.7
 *   (training/lernsammlung.ts). Eine ältere App lehnt Format 5 als „neuer“ ab, statt die
 *   Sammlung beim nächsten Speichern stillschweigend zu verlieren.
 * - Format 6: zehn statt acht Stufen; gespeicherte Stufen werden umgerechnet
 *   (speicher/stufenskala.ts). Eine ältere App lehnt Format 6 als „neuer“ ab, statt die neuen
 *   Stufen 9 und 10 als falsche Stufen zu lesen.
 * - Format 7: Felder der Gamifizierung (speicher/gamifizierung.ts, Entscheidung E1 des Autors,
 *   31.10.2026); das Tagesprotokoll wird aus vorhandenen Datumsangaben nachgetragen (format7.ts).
 * - Format 8: dazu „variationen“, die eigenen Varianten (training/variationen.ts, Frage i des
 *   Autors vom 1.11.2026). Eine ältere App lehnt Format 8 als „neuer“ ab und hebt die Daten auf.
 * - Format 9: Marken ohne Nummer (Feld „ohneNummer“ je Stellung, „nummernAus“ je Variante, Wunsch
 *   des Autors vom 1.11.2026). Format 8 ist eine Teilmenge davon: Fehlt das Feld, tragen alle
 *   Marken Nummern wie bisher; umgewandelt wird nichts.
 * - Format 10: Kürzel „Fehler mit Buchbezug“ je ausgewerteter Partie (Feld „buchbezug“ im
 *   Partieeintrag, spiel/buchkuerzel.ts, Konzept docs/KONZEPT_FEHLER_BUCHBEZUG.md 4.2). Format 9
 *   ist eine Teilmenge: Fehlt das Feld, rechnet die App die Kürzel im Leerlauf nach
 *   (useBuchkuerzelNachtrag); umgewandelt wird nichts. Eine ältere App lehnt Format 10 als
 *   „neuer“ ab und hebt die Daten auf.
 * - Format 11: dazu „abenteuer“, der Spielstand des Schach-Abenteuers (app/src/abenteuer/,
 *   Entscheidung A3 des Autors, 07.11.2026). Format 10 ist eine Teilmenge: Fehlt das Feld, gibt
 *   es keinen Spielstand (null). Der Stand hat eine eigene Version (speicher/abenteuerstandLesen.ts).
 *   Seit 27.11.2026 ruhen weitere Spielstände in „abenteuerplaetze“ (abenteuerplaetzeLesen.ts),
 *   seit 28.11.2026 liegen Sicherungen des Lesers in „abenteuersicherungen“.
 * - Format 12: dazu „eigeneAbweichungen“, die eigenen Eröffnungsabweichungen aus Partien mit den
 *   Angaben ihrer Wiederholungskarten (training/eigeneabweichungen.ts, Funktion B, 5.12.2026).
 *   Format 11 ist eine Teilmenge: Fehlt das Feld, ist der Stand leer, und die App prüft die
 *   gespeicherten Partien im Leerlauf nach (useAbweichungsNachtrag). Eine ältere App lehnt
 *   Format 12 als „neuer“ ab und hebt die Daten auf.
 * Abhängigkeiten: speicher/stufenskala.ts, training/trainer (Kennungen der Trainer), training/wiederholung (Karten),
 * training/fehlerdatenbank (Fehler), training/lernsammlung (Sammlung), training/variationen*
 * (Varianten), speicher/partien.ts.
 */
import { fehlerAus, type Fehlereintrag } from "../training/fehlerdatenbank";
import { sammlungAus, type Sammeleintrag } from "../training/lernsammlung";
import { TRAINER, type TrainerKennung } from "../training/trainer";
import { kartenAus, type Karten } from "../training/wiederholung";
import { LEERER_SPIELSTAND, type Spielstand } from "./partien";
import { LEERES_PROFIL, profilAus, type Spielerprofil } from "./profil";
import { spielstandAus } from "./partienLesen";
import { stufenUmgerechnet } from "./stufenskala";
import { gamifizierungAus, LEERE_GAMIFIZIERUNG, type Gamifizierungsdaten } from "./gamifizierung";
import { nachgetragenesProtokoll } from "./format7";
import { figurensatzAus } from "./format0";
import { planstandTextAus, rateverlaufAus, type Rateverlauf } from "./trainerverlauf";
import type { Variation } from "../training/variationen";
import { variationenAus } from "../training/variationenLesen";
import { abenteuerstandAus } from "./abenteuerstandLesen";
import type { Abenteuerstand, Ruheplatz, Sicherung } from "../abenteuer/schnittstelle/spielstand";
import { abenteuerplaetzeAus, abenteuersicherungenAus } from "./abenteuerplaetzeLesen";
import { abweichungsstandAus } from "./abweichungenLesen";
import { LEERER_ABWEICHUNGSSTAND, type Abweichungsstand } from "../training/eigeneabweichungen";

/** Aktuelle Version des Formats. Jede Änderung am Aufbau erhöht sie und ergänzt wandleUm. */
export const SCHEMA_VERSION = 12;
/** Bis zu dieser Version gab es acht Stufen (Umrechnung beim Laden). */
const LETZTE_ACHT_STUFEN = 5;
/** Bis zu dieser Version gab es kein Tagesprotokoll (Nachtrag beim Laden). */
const LETZTE_OHNE_PROTOKOLL = 6;

/**
 * Die Bretter zur Wahl (Auswahl des Autors vom 18.10.2026): acht Farben, das Holzbrett
 * und drei Materialbretter (ganze Brettbilder von Lichess). Werte und Herkunft in
 * pipeline/bretter/ (farben.json, LIZENZEN.md) und ui/brett/masse.ts.
 */
export const BRETTARTEN = [
  "buch",
  "gruen",
  "braun",
  "blau",
  "sand",
  "koralle",
  "lavendel",
  "nacht",
  "holz",
  "intarsie-ahorn",
  "holz-klassisch",
  "marmor-gruen",
  // Freischaltbares Extra (Gamifizierung P7, training/extras.ts): mit allen Orden der Buchteile.
  "nacht-gold",
  // Freischaltbares Extra aus dem Schach-Abenteuer (Fund im Park von Riverton).
  "pavillon",
] as const;
export type Brettfarben = (typeof BRETTARTEN)[number];
export type Strenge = "locker" | "streng";
/** „Erst selbst denken“ auch vor Werkzeugen und Engine an den Abbildungen. */
export type VorWerkzeugen = "aus" | "an";
/**
 * Die Bildsätze der Figuren (Auswahl des Autors vom 18.10.2026), je Gruppe drei:
 * Klassisch, Modern, Holz. Die Dateien liegen in public/figuren/<satz>/, Herkunft und Lizenz in
 * pipeline/figuren/saetze/LIZENZEN.md.
 */
export const BILDSAETZE = [
  "klassisch-cburnett",
  "klassisch-merida",
  "klassisch-chessnut",
  "modern-mpchess",
  "modern-celtic",
  "modern-spatial",
  "holz-kiefer-kirsche",
  "holz-eiche-mahagoni",
  "holz-esche-ebenholz",
  // Freischaltbares Extra (Gamifizierung P7, training/extras.ts): umgefärbter Cburnett, ab Stufe 5.
  "gold",
] as const;
export type Bildsatz = (typeof BILDSAETZE)[number];
/** „buch“: Figuren wie in den Diagrammen des Buches; sonst ein Bildsatz. */
export type Figurensatz = "buch" | Bildsatz;
export type Ton = "aus" | "an";

export interface Einstellungen {
  readonly brettfarben: Brettfarben;
  /** Seit 0.3.2 ohne Wirkung (gilt fest „locker“); bleibt für alte Sicherungen im Format. */
  readonly strenge: Strenge;
  /** Bildsatz der Figuren; ältere Stände ohne diesen Eintrag lesen sich als „buch“. */
  readonly figurensatz: Figurensatz;
  /** Ton an oder aus; ältere Stände ohne diesen Eintrag lesen sich als „aus“. */
  readonly ton: Ton;
  /**
   * Seit 0.3.2 ohne Wirkung (gilt fest „aus“, Wunsch des Autors, 26.10.2026); bleibt für alte
   * Sicherungen im Format. Ältere Stände ohne diesen Eintrag lesen sich als „aus“.
   */
  readonly vorWerkzeugen: VorWerkzeugen;
  /**
   * Entscheidung des Autors (25.10.2026): Bots wählen mit Maia, wenn das Zusatzpaket
   * geladen ist (app/maiapaket.ts). Ältere Stände ohne diesen Eintrag lesen sich als „an“; ohne
   * Paket wirkt der Schalter nicht.
   */
  readonly maia: Maiaschalter;
  /** Musik und Geräusche im Schach-Abenteuer (seit 13.11.2026). */
  readonly abenteuerton: Abenteuerton;
  /** Seite des Steuerkreuzes im Schach-Abenteuer (seit 14.11.2026, docs/spiel/30). */
  readonly abenteuersteuerkreuz: Steuerkreuzseite;
}

/**
 * Steuerkreuz rechts (Vorgabe, Einhand mit rechts) oder links; der Aktionsknopf liegt auf der
 * anderen Seite (Hochformat der Oberwelt, docs/spiel/30_Bedienung_und_Brettstile.md, Abschnitt 2).
 */
export type Steuerkreuzseite = "rechts" | "links";

/** Maia an oder aus (wirkt nur mit geladenem Paket). */
export type Maiaschalter = "an" | "aus";

/**
 * Musik und Geräusche im Schach-Abenteuer (abenteuer/ton/, Atmosphäre T1 und T2): Lautstärken in
 * Prozent (0 bis 100) und ein Stummschalter. Wirken nur, wenn der allgemeine Ton an ist.
 * `untertitel`: Geräusche als Text (abenteuer/ton/untertitel.ts, seit 16.11.2026), Vorgabe aus;
 * ältere Stände ohne den Eintrag lesen sich als aus.
 */
export interface Abenteuerton {
  readonly musik: number;
  readonly geraeusche: number;
  readonly stumm: boolean;
  readonly untertitel: boolean;
}

export const STANDARD_ABENTEUERTON: Abenteuerton = {
  musik: 60,
  geraeusche: 80,
  stumm: false,
  untertitel: false,
};
const PROZENT_HOECHSTENS = 100;

/** Eine Lautstärke aus Rohdaten: ganze Prozent 0 bis 100, sonst die Vorgabe. */
function prozentAus(roh: unknown, vorgabe: number): number {
  return typeof roh === "number" && Number.isFinite(roh)
    ? Math.round(Math.min(Math.max(roh, 0), PROZENT_HOECHSTENS))
    : vorgabe;
}

/** Ton des Abenteuers aus Rohdaten; ältere Stände ohne den Eintrag bekommen die Vorgabe. */
export function abenteuertonAus(roh: unknown): Abenteuerton {
  if (typeof roh !== "object" || roh === null) return STANDARD_ABENTEUERTON;
  const r = roh as Record<string, unknown>;
  return {
    musik: prozentAus(r.musik, STANDARD_ABENTEUERTON.musik),
    geraeusche: prozentAus(r.geraeusche, STANDARD_ABENTEUERTON.geraeusche),
    stumm: r.stumm === true,
    untertitel: r.untertitel === true,
  };
}

/** Die Einstellungen beim ersten Start: Brett und Figuren wie im Buch, ohne Ton, Maia an. */
export const STANDARD_EINSTELLUNGEN: Einstellungen = {
  brettfarben: "buch",
  strenge: "locker",
  figurensatz: "buch",
  ton: "aus",
  vorWerkzeugen: "aus",
  maia: "an",
  abenteuerton: STANDARD_ABENTEUERTON,
  abenteuersteuerkreuz: "rechts",
};

/** Je Kapitelnummer die Positionen der abgehakten Lernziele (0 = erster Punkt der Buchliste). */
export type Lernstand = Readonly<Record<number, readonly number[]>>;

/** Stand einer Übung des Buches (Kennung wie im LaTeX, etwa „ueb:droh-ignorieren“). */
export interface Uebungsstand {
  readonly kapitel: number;
  readonly versuche: number;
  readonly geloest: boolean;
  /** Datum des letzten Versuchs, ISO 8601. */
  readonly zuletzt: string;
}

/** Stand eines Trainers: Durchgänge, gestellte und richtig gelöste Aufgaben. */
export interface Trainerstand {
  readonly durchgaenge: number;
  readonly aufgaben: number;
  readonly richtig: number;
  readonly zuletzt: string;
}

export interface Fortschritt {
  /** Abbildungsnummer („1.26“) → Datum des ersten Ansehens. */
  readonly gesehen: Readonly<Record<string, string>>;
  readonly uebungen: Readonly<Record<string, Uebungsstand>>;
  readonly trainer: Readonly<Partial<Record<TrainerKennung, Trainerstand>>>;
  /**
   * Beantwortete Warum-Fragen je Abbildung („1.26“ → Stellen der Fragen, etwa [0]).
   * Zusätzliches Feld ohne neue Formatversion; ältere Daten ohne Feld bekommen ein leeres.
   */
  readonly warum: Readonly<Record<string, readonly number[]>>;
  /**
   * Richtig eingeschätzte Abbildungen („1.26“ → Datum, NA1). Dort zeigt „Erst
   * selbst denken“ die Werkzeuge gleich. Zusätzliches Feld wie „warum“; ältere Daten bekommen
   * ein leeres.
   */
  readonly eingeschaetzt: Readonly<Record<string, string>>;
}

/** Die Nutzerdaten; die Felder der Gamifizierung (ab Format 7) stehen in Gamifizierungsdaten. */
export interface Nutzerdaten extends Gamifizierungsdaten {
  readonly schemaVersion: typeof SCHEMA_VERSION;
  readonly angelegt: string;
  readonly einstellungen: Einstellungen;
  readonly lernstand: Lernstand;
  readonly fortschritt: Fortschritt;
  /** Datum der letzten Datensicherung (Export), für den sanften Hinweis alle vier Wochen. */
  readonly letzteSicherung: string | null;
  /** Partien gegen die Engine (ab Format 2). */
  readonly spiel: Spielstand;
  /** Wiederholungskarten aller Trainer und der Übungen (ab Format 3, Konzept 9.1). */
  readonly karten: Karten;
  /** Fehlerdatenbank des Lesers (ab Format 4, Kapitel 12). */
  readonly fehler: readonly Fehlereintrag[];
  /** Lernsammlung: eigene Stellungen mit Notiz und Plan (ab Format 5, Kapitel 12). */
  readonly sammlung: readonly Sammeleintrag[];
  /** Trefferzahlen bei „Zug erraten“ je Partie (speicher/trainerverlauf.ts); zusätzliches Feld. */
  readonly zugErraten: Rateverlauf;
  /** Stand des 30-Minuten-Plans als JSON, damit er in der Sicherung steckt; zusätzliches Feld. */
  readonly planstand: string | null;
  /** Name und Porträt des Lesers (speicher/profil.ts); zusätzliches Feld. */
  readonly profil: Spielerprofil;
  /** Eigene Varianten (ab Format 8, training/variationen.ts). */
  readonly variationen: readonly Variation[];
  /** Spielstand des Schach-Abenteuers (ab Format 11); null, solange keines begonnen wurde. */
  readonly abenteuer: Abenteuerstand | null;
  /** Die übrigen Spielstände des Abenteuers (Hauptmenü, 27.11.2026); zusätzliches Feld. */
  readonly abenteuerplaetze: readonly Ruheplatz[];
  /** Sicherungen des Lesers je Platz (anbindung/sicherungen.ts, 28.11.2026); zusätzliches Feld. */
  readonly abenteuersicherungen: readonly Sicherung[];
  /** Eigene Eröffnungsabweichungen aus Partien (ab Format 12, training/eigeneabweichungen.ts). */
  readonly eigeneAbweichungen: Abweichungsstand;
}

/** Ergebnis einer Prüfung: umgewandelte Daten oder ein Grund für den Leser. */
export type Pruefergebnis =
  | { readonly ok: true; readonly daten: Nutzerdaten; readonly vonVersion: number }
  | { readonly ok: false; readonly grund: "kaputt" | "neuer"; readonly version?: number };

/**
 * Leere Nutzerdaten für den ersten Start.
 *
 * Eingabe: Zeitpunkt (für Tests fest). Ausgabe: aktuelles Format ohne Fortschritt und Partien,
 * Standardeinstellungen.
 */
export function leereDaten(jetzt: Date): Nutzerdaten {
  return {
    schemaVersion: SCHEMA_VERSION,
    angelegt: jetzt.toISOString(),
    einstellungen: STANDARD_EINSTELLUNGEN,
    lernstand: {},
    fortschritt: { gesehen: {}, uebungen: {}, trainer: {}, warum: {}, eingeschaetzt: {} },
    letzteSicherung: null,
    spiel: LEERER_SPIELSTAND,
    karten: {},
    fehler: [],
    sammlung: [],
    zugErraten: {},
    planstand: null,
    profil: LEERES_PROFIL,
    variationen: [],
    abenteuer: null,
    abenteuerplaetze: [],
    abenteuersicherungen: [],
    eigeneAbweichungen: LEERER_ABWEICHUNGSSTAND,
    ...LEERE_GAMIFIZIERUNG,
  };
}

type Roh = Record<string, unknown>;

function istObjekt(wert: unknown): wert is Roh {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function alsText(wert: unknown, ersatz: string): string {
  return typeof wert === "string" ? wert : ersatz;
}

function alsZahl(wert: unknown): number {
  return typeof wert === "number" && Number.isFinite(wert) && wert >= 0 ? Math.floor(wert) : 0;
}

/**
 * Liest die gespeicherten Einstellungen (Brettfarben, Figuren, Ton, Strenge und weitere); was fehlt
 * oder nicht passt, bekommt die Vorgabe (Format 0 und 1 gleich; Figurensatz und Ton seit 0.2.33).
 */
export function einstellungenAus(roh: unknown): Einstellungen {
  if (!istObjekt(roh)) return STANDARD_EINSTELLUNGEN;
  const farbe = roh.brettfarben;
  return {
    brettfarben: BRETTARTEN.find((art) => art === farbe) ?? STANDARD_EINSTELLUNGEN.brettfarben,
    strenge: roh.strenge === "streng" ? "streng" : "locker",
    figurensatz: figurensatzAus(roh.figurensatz),
    ton: roh.ton === "an" ? "an" : "aus",
    // Der Schalter „Genauigkeit wie“ (0.2.83 bis 0.2.120, Feld genauigkeitsmodus) ist weg; ein
    // gespeicherter Wert wird übergangen.
    vorWerkzeugen: roh.vorWerkzeugen === "an" ? "an" : "aus",
    maia: roh.maia === "aus" ? "aus" : "an",
    abenteuerton: abenteuertonAus(roh.abenteuerton),
    abenteuersteuerkreuz: roh.abenteuersteuerkreuz === "links" ? "links" : "rechts",
  };
}

/** Lernstand aus Rohdaten: nur ganze Zahlen, sortiert, ohne Doppelte. */
export function lernstandAus(roh: unknown): Lernstand {
  if (!istObjekt(roh)) return {};
  const ergebnis: Record<number, number[]> = {};
  for (const [kapitel, punkte] of Object.entries(roh)) {
    if (!Number.isInteger(Number(kapitel)) || !Array.isArray(punkte)) continue;
    const ganze = punkte.filter((p): p is number => Number.isInteger(p) && p >= 0);
    ergebnis[Number(kapitel)] = [...new Set(ganze)].sort((a, b) => a - b);
  }
  return ergebnis;
}

function eintraege<T>(roh: unknown, lies: (wert: unknown) => T | null): Record<string, T> {
  if (!istObjekt(roh)) return {};
  const ergebnis: Record<string, T> = {};
  for (const [schluessel, wert] of Object.entries(roh)) {
    const gelesen = lies(wert);
    if (gelesen !== null) ergebnis[schluessel] = gelesen;
  }
  return ergebnis;
}

function uebungsstandAus(roh: unknown): Uebungsstand | null {
  if (!istObjekt(roh)) return null;
  return {
    kapitel: alsZahl(roh.kapitel),
    versuche: alsZahl(roh.versuche),
    geloest: roh.geloest === true,
    zuletzt: alsText(roh.zuletzt, ""),
  };
}

function trainerstandAus(roh: unknown): Trainerstand | null {
  if (!istObjekt(roh)) return null;
  return {
    durchgaenge: alsZahl(roh.durchgaenge),
    aufgaben: alsZahl(roh.aufgaben),
    richtig: alsZahl(roh.richtig),
    zuletzt: alsText(roh.zuletzt, ""),
  };
}

const KENNUNGEN = new Set<string>(TRAINER.map((trainer) => trainer.kennung));

function fortschrittAus(roh: unknown): Fortschritt {
  const teil = istObjekt(roh) ? roh : {};
  const trainer = eintraege(teil.trainer, trainerstandAus);
  return {
    gesehen: eintraege(teil.gesehen, (wert) => (typeof wert === "string" ? wert : null)),
    uebungen: eintraege(teil.uebungen, uebungsstandAus),
    // Unbekannte Trainer (aus einer späteren Version) fallen weg statt die Typen zu verletzen.
    trainer: Object.fromEntries(Object.entries(trainer).filter(([k]) => KENNUNGEN.has(k))),
    warum: eintraege(teil.warum, stellenAus),
    eingeschaetzt: eintraege(teil.eingeschaetzt, (wert) =>
      typeof wert === "string" ? wert : null,
    ),
  };
}

/** Stellen beantworteter Fragen: ganze Zahlen ab 0, jede einmal; sonst nichts. */
function stellenAus(roh: unknown): readonly number[] | null {
  if (!Array.isArray(roh)) return null;
  const stellen = roh.filter((s): s is number => Number.isInteger(s) && s >= 0);
  return stellen.length > 0 ? [...new Set(stellen)].sort((a, b) => a - b) : null;
}

/** Aktuelles Format aus Rohdaten, Feld für Feld geprüft; Fehlendes wird leer ergänzt. */
function aktuellesFormatAus(roh: Roh, jetzt: Date): Nutzerdaten {
  return {
    schemaVersion: SCHEMA_VERSION,
    angelegt: alsText(roh.angelegt, jetzt.toISOString()),
    einstellungen: einstellungenAus(roh.einstellungen),
    lernstand: lernstandAus(roh.lernstand),
    fortschritt: fortschrittAus(roh.fortschritt),
    letzteSicherung: typeof roh.letzteSicherung === "string" ? roh.letzteSicherung : null,
    spiel: spielstandAus(roh.spiel),
    karten: kartenAus(roh.karten),
    fehler: fehlerAus(roh.fehler),
    sammlung: sammlungAus(roh.sammlung),
    zugErraten: rateverlaufAus(roh.zugErraten),
    planstand: planstandTextAus(roh.planstand),
    profil: profilAus(roh.profil),
    variationen: variationenAus(roh.variationen),
    abenteuer: abenteuerstandAus(roh.abenteuer),
    abenteuerplaetze: abenteuerplaetzeAus(roh.abenteuerplaetze),
    abenteuersicherungen: abenteuersicherungenAus(roh.abenteuersicherungen),
    eigeneAbweichungen: abweichungsstandAus(roh.eigeneAbweichungen),
    ...gamifizierungAus(roh),
  };
}

/**
 * Prüft Rohdaten und wandelt sie in das aktuelle Format um.
 *
 * Warum: Gespeicherte Daten und eingespielte Sicherungen können aus älteren Versionen stammen
 * oder beschädigt sein; der Leser darf dabei nichts verlieren (Konzept 9.4).
 * Eingaben: Rohdaten (aus IndexedDB oder einer Sicherungsdatei), Zeitpunkt für Fehlendes.
 * Ausgabe: umgewandelte Daten mit der Ausgangsversion, oder der Grund der Ablehnung.
 * Beispiel: {einstellungen:{brettfarben:"holz"}} ohne schemaVersion (Format 0) → Format 2 mit
 * Holzbrett; Format 1 → ohne Partien; Format 2 → ohne Karten; Format 3 → ohne Fehler;
 * Format 4 → ohne Lernsammlung; bis Format 5 Stufe 1 bis 8 → neue Stufe nach Elo (2 → 4).
 * Sonderfälle: Eine höhere Version als SCHEMA_VERSION stammt aus einer neueren App und wird
 * abgelehnt („neuer“), damit nichts verloren geht; Nicht-Objekte sind „kaputt“.
 */
export function wandleUm(roh: unknown, jetzt: Date): Pruefergebnis {
  if (!istObjekt(roh)) return { ok: false, grund: "kaputt" };
  const version = roh.schemaVersion ?? 0;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 0) {
    return { ok: false, grund: "kaputt" };
  }
  if (version > SCHEMA_VERSION) return { ok: false, grund: "neuer", version };
  // Jedes ältere Format ist eine Teilmenge des neueren: Format 0 (Merker) ohne Fortschritt und
  // Version, Format 1 ohne „spiel“, Format 2 ohne „karten“, Format 3 ohne „fehler“, Format 4 ohne
  // „sammlung“, Format 7 ohne „variationen“, Format 11 ohne „eigeneAbweichungen“. Fehlende Teile ergänzt das Lesen leer. Bis Format 5
  // gab es acht Stufen.
  const umgerechnet =
    version <= LETZTE_ACHT_STUFEN ? { ...roh, spiel: stufenUmgerechnet(roh.spiel) } : roh;
  const daten = aktuellesFormatAus(umgerechnet, jetzt);
  // Format 7: Tagesprotokoll aus den Datumsangaben nachtragen, die es schon gibt.
  if (version > LETZTE_OHNE_PROTOKOLL) return { ok: true, daten, vonVersion: version };
  return {
    ok: true,
    daten: { ...daten, aktivitaet: nachgetragenesProtokoll(daten) },
    vonVersion: version,
  };
}
