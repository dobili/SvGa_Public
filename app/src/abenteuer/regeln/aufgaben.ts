/**
 * Aufgabenrunden (Regelwerk R30, R31; Entscheidung A7): Umfang aus dem Zeitbudget des Clubs,
 * Schwierigkeit aus der Wertung, Bestehen ab 70 Prozent, zweite Runde eine Stufe leichter, ab dem
 * vierten Versuch genügt die Hälfte der Punkte (Notausgang).
 *
 * Rolle im Gesamtbild: Reine Funktionen ohne Oberfläche; die Oberwelt baut damit aus einer
 * Runde (runden.json) den Aufgabenauftrag und wertet das Ergebnis aus. Die App-Seite
 * (anbindung/AufgabenAnsicht.tsx) spielt den Auftrag und kennt diese Regeln nicht.
 * Abhängigkeiten: schnittstelle/aufgaben.ts, i18n/sprache.ts (Zahlen).
 * Beispiel: Maple Falls, Zeitbudget 12 Minuten, drei Buchübungen, A = 850 → Schwierigkeit 2,
 * 60 Sekunden je Motivaufgabe → (720 − 360) / 60 = 6 Motivaufgaben, auf zwei Reihenblöcke
 * verteilt also 3 je Block.
 */
import { zahlText } from "../../i18n/sprache";
import type { Antwortergebnis } from "../../training/wiederholung";
import type { Aufgabenauftrag, Aufgabenergebnis, Rundenstand } from "../schnittstelle/aufgaben";

/** Schwierigkeit 1–5 aus der Abenteuerwertung A (R30, Tabelle). */
const SCHWIERIGKEITSGRENZEN: readonly number[] = [700, 1000, 1300, 1600];
/** Sekunden je Motivaufgabe nach Schwierigkeit 1–5 (R30). */
const SEKUNDEN_JE_AUFGABE: readonly number[] = [50, 60, 90, 120, 150];
/** Sekunden je Buchübung (R30). */
export const SEKUNDEN_JE_BUCHUEBUNG = 120;
/** Höchstens so viele Buchübungen je Club zählen für das Budget (R30). */
export const HOECHSTENS_BUCHUEBUNGEN = 3;
/** Bestanden ab diesem Anteil der möglichen Punkte (R31). */
export const BESTEHENSGRENZE = 0.7;
/**
 * R31, Notausgang (Prüfrunde 24.12.2026: schwacher Spieler hing fest): Ab diesem Versuch derselben
 * Runde (drei verfehlte davor) genügt NOTAUSGANG_GRENZE der möglichen Punkte. Wer jede Aufgabe
 * mit Hilfe löst (je 0,5), besteht dann; die Hauptgeschichte geht für jeden weiter.
 */
export const NOTAUSGANG_AB_VERSUCH = 4;
/** Anteil der möglichen Punkte, der im Notausgang zum Bestehen genügt (R31). */
export const NOTAUSGANG_GRENZE = 0.5;
/** Wenigstens eine Motivaufgabe je Block, damit eine Runde nie leer ist. */
const MINDESTENS_MOTIVE = 1;
const SEKUNDEN_JE_MINUTE = 60;

/** Schwierigkeit 1 bis 5 aus der Wertung; ohne Wertung (0 oder null) die leichteste. */
export function schwierigkeitAus(wertung: number | null): number {
  if (!wertung || wertung <= 0) return 1;
  return SCHWIERIGKEITSGRENZEN.filter((grenze) => wertung >= grenze).length + 1;
}

/** Sekunden, die eine Motivaufgabe der Schwierigkeit kostet (R30). */
export function sekundenJeAufgabe(schwierigkeit: number): number {
  return SEKUNDEN_JE_AUFGABE[Math.min(Math.max(schwierigkeit, 1), 5) - 1] ?? 60;
}

/** Was eine Runde zum Rechnen des Umfangs braucht (aus runden.json und orte.json). */
export interface Rundenvorgabe {
  readonly buchuebungen: readonly string[];
  readonly themen: readonly string[];
  /** Feste Zahl der Motivaufgaben, sonst null (dann aus dem Zeitbudget). */
  readonly anzahl: number | null;
  /**
   * Obergrenze der Motivaufgaben, wenn das Zeitbudget rechnet; fehlt sie, gibt es keine
   * (runden.json `hoechstens`, Dex in Cedar Creek: 3 statt 5 bei Schwierigkeit 1).
   */
  readonly hoechstens?: number | null;
  /** Zeitbudget des Clubs in Minuten, Zahl aller Buchübungen des Clubs, Zahl der Reihenblöcke. */
  readonly minuten: number;
  readonly buchuebungenDesClubs: number;
  readonly bloecke: number;
}

