/**
 * Tischgespräch (docs/spiel/29_Tischgespraech.md, Abschnitte 3 und 4): Wann sagt der Gegner oder
 * Ambrose etwas zu einem Ereignis der Partie, und in welchem Ton?
 *
 * Rolle im Gesamtbild: reine Regeln ohne React. regeln/tischereignisse.ts erkennt die Ereignisse,
 * diese Datei wählt mit festem Zufall je Partie, wer spricht (Wahrscheinlichkeit, Pause,
 * Höchstzahl), anbindung/tischtexte.ts sucht die Zeile, anbindung/Tischgespraech.tsx zeigt sie.
 * Grundsatz wie bei den Partiemomenten: Alles folgt aus dem Verlauf und der Kennung der Partie;
 * nach dem Neuladen ist der Plan derselbe, ohne Speicher.
 * Leitsatz 5 (docs/spiel/19): kein Spott bei Niederlage oder nicht geschafftem Rätsel; dafür
 * sorgen die Texte, die Regeln legen nur fest, wer wann spricht.
 * Ambroses Kommentare (Abschnitt 9) stehen im selben Plan: Zu einem Ereignis spricht nur einer, er
 * oder der Gegner (regeln/ambroseambrett.ts sagt, worüber er sprechen könnte).
 * Abhängigkeiten: regeln/tischereignisse.ts, regeln/ambroseambrett.ts, regeln/partiemomente.ts (Typ
 * des Verlaufs).
 */
import {
  ambrosechance,
  AMBROSEREGELN,
  brettausloeser,
  type Ambroseausloeser,
  type Ambroselage,
} from "./ambroseambrett";
import type { Gegnerrolle } from "../schnittstelle/gegnerprofil";
import type { Partieverlauf } from "./partiemomente";
import { tischereignis, type Partieereignis, type Tischereignis } from "./tischereignisse";

/** Temperamente der Gegner (Abschnitt 4), wie im Schema der Gegner. */
export const TEMPERAMENTE = [
  "frech",
  "herzlich",
  "trocken",
  "ehrgeizig",
  "kuehl",
  "verschmitzt",
  // Bullies des Abenteuers (10.12.2026): prahlen, spotten über das Spiel, nie über die Person.
  "grossspurig",
] as const;

export type Temperament = (typeof TEMPERAMENTE)[number];

/** Vorgabe je Rolle, wenn gegner.json kein Temperament nennt. */
const TEMPERAMENT_DER_ROLLE: Readonly<Record<Gegnerrolle, Temperament>> = {
  strasse: "frech",
  clubmitglied: "herzlich",
  clubchef: "trocken",
  turnier: "ehrgeizig",
  story: "trocken",
  herausforderer: "herzlich",
};

/** Wer Aufgaben stellt und kein Profil hat, spricht wie ein Rätselsteller. */
export const TEMPERAMENT_DER_RAETSEL: Temperament = "verschmitzt";

/**
 * Das Temperament eines Gegners: die Angabe in gegner.json, sonst die Vorgabe der Rolle.
 * Beispiel: Skater Jo (strasse, ohne Angabe) → „frech“; Big Joe (clubchef, „herzlich“) → „herzlich“.
 */
export function temperamentVon(profil: {
  readonly rolle: Gegnerrolle;
  readonly temperament?: Temperament;
}): Temperament {
  return profil.temperament ?? TEMPERAMENT_DER_ROLLE[profil.rolle];
}

/** Regeln der Häufigkeit (Abschnitt 3). */
export const TISCHREGELN = {
  /** Wahrscheinlichkeit, dass zu einem Ereignis jemand spricht. */
  chance: 0.35,
  /** So viele Halbzüge schweigt der Tisch nach einer Zeile mindestens. */
  pauseHalbzuege: 4,
  /** Höchstens so viele Zeilen je Partie (ohne die Zeilen, die immer kommen). */
  hoechstens: 6,
} as const;

/** Diese Ereignisse sprechen immer: der Rückstand und das Ende der Partie. */
const IMMER: ReadonlySet<Tischereignis> = new Set(["hinten", "sieg", "remis", "niederlage"]);

const FNV_START = 2166136261;
const FNV_FAKTOR = 16777619;
const ZWEI_HOCH_32 = 4294967296;
/** Nachmischen nach MurmurHash3 (Schiebeweiten und Faktor). */
const MISCH_SCHIEB_1 = 16;
const MISCH_SCHIEB_2 = 13;
const MISCH_FAKTOR = 0x85ebca6b;

