/**
 * Auswahl der Druckansicht: was aufs Arbeitsblatt kommt und wie es aussieht.
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“ (Freigabe des Autors, 5.12.2026). Vereinstrainer
 * und Lehrer drucken Abbildungen eines Kapitels, die Übungen eines Kapitels oder einen Satz aus
 * dem Taktiktrainer als Arbeitsblatt mit Lösungsseite. Die Druckansicht ist eine Zusatzansicht
 * (app/zusatzansichten.ts, Kennung „druck“); ihr Wert ist eine kurze Zeichenkette wie
 * „abbildungen:5“, „uebungen:7“ oder „taktik:fesselung“, damit die Einstiege im Kapitel und im
 * Taktiktrainer die passende Vorwahl mitgeben. Reine Funktionen, ohne Oberfläche.
 * Abhängigkeiten: training/taktiktrainer.ts (Themen des Taktiktrainers).
 */
import { TAKTIKTHEMEN, type Taktikthema } from "../training/taktiktrainer";

/** Kennung der Zusatzansicht „Druckansicht“ (app/zusatzansichten.ts). */
export const ANSICHT_DRUCK = "druck";

/** Woraus das Blatt besteht: Abbildungen eines Kapitels, seine Übungen, Taktikaufgaben. */
export type Druckquelle = "abbildungen" | "uebungen" | "taktik";

/** Alle Quellen in der Reihenfolge der Auswahl. */
export const DRUCKQUELLEN: readonly Druckquelle[] = ["abbildungen", "uebungen", "taktik"];

/** Wie viele Diagramme auf eine Seite passen: zwei Spalten (4, 6) oder drei Spalten (9). */
export const JE_SEITE = [4, 6, 9] as const;
export type JeSeite = (typeof JE_SEITE)[number];

/** Wie viele Taktikaufgaben ein Blatt haben kann (ein bis vier Seiten zu sechs). */
export const TAKTIK_ANZAHLEN = [6, 12, 18, 24] as const;

/** Kapitel des Buches: 0 bis 12. */
const ERSTES_KAPITEL = 0;
const LETZTES_KAPITEL = 12;
/** Vorwahl ohne Angabe: Kapitel 1, das erste mit Abschnitten und vielen Abbildungen. */
const KAPITEL_VORWAHL = 1;
/** Taktikaufgaben stehen im Buch in Kapitel 7; als Kapitel der Wahl ohne Bedeutung. */
const TAKTIK_KAPITEL = 7;
/** Übungen haben lange Texte: vier je Seite; Abbildungen und Taktik: sechs. */
const JE_SEITE_UEBUNGEN: JeSeite = 4;
const JE_SEITE_SONST: JeSeite = 6;
const TAKTIK_ANZAHL_VORWAHL = 12;

/** Die ganze Auswahl der Druckansicht. */
export interface Druckwahl {
  readonly quelle: Druckquelle;
  /** Kapitel bei Abbildungen und Übungen. */
  readonly kapitel: number;
  /** Abschnitt bei Abbildungen, etwa „5.2“; null für das ganze Kapitel. */
  readonly abschnitt: string | null;
  /** Thema bei Taktikaufgaben, wie im Taktiktrainer. */
  readonly thema: Taktikthema;
  /** Zahl der Taktikaufgaben. */
  readonly anzahl: number;
  readonly jeSeite: JeSeite;
  /** Mit Lösungsseite am Ende. */
  readonly loesungen: boolean;
  /** Saat der Zufallsauswahl der Taktikaufgaben („Andere Aufgaben“ zählt sie hoch). */
  readonly saat: number;
}

/** Eine Kapitelnummer aus Text oder null, wenn es das Kapitel nicht gibt. */
function kapitelAus(text: string | undefined): number | null {
  if (text === undefined || !/^\d{1,2}$/.test(text)) return null;
  const zahl = Number(text);
  return zahl >= ERSTES_KAPITEL && zahl <= LETZTES_KAPITEL ? zahl : null;
}

/** Ein Abschnitt wie „5.2“ passend zum Kapitel, sonst null. */
function abschnittAus(text: string | undefined, kapitel: number): string | null {
  if (text === undefined || !/^\d{1,2}\.\d{1,2}$/.test(text)) return null;
  return text.startsWith(`${kapitel}.`) ? text : null;
}

