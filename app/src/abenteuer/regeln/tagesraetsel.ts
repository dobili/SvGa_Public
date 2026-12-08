/**
 * Tagesrätsel (Erweiterung, 6.12.2026): Jeden Kalendertag des Geräts stellt Mr. Abernathy, der
 * Rätselmann von der Parkbank in Maple Falls, eine Stellung zum Lösen. Sie kommt aus demselben
 * Vorrat geprüfter Aufgaben wie die Runden der Clubs (Lichess-Zusatzaufgaben und Taktiktrainer der
 * App, anbindung/rundenaufgaben.ts), das Thema wechselt täglich, die Wahl ist fest aus dem Datum.
 * Ein Versuch je Tag; gelöst bringt Münzen, jeder siebte Tag einer Serie einen Zuschlag.
 *
 * Rolle im Gesamtbild: reine Regeln. Das Tagebuch zeigt die Zeile mit „Lösen“ (Tagesraetselzeile in
 * oberwelt/Tagesraetsel.tsx), oberwelt/auftraege.ts baut mit `auftragDesTagesraetsels` den
 * Auftrag, die Runde spielt die vorhandene Rätselansicht (anbindung/AufgabenAnsicht.tsx), der
 * Rückweg (regeln/rueckweg.ts) schreibt mit `standNachTagesraetsel` Serie und Münzen, die
 * Ergebniskarte zeigt Serie und einen Satz von Ambrose (oder Abernathy, wenn Ambrose fort ist).
 * Feste Wahl: Die Kennung des Auftrags ist „tagesraetsel#<Tag>“ ohne Zeitstempel; die Zufallsquelle
 * der Runde hängt nur an ihr (zufallDerRunde). Dasselbe Datum, dieselbe Stärke: dieselbe Stellung.
 * Nicht ausbeutbar: gewertet wird nur ein Tag nach dem zuletzt gespielten; ein Rückschritt der Uhr
 * bringt nichts, und ein zweiter Versuch am selben Tag auch nicht.
 * Speicher: nur Dialogvariablen (`tagesraetselAm`, `tagesraetselSerie`), kein neues Feld.
 * Abhängigkeiten: regeln/tageskalender.ts, regeln/abwesenheit.ts, regeln/selbsteinschaetzung.ts
 * (Proberunden), schnittstelle (nur Typen).
 */
import type { Aufgabenauftrag, Tagesraetselergebnis } from "../schnittstelle/aufgaben";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { ambroseNichtDa } from "./abwesenheit";
import { PROBERUNDEN } from "./selbsteinschaetzung";
import { tagnummer } from "./tageskalender";

/** Kennung der Runde (kein Eintrag in runden.json; der Auftrag entsteht hier). */
export const TAGESRAETSEL = "tagesraetsel";
/** Wer die Rätsel stellt (Textschlüssel des Namens): Mr. Abernathy von der Parkbank. */
export const TAGESRAETSEL_STELLER = "figur.abernathy.name";
/** Sprecher des Satzes nach dem Rätsel, wenn Ambrose fort ist. */
const ABERNATHY = "abernathy";
const AMBROSE = "ambrose";

/** Dialogvariablen des Tagesrätsels. */
export const TAGESRAETSELVARIABLEN = {
  /** Der zuletzt gewertete Kalendertag („2026-12-06“), "" vor dem ersten. */
  am: "tagesraetselAm",
  /** Tage in Folge mit gespieltem Tagesrätsel bis `am`. */
  serie: "tagesraetselSerie",
} as const;

/**
 * Themen der Tage, der Reihe nach (wie die Runden der Clubs, runden.json): Matt in eins, Gabel,
 * Hängende Figur, Fesselung, Mattbilder, Spieß, Matt in zwei. Regel: Kapitel 0, 1 und 7.
 */
export const THEMEN_DES_TAGES: readonly string[] = [
  "matt1",
  "doppelangriff",
  "haengend",
  "fesselung",
  "mattbilder",
  "spiess",
  "matt2",
];