/**
 * Fester Zufall aus Text: dieselbe Kennung und derselbe Teil geben immer dieselbe Zahl in [0, 1).
 * Warum: Der Zufall ist je Partie fest (Kennung der Partie als Startwert), damit Neuladen nichts
 * ändert. Beispiel: festerZufall("p1", "7:schach") ist bei jedem Aufruf gleich.
 */
export function festerZufall(kennung: string, teil: string): number {
  let h = FNV_START;
  for (const zeichen of `${kennung}|${teil}`) {
    h = (h ^ (zeichen.codePointAt(0) ?? 0)) >>> 0;
    h = Math.imul(h, FNV_FAKTOR) >>> 0;
  }
  // Nachmischen, damit ähnliche Texte weit auseinanderliegen.
  h = (h ^ (h >>> MISCH_SCHIEB_1)) >>> 0;
  h = Math.imul(h, MISCH_FAKTOR) >>> 0;
  h = (h ^ (h >>> MISCH_SCHIEB_2)) >>> 0;
  return h / ZWEI_HOCH_32;
}

/** Eine gesprochene Zeile im Plan der Partie. */
export type Tischzeile = { readonly halbzug: number } & (
  | { readonly sprecher: "gegner"; readonly ereignis: Partieereignis | "zeitnot" }
  | { readonly sprecher: "ambrose"; readonly ereignis: Ambroseausloeser }
);

/** Was der Plan außer dem Verlauf braucht. */
export interface Tischangaben {
  /** Lage für Ambroses Kommentare; fehlt oder null: Er schweigt. */
  readonly ambrose?: Ambroselage | null;
  /** Nach diesem Halbzug fiel die Uhr des Helden in die Zeitnot; fehlt oder null: nie. */
  readonly zeitnotNach?: number | null;
}

/** Der Plan im Aufbau: was gesprochen wurde und wann zuletzt. */
class Plan {
  readonly zeilen: Tischzeile[] = [];
  private zuletzt = -Infinity;
  private gezaehlt = 0;

  constructor(
    private readonly kennung: string,
    private readonly lage: Ambroselage | null,
  ) {}

  /** Ist die Pause nach der letzten Zeile vorbei? */
  private ruhig(h: number): boolean {
    return h - this.zuletzt > TISCHREGELN.pauseHalbzuege;
  }

  private sprich(zeile: Tischzeile, zaehlt = true): void {
    this.zeilen.push(zeile);
    this.zuletzt = zeile.halbzug;
    if (zaehlt) this.gezaehlt++;
  }

  /** Ambrose versucht es; true, wenn er spricht (dann schweigt der Gegner). */
  ambrose(ereignis: Ambroseausloeser | null, h: number): boolean {
    if (!ereignis || !this.lage || !this.ruhig(h)) return false;
    if (this.gezaehlt >= TISCHREGELN.hoechstens) return false;
    if (h < AMBROSEREGELN.abHalbzug && ereignis !== "eroeffnung") return false;
    const seine = this.zeilen.filter((z) => z.sprecher === "ambrose");
    if (seine.length >= AMBROSEREGELN.hoechstens) return false;
    const letzte = seine.at(-1)?.halbzug ?? -Infinity;
    if (h - letzte < AMBROSEREGELN.abstandHalbzuege) return false;
    const chance = ambrosechance(ereignis, this.lage.phasen[h] ?? null);
    if (festerZufall(this.kennung, `ambrose:${h}:${ereignis}`) >= chance) return false;
    this.sprich({ halbzug: h, sprecher: "ambrose", ereignis });
    return true;
  }

  /** Der Gegner spricht zu einem Ereignis des Halbzugs, wenn Pause, Höchstzahl und Zufall passen. */
  gegner(ereignis: Partieereignis | null, h: number): void {
    if (!ereignis || !this.ruhig(h)) return;
    const immer = IMMER.has(ereignis);
    const darf =
      this.gezaehlt < TISCHREGELN.hoechstens &&
      festerZufall(this.kennung, `${h}:${ereignis}`) < TISCHREGELN.chance;
    if (immer || darf) this.sprich({ halbzug: h, sprecher: "gegner", ereignis }, !immer);
  }

  /** Zeitnot des Helden: Ambrose oder, wie bisher ohne Pause, der Gegner. */
  zeitnot(h: number): void {
    if (this.ambrose("zeitnot", h) || !zufallSprichtBei(this.kennung, "zeitnot")) return;
    this.sprich({ halbzug: h, sprecher: "gegner", ereignis: "zeitnot" }, false);
  }
}

