/**
 * Kalender des Gegners des Tages (Auftrag G): Kennungen, Dialogvariablen, Kandidaten und die Frage
 * „Wer ist heute dran, ist die Herausforderung offen?“, ohne Gegnerstärke.
 *
 * Warum eine eigene Datei: regeln/verfolgung.ts (Zielpfeil, Tagebuch) braucht nur diese Fragen.
 * Über tagesgegner.ts zog sie die Stärkerechnung samt Engine und Sprachdateien in jede Datei, die
 * die Zielsuche lädt, auch in die Oberflächentests unter Node; dort fehlte den Sprachdateien der
 * Importzusatz `type: "json"`, und alle Abenteuer-Prüfungen in CI brachen ab (5.12.2026).
 * Rolle im Gesamtbild: reine Regeln; tagesgegner.ts reicht alles weiter.
 * Abhängigkeiten: schnittstelle/spielstand.ts (nur Typen).
 */
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Vorsilbe der Begegnung einer Tagespartie und Kennung der Verfolgung im Tagebuch. */
export const TAGESGEGNER = "tagesgegner";
/** Der Dialogknoten der Herausforderung (inhalte/abenteuer/dialoge/de/gegner-des-tages.ink). */
export const TAGESDIALOG = "gegner-des-tages.herausforderung";

/** Dialogvariablen (Ink deklariert dieselben Namen). */
export const TAGESVARIABLEN = {
  /** Figurname des heutigen Gegners („coachDelgado“), gesetzt beim Ansprechen. */
  figur: "tagesgegner",
  /** Der Kalendertag des Geräts beim Ansprechen („2026-12-05“). */
  heute: "tagesgegnerHeute",
  /** Tag des letzten Siegs gegen einen Gegner des Tages; danach ist der Tag erledigt. */
  siegAm: "tagesgegnerSiegAm",
  /** Tag, an dem der Leser „Erst reden“ gewählt hat: das nächste Ansprechen öffnet den eigenen Dialog. */
  vertagt: "tagesgegnerVertagt",
  /** Ausgang der letzten Tagespartie, bis die Rückmeldung ihn liest (Ink setzt ihn auf ""). */
  ausgang: "ausgangTagesgegner",
  /** Preis des letzten Siegs: Münzen (0 ohne) und Karte (Kennung, "" ohne). */
  muenzen: "tagesgegnerMuenzen",
  karte: "tagesgegnerKarte",
  /** Tag, an dem der Brief des Tages schon gemeldet wurde (oberwelt/useTagesbrief.ts). */
  gemeldet: "tagesgegnerGemeldet",
} as const;

/**
 * Die Gegner, die in Frage kommen (gegner.json): bekannte Gegner der Geschichte, die nach dem
 * Abspann noch auf ihrer Karte stehen (orte.json ohne Bedingung, die nach dem Abschied wegfällt;
 * Tagesablauf hält sie im Ort; geprüft gegen den Endstand der Gesamtsimulation, ENTSCHEIDUNGEN
 * 5.12.2026). Die Reihenfolge wechselt die Orte ab, damit zwei Tage hintereinander verschieden
 * weit weg führen. Nicht dabei: Big Joe (verlässt die Kantine nach Akt 3), Victor (Rivale, eigene
 * Revanche), Ambrose (fort), Turniergegner der Arena (nur im Turnier), Sol (steht nach Wards
 * Bleiben nur, wenn das Drachenfest vorbei ist, eine Nebenquest).
 */
export const TAGESGEGNER_KANDIDATEN: readonly string[] = [
  "mapleFalls.coachDelgado",
  "desertSprings.buck",
  "cedarCreek.okafor",
  "portDelacroix.batiste",
  "riverton.harlan",
  "summitCity.ward",
  "mapleFalls.skaterJo",
  "siliconBay.lin",
  "ironwood.gus",
  "portDelacroix.odile",
  "cedarCreek.rosa",
  "riverton.slick",
  "siliconBay.dash",
  "desertSprings.mira",
  "pinewoodCamp.hollis",
];

const MS_JE_TAG = 86_400_000;
const ZWEISTELLIG = 2;

type Variablen = Abenteuerstand["dialogvariablen"];

/**
 * Der Kalendertag des Geräts als „JJJJ-MM-TT“ (lokale Zeit, nicht UTC: Um 0:30 Uhr in Berlin ist
 * schon der neue Tag). Beispiel: 5.12.2026, 23:59 Ortszeit → „2026-12-05“.
 */
export function tagDesGeraets(jetzt: Date): string {
  const zwei = (n: number) => String(n).padStart(ZWEISTELLIG, "0");
  return `${jetzt.getFullYear()}-${zwei(jetzt.getMonth() + 1)}-${zwei(jetzt.getDate())}`;
}

/** Tage seit dem 1.1.1970 zu „JJJJ-MM-TT“. Beispiel: „1970-01-02“ → 1. */
export function tagnummer(tag: string): number {
  const [jahr, monat, tagImMonat] = tag.split("-").map(Number);
  return Math.round(Date.UTC(jahr ?? 1970, (monat ?? 1) - 1, tagImMonat ?? 1) / MS_JE_TAG);
}

/**
 * Der Gegner des Tages (Kennung aus gegner.json), deterministisch aus dem Datum: der Reihe nach
 * durch die Liste, ein Tag ein Gegner. So kommt an zwei Tagen hintereinander nie derselbe, und
 * jeder ist nach 15 Tagen wieder dran. Beispiel: „1970-01-01“ → erster der Liste.
 */
export function gegnerDesTages(
  tag: string,
  kandidaten: readonly string[] = TAGESGEGNER_KANDIDATEN,
): string {
  const anzahl = kandidaten.length;
  return kandidaten[((tagnummer(tag) % anzahl) + anzahl) % anzahl] ?? "";
}

/** Ist die Geschichte zu Ende (Abschied auf der Treppe gesehen, capital-arena-aussen.ink)? */
export function nachDemAbspann(variablen: Variablen): boolean {
  return variablen.abschiedGesehen === true;
}

/** Hat der Leser heute schon einen Gegner des Tages besiegt? */
export function heuteBesiegt(variablen: Variablen, tag: string): boolean {
  return variablen[TAGESVARIABLEN.siegAm] === tag;
}

/** Steht heute eine Herausforderung aus: nach dem Abspann und heute noch nicht besiegt. */
export function herausforderungOffen(variablen: Variablen, tag: string): boolean {
  return nachDemAbspann(variablen) && !heuteBesiegt(variablen, tag);
}