/**
 * Zahl der Motivaufgaben einer Runde (R30): fest, wenn `anzahl` steht; sonst der Anteil dieses
 * Blocks am Zeitbudget nach Abzug der Buchübungen, abgerundet, wenigstens eine, und nie mehr als `hoechstens`.
 * Beispiel: Cedar Creek, 15 Minuten, Schwierigkeit 1, zwei Blöcke → 5 Motive; mit `hoechstens: 3`
 * sind es 3 (mit den zwei Buchübungen fünf Aufgaben statt sieben). Schwierigkeit 4 → 2, bleibt 2.
 */
export function motivanzahl(vorgabe: Rundenvorgabe, schwierigkeit: number): number {
  if (vorgabe.anzahl !== null) return vorgabe.anzahl;
  if (vorgabe.themen.length === 0) return 0;
  const buch = Math.min(vorgabe.buchuebungenDesClubs, HOECHSTENS_BUCHUEBUNGEN);
  const rest = vorgabe.minuten * SEKUNDEN_JE_MINUTE - buch * SEKUNDEN_JE_BUCHUEBUNG;
  const gesamt = Math.floor(Math.max(0, rest) / sekundenJeAufgabe(schwierigkeit));
  const jeBlock = Math.max(MINDESTENS_MOTIVE, Math.floor(gesamt / Math.max(1, vorgabe.bloecke)));
  return Math.min(jeBlock, vorgabe.hoechstens ?? jeBlock);
}

/** Schwierigkeit des nächsten Versuchs (R31): ab dem zweiten eine Stufe leichter, mindestens 1. */
export function schwierigkeitDesVersuchs(grund: number, versuch: number): number {
  return Math.max(1, grund - Math.max(0, versuch - 1));
}

/**
 * Was die nächste Runde nach einem verfehlten Versuch ehrlich verspricht (R31): „leichter“,
 * solange die Schwierigkeit noch sinken kann; „notausgang“, sobald im nächsten Versuch die Hälfte
 * der Punkte genügt; sonst „gleich“ (schon Schwierigkeit 1, noch kein Notausgang).
 * Warum: „Noch eine Runde, leichter“ stand auch da, wenn nichts mehr leichter wurde (Prüfrunde
 * 24.12.2026).
 * Beispiel: Versuch 3 mit Schwierigkeit 1 verfehlt → „notausgang“; Versuch 1 mit Schwierigkeit 2
 * → „leichter“; Versuch 1 mit Schwierigkeit 1 → „gleich“.
 */
export function naechsteRunde(
  auftrag: Pick<Aufgabenauftrag, "versuch" | "schwierigkeit">,
): "leichter" | "gleich" | "notausgang" {
  if (auftrag.versuch + 1 >= NOTAUSGANG_AB_VERSUCH) return "notausgang";
  return auftrag.schwierigkeit > 1 ? "leichter" : "gleich";
}

/** Punkte einer Antwort (R31): richtig 1, mit Hilfe 0,5, falsch 0. */
export function punkteFuer(ergebnis: Antwortergebnis): number {
  if (ergebnis === "richtig") return 1;
  if (ergebnis === "mitHilfe") return 0.5;
  return 0;
}

/**
 * Der Versuch, nach dem eine Runde gewertet wird (R31, Notausgang): die Nummer des Versuchs aus
 * dem Auftrag. Proben (`einmal`) messen ehrlich und Buchrätsel kennen kein Bestehen; beide zählen
 * immer wie ein erster Versuch.
 * Beispiel: Sams Block im vierten Versuch → 4; Ambroses Probe auf dem Dachboden → 1.
 */
export function wertungsversuch(
  auftrag: Pick<Aufgabenauftrag, "versuch" | "einmal" | "buchraetsel">,
): number {
  return auftrag.einmal || auftrag.buchraetsel ? 1 : auftrag.versuch;
}

/**
 * Anteil der möglichen Punkte, ab dem der Versuch bestanden ist (R31): 70 Prozent, ab dem
 * vierten Versuch die Hälfte (Notausgang).
 * Beispiel: Versuch 3 → 0,7; Versuch 4 → 0,5.
 */