/**
 * Alle Zeilen, die im bisherigen Verlauf gesprochen haben, in der Reihenfolge der Halbzüge.
 *
 * Eingaben: Verlauf, Kennung der Partie (Startwert des Zufalls), Ambroses Lage und Zeitnot.
 * Ausgabe: je Ereignis höchstens eine Zeile, von Ambrose oder vom Gegner.
 * Beispiel: Der Gegner schlägt im 9. Halbzug einen Läufer, der Zufall sagt ja → Zeile des Gegners
 * bei Halbzug 9; bis Halbzug 13 schweigt der Tisch danach.
 * Sonderfälle: `hinten` spricht immer, auch über der Höchstzahl, nur nicht in der Pause: Der Schlag
 * zwei Halbzüge davor hat dann schon jemand kommentiert.
 */
export function tischplan(
  verlauf: Partieverlauf,
  kennung: string,
  angaben: Tischangaben = {},
): readonly Tischzeile[] {
  const lage = angaben.ambrose ?? null;
  const plan = new Plan(kennung, lage);
  for (let h = 1; h <= verlauf.vomHelden.length; h++) {
    const ausloeser = lage && brettausloeser(verlauf, h, lage);
    if (!plan.ambrose(ausloeser, h)) plan.gegner(tischereignis(verlauf, h), h);
    if (angaben.zeitnotNach === h) plan.zeitnot(h);
  }
  return plan.zeilen;
}

/**
 * Würfelt mit festem Zufall, ob zu einem Ereignis ohne Halbzug (Zeitnot, Rätsel) jemand spricht.
 * Beispiel: zufallSprichtBei("runde-1", "3:richtig") → true in etwa 35 von 100 Fällen.
 */
export function zufallSprichtBei(kennung: string, teil: string): boolean {
  return festerZufall(kennung, teil) < TISCHREGELN.chance;
}

/** Ab so vielen falschen Antworten in Folge spricht Ambrose (Abschnitt 3). */
export const FALSCH_BIS_AMBROSE = 2;

/** Lage der Rätselrunde, wenn ein Ereignis eintritt. */
export interface Raetsellage {
  /** Kennung der Runde (Startwert des Zufalls). */
  readonly kennung: string;
  /** Index der Aufgabe in der Runde. */
  readonly aufgabe: number;
  /** Falsche Antworten in Folge, diese eingeschlossen. */
  readonly falschInFolge: number;
  /** Bei welcher Aufgabe zuletzt jemand sprach (null: noch nie). */
  readonly gesprochenBei: number | null;
  /** Ist Ambrose da und nicht selbst der, der die Aufgaben stellt? */
  readonly ambroseDa: boolean;
}

/**
 * Wer spricht zu einem Ereignis der Rätsel: wer die Aufgaben stellt (oben), Ambrose (unten) oder
 * niemand. Höchstens eine Zeile je Aufgabe.
 * Beispiel: zweite falsche Antwort in Folge, Ambrose da → „ambrose“; „hinweis“ ohne Ambrose →
 * null; „serie“ → immer „steller“; „richtig“ → in etwa 35 von 100 Fällen „steller“.
 */
export function raetselsprecher(
  ereignis: "richtig" | "falsch" | "hinweis" | "serie" | "letzte",
  lage: Raetsellage,
): "steller" | "ambrose" | null {
  if (lage.gesprochenBei === lage.aufgabe) return null;
  if (ereignis === "hinweis") return lage.ambroseDa ? "ambrose" : null;
  if (ereignis === "falsch" && lage.falschInFolge >= FALSCH_BIS_AMBROSE && lage.ambroseDa) {
    return "ambrose";
  }
  if (ereignis === "serie") return "steller";
  return zufallSprichtBei(lage.kennung, `${lage.aufgabe}:${ereignis}`) ? "steller" : null;
}

/**
 * Die Nummer der Zeile (1 bis anzahl) beim `nutzung`-ten Gebrauch derselben Gruppe, ohne
 * Wiederholung, bis alle einmal dran waren; die Reihenfolge ist je Partie fest gemischt.
 * Beispiel: anzahl 4, nutzung 0 bis 3 → vier verschiedene Nummern; nutzung 4 beginnt von vorn.
 * Sonderfall: anzahl 0 → 0 (keine Zeile).
 */
export function zeilennummer(anzahl: number, nutzung: number, kennung: string, gruppe: string) {
  if (anzahl <= 0) return 0;
  const reihe = Array.from({ length: anzahl }, (_, i) => i + 1);
  // Mischen nach Fisher und Yates mit festem Zufall je Gruppe.
  for (let i = anzahl - 1; i > 0; i--) {
    const j = Math.floor(festerZufall(kennung, `${gruppe}:${i}`) * (i + 1));
    [reihe[i], reihe[j]] = [reihe[j] ?? i + 1, reihe[i] ?? j + 1];
  }
  return reihe[nutzung % anzahl] ?? 1;
}