/** Münzen für ein gelöstes Tagesrätsel (eine bestandene Clubrunde bringt 10, muenzen.ts). */
export const TAGESRAETSEL_MUENZEN = 10;
/** Zuschlag an jedem siebten Tag einer Serie, wenn das Rätsel gelöst ist. */
export const SERIENZUSCHLAG = 20;
/** Alle so viele Tage einer Serie gibt es den Zuschlag. */
export const SERIENWOCHE = 7;
/** Sätze je Sprecher und Ausgang (tagesraetsel.satz.<sprecher>.<ausgang>.<n> in de.json). */
const SAETZE_JE_AUSGANG = 3;

type Variablen = Abenteuerstand["dialogvariablen"];

/** Millisekunden je Tag und Stellen von Monat und Tag (wie tageskalender.ts). */
const MS_JE_TAG = 86_400_000;
const ZWEISTELLIG = 2;

/** Der Kalendertag „JJJJ-MM-TT“ zu einer Tagnummer (Umkehrung von tagnummer). */
function tagAusNummer(nummer: number): string {
  const d = new Date(nummer * MS_JE_TAG);
  const zwei = (n: number) => String(n).padStart(ZWEISTELLIG, "0");
  return `${d.getUTCFullYear()}-${zwei(d.getUTCMonth() + 1)}-${zwei(d.getUTCDate())}`;
}

/** Der Tag davor. Beispiel: „2027-03-01“ → „2027-02-28“; „2028-03-01“ → „2028-02-29“. */
export function vortag(tag: string): string {
  return tagAusNummer(tagnummer(tag) - 1);
}

/**
 * Ist das Tagesrätsel schon frei? Nach dem Einstieg: sobald {held} die erste Runde eines Clubs
 * bestanden hat (in Maple Falls Sams Block), dann kennt der Leser Rätselansicht und Ambrose.
 * Ambroses Probe auf dem Dachboden (PROBERUNDEN, regeln/selbsteinschaetzung.ts) zählt nicht.
 * Beispiel: neuer Spielstand → false; Sams Block bestanden → true.
 */
export function tagesraetselFrei(stand: Pick<Abenteuerstand, "runden">): boolean {
  return stand.runden.some(
    (r) => r.bestanden && r.kennung !== TAGESRAETSEL && !PROBERUNDEN.includes(r.kennung),
  );
}

/** Der zuletzt gewertete Tag, "" ohne. */
function letzterTag(variablen: Variablen): string {
  const am = variablen[TAGESRAETSELVARIABLEN.am];
  return typeof am === "string" ? am : "";
}

/**
 * Steht heute ein Rätsel aus? Ja, wenn der Tag nach dem zuletzt gewerteten liegt (Zeichenvergleich
 * „JJJJ-MM-TT“ ist zugleich der Kalendervergleich). Beispiel: zuletzt „2026-12-05“, heute
 * „2026-12-06“ → true; heute „2026-12-04“ (Uhr zurück) → false.
 */
export function tagesraetselOffen(variablen: Variablen, tag: string): boolean {
  return tag > letzterTag(variablen);
}

/**
 * Die Serie, wie sie heute zählt: Gespielt heute oder gestern → die gespeicherte Zahl, sonst 0
 * (abgerissen). Beispiel: zuletzt gestern, Serie 4 → 4; zuletzt vorgestern → 0.
 */
export function serieHeute(variablen: Variablen, tag: string): number {
  const am = letzterTag(variablen);
  if (am !== tag && am !== vortag(tag)) return 0;
  const serie = Number(variablen[TAGESRAETSELVARIABLEN.serie] ?? 0);
  return Number.isFinite(serie) ? serie : 0;
}

/** Das Thema des Tages. Beispiel: „1970-01-01“ → „matt1“, der Tag danach → „doppelangriff“. */
export function themaDesTages(tag: string): string {
  const anzahl = THEMEN_DES_TAGES.length;
  return THEMEN_DES_TAGES[((tagnummer(tag) % anzahl) + anzahl) % anzahl] ?? "matt1";
}