export function bestehensgrenze(versuch: number): number {
  return versuch >= NOTAUSGANG_AB_VERSUCH ? NOTAUSGANG_GRENZE : BESTEHENSGRENZE;
}

/**
 * Punkte, mögliche Punkte und ob die Runde bestanden ist (R31: 70 Prozent, im Notausgang ab dem
 * vierten Versuch die Hälfte). Ohne Angabe gilt der erste Versuch.
 * Beispiel: drei Aufgaben, alle mit Hilfe gelöst (1,5 Punkte) → Versuch 1 nicht bestanden,
 * Versuch 4 bestanden.
 */
export function wertung(
  ergebnis: Aufgabenergebnis,
  versuch = 1,
): {
  punkte: number;
  moeglich: number;
  bestanden: boolean;
} {
  const punkte = ergebnis.ergebnisse.reduce((summe, e) => summe + punkteFuer(e), 0);
  const moeglich = ergebnis.ergebnisse.length;
  return {
    punkte,
    moeglich,
    bestanden: moeglich > 0 && punkte >= noetigePunkte(moeglich, versuch),
  };
}

/**
 * Das Ergebnis einer Antwort in einer Runde des Spiels (R31): gelöst ohne Hilfe „richtig“, gelöst
 * nach einem Hinweis oder einem Fehlversuch „mitHilfe“ (halber Punkt), nicht gelöst (Lösung
 * gezeigt) „falsch“.
 * Beispiel: „Ambrose fragen“ getippt und dann den Lösungszug gefunden → „mitHilfe“.
 */
export function antwortergebnis(geloest: boolean, mitHilfe: boolean): Antwortergebnis {
  if (!geloest) return "falsch";
  return mitHilfe ? "mitHilfe" : "richtig";
}

/** Punkte gibt es in halben Schritten (mit Hilfe 0,5). */
const HALBE_JE_PUNKT = 2;
/** Rundungsspielraum gegen Gleitkommareste (10 × 0,7 ergibt 7,000000000000001). */
const RUNDUNGSSPIEL = 1e-9;

/**
 * Wie viele Punkte zum Bestehen nötig sind (R31), aufgerundet auf halbe Punkte, damit die
 * Ergebniskarte eine Zahl statt „70 Prozent“ nennen kann (Spieltest „einstieg“, 15.11.2026).
 * Beispiel: 3 Aufgaben → 2,1 nötig → 2,5 (zwei richtig und eine mit Hilfe); 10 Aufgaben → 7.
 * Im Notausgang (ab dem vierten Versuch, ohne Angabe der erste): 3 Aufgaben → 1,5; 10 → 5.
 */
export function noetigePunkte(moeglich: number, versuch = 1): number {
  const halbe = Math.ceil(moeglich * bestehensgrenze(versuch) * HALBE_JE_PUNKT - RUNDUNGSSPIEL);
  return halbe / HALBE_JE_PUNKT;
}

/** Punkte für die Anzeige in der Sprache der App. Beispiel: 2.5 → „2,5“, englisch „2.5“; 3 → „3“. */
export function punktetext(punkte: number): string {
  return zahlText(punkte, 1, false);
}

/** Der Stand der Runde nach einem Versuch (ersetzt den alten Eintrag derselben Runde). */
export function mitRundenergebnis(
  runden: readonly Rundenstand[],
  auftrag: Aufgabenauftrag,
  ergebnis: Aufgabenergebnis,
): readonly Rundenstand[] {
  const alt = runden.find((r) => r.kennung === auftrag.runde);
  const w = wertung(ergebnis, wertungsversuch(auftrag));
  const neu: Rundenstand = {
    kennung: auftrag.runde,
    bestanden: (alt?.bestanden ?? false) || w.bestanden,
    versuche: (alt?.versuche ?? 0) + 1,
    punkte: w.punkte,
    moeglich: w.moeglich,
  };
  return [...runden.filter((r) => r.kennung !== auftrag.runde), neu];
}

/** Aufgabenreihe des Clubs bestanden (R31): alle Reihenblöcke des Ortes sind bestanden. */
export function reiheBestanden(
  runden: readonly Rundenstand[],
  reihenbloecke: readonly string[],
): boolean {
  return (
    reihenbloecke.length > 0 &&
    reihenbloecke.every((k) => runden.find((r) => r.kennung === k)?.bestanden === true)
  );
}