/**
 * Die Vorwahl zu einer Quelle, mit den üblichen Werten für Seite und Anzahl.
 *
 * Warum: Übungen haben lange Aufgabentexte und brauchen mehr Platz je Diagramm als Abbildungen
 * oder Taktikaufgaben. Beispiel: grundwahl("uebungen", 7) → vier je Seite, mit Lösungsseite.
 */
export function grundwahl(quelle: Druckquelle, kapitel: number = KAPITEL_VORWAHL): Druckwahl {
  return {
    quelle,
    kapitel: quelle === "taktik" ? TAKTIK_KAPITEL : kapitel,
    abschnitt: null,
    thema: "gemischt",
    anzahl: TAKTIK_ANZAHL_VORWAHL,
    jeSeite: quelle === "uebungen" ? JE_SEITE_UEBUNGEN : JE_SEITE_SONST,
    loesungen: true,
    saat: 1,
  };
}

/**
 * Liest den Wert der Zusatzansicht.
 *
 * Zweck: Die Einstiege geben mit, womit die Druckansicht beginnt.
 * Eingabe: „abbildungen:5“, „abbildungen:5:5.2“ (ein Abschnitt), „uebungen:7“,
 * „taktik:fesselung“ oder null. Ausgabe: die Auswahl.
 * Beispiel: „taktik:spiess“ → Taktikaufgaben zum Spieß, zwölf Stück, sechs je Seite.
 * Sonderfälle: Unbekanntes oder null → Abbildungen aus Kapitel 1; ein unbekanntes Thema →
 * „gemischt“; ein Abschnitt aus einem anderen Kapitel → das ganze Kapitel.
 */
export function leseDruckwert(wert: string | null): Druckwahl {
  const [quelle, zweiter, dritter] = (wert ?? "").split(":");
  if (quelle === "taktik") {
    const thema = TAKTIKTHEMEN.find((th) => th === zweiter) ?? "gemischt";
    return { ...grundwahl("taktik"), thema };
  }
  const kapitel = kapitelAus(zweiter);
  if ((quelle === "abbildungen" || quelle === "uebungen") && kapitel !== null) {
    const abschnitt = quelle === "abbildungen" ? abschnittAus(dritter, kapitel) : null;
    return { ...grundwahl(quelle, kapitel), abschnitt };
  }
  return grundwahl("abbildungen");
}

/**
 * Der Wert der Zusatzansicht zu einer Auswahl, Gegenstück zu leseDruckwert.
 *
 * Beispiel: Abbildungen aus Abschnitt 5.2 → „abbildungen:5:5.2“; Taktik zum Spieß → „taktik:spiess“.
 */
export function druckwert(wahl: Druckwahl): string {
  if (wahl.quelle === "taktik") return `taktik:${wahl.thema}`;
  const abschnitt = wahl.quelle === "abbildungen" && wahl.abschnitt ? `:${wahl.abschnitt}` : "";
  return `${wahl.quelle}:${wahl.kapitel}${abschnitt}`;
}

/**
 * Teilt die Aufgaben eines Blattes auf Seiten auf.
 *
 * Zweck: Jede Seite des Arbeitsblattes trägt höchstens `jeSeite` Diagramme; die Oberfläche
 * setzt nach jeder Seite einen Seitenumbruch. Beispiel: 14 Aufgaben zu sechs → 6, 6, 2.
 * Sonderfall: keine Aufgaben → keine Seiten.
 */
export function aufSeiten<T>(aufgaben: readonly T[], jeSeite: number): T[][] {
  const seiten: T[][] = [];
  for (let start = 0; start < aufgaben.length; start += jeSeite) {
    seiten.push(aufgaben.slice(start, start + jeSeite));
  }
  return seiten;
}

/** Spalten des Rasters je Seite: drei bei neun Diagrammen, sonst zwei. */
export function spaltenJeSeite(jeSeite: JeSeite): number {
  const DREI_SPALTEN_AB = 9;
  return jeSeite >= DREI_SPALTEN_AB ? 3 : 2;
}