/**
 * Der Auftrag des Tages: eine Aufgabe zum Thema des Tages in der Schwierigkeit des Lesers, ohne
 * Zeitstempel in der Kennung (feste Wahl aus dem Datum). Beispiel: 6.12.2026, Schwierigkeit 2 →
 * kennung „tagesraetsel#2026-12-06“, themen [Thema des Tages], anzahl 1.
 */
export function auftragDesTagesraetsels(tag: string, schwierigkeit: number): Aufgabenauftrag {
  return {
    kennung: `${TAGESRAETSEL}#${tag}`,
    runde: TAGESRAETSEL,
    steller: TAGESRAETSEL_STELLER,
    kapitel: 0,
    buchuebungen: [],
    themen: [themaDesTages(tag)],
    anzahl: 1,
    schwierigkeit,
    versuch: 1,
    zaehltFuerApp: true,
  };
}

/** Der Tag einer Auftragskennung („tagesraetsel#2026-12-06“ → „2026-12-06“), sonst null. */
export function tagDesAuftrags(kennung: string): string | null {
  const [runde, tag] = kennung.split("#");
  return runde === TAGESRAETSEL && tag ? tag : null;
}

/**
 * Münzen eines gewerteten Tages: gelöst 10, am siebten, vierzehnten … Tag der Serie 20 dazu;
 * nicht gelöst nichts. Beispiel: gelöst, Serie 7 → 30; gelöst, Serie 3 → 10.
 */
export function tagesraetselMuenzen(geloest: boolean, serie: number): number {
  if (!geloest) return 0;
  return TAGESRAETSEL_MUENZEN + (serie % SERIENWOCHE === 0 ? SERIENZUSCHLAG : 0);
}

/** Der Satz nach dem Rätsel: Ambrose, solange er da ist, sonst Abernathy; je Tag ein anderer. */
function satzNach(variablen: Variablen, tag: string, geloest: boolean) {
  const sprecher = ambroseNichtDa(variablen) ? ABERNATHY : AMBROSE;
  const nummer =
    (((tagnummer(tag) % SAETZE_JE_AUSGANG) + SAETZE_JE_AUSGANG) % SAETZE_JE_AUSGANG) + 1;
  const ausgang = geloest ? "geloest" : "verfehlt";
  return { sprecher, satz: `tagesraetsel.satz.${sprecher}.${ausgang}.${nummer}` };
}

/**
 * Der Stand nach dem Tagesrätsel des Tages `tag` (Tag des Auftrags, nicht des Rückwegs: Wer um
 * 23:59 beginnt, löst das Rätsel dieses Tages). Ist der Tag offen, zählt die Serie weiter (gestern
 * gespielt) oder beginnt mit 1, und gelöst gibt es Münzen; sonst bleibt alles, wie es ist.
 * Beispiel: zuletzt gestern, Serie 6, heute gelöst → Serie 7, 30 Münzen mehr.
 */
export function standNachTagesraetsel(
  stand: Abenteuerstand,
  geloest: boolean,
  tag: string,
): { readonly stand: Abenteuerstand; readonly ergebnis: Tagesraetselergebnis } {
  const v = stand.dialogvariablen;
  const satz = satzNach(v, tag, geloest);
  if (!tagesraetselOffen(v, tag)) {
    const ergebnis = { geloest, muenzen: 0, serie: serieHeute(v, tag), gewertet: false, ...satz };
    return { stand, ergebnis };
  }
  const serie = letzterTag(v) === vortag(tag) ? serieHeute(v, tag) + 1 : 1;
  const muenzen = tagesraetselMuenzen(geloest, serie);
  const dialogvariablen = {
    ...v,
    [TAGESRAETSELVARIABLEN.am]: tag,
    [TAGESRAETSELVARIABLEN.serie]: serie,
  };
  return {
    stand: { ...stand, muenzen: stand.muenzen + muenzen, dialogvariablen },
    ergebnis: { geloest, muenzen, serie, gewertet: true, ...satz },
  };
}
