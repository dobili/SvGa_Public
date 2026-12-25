/**
 * Abenteuerwertung A (Regelwerk R2, R3, R38; Entscheidungen A2, A6): eine eigene Wertung im
 * Spielstand, die mit der App-Wertung mitgeht und mit Story-Partien wächst, damit Straßengegner
 * und Clubmitglieder auch für Leser stärker werden, die nur das Abenteuer spielen.
 *
 * Rolle im Gesamtbild: Reine Funktionen; die Oberwelt ruft `mitAppWertung` beim Aufbau und
 * `nachStoryPartie` im Rückweg (regeln/rueckweg.ts). Die Elo-Formel ist die der App
 * (spiel/wertung.ts: Erwartung, K = 32 in den ersten zehn Partien, dann 20).
 * Beispiel: A = 800, Sieg gegen Z = 1020 (Erwartung 0,22) → A = 800 + 32 · 0,78 = 825.
 * Zeitklassen (Wunsch des Autors, 19.11.2026): A steht auf dem Schnellschach-Maßstab. Bei
 * Begegnungen mit Zeitwahl rechnet der Schritt wie die App in der Zeitklasse der Partie (Blitz,
 * auch nach der genutzten Zeit herabgestuft) und hebt das Ergebnis zurück
 * (regeln/zeitklassenwertung.ts); eine Blitzpartie zählt dabei halb (Entscheidung des Autors,
 * 19.11.2026). Ohne Uhr und ohne Zeitwahl bleibt alles wie bisher.
 * Aufholmodus (R2b, Wunsch des Autors, 8.12.2026): K = 32 gilt wieder für die nächsten zehn
 * gezählten Partien nach mehr als 30 Tagen Pause oder nach vier Überraschungen in Folge (Siege mit
 * Erwartung höchstens 0,5 oder Niederlagen mit Erwartung mindestens 0,5; erwartete Ergebnisse
 * dazwischen unterbrechen die Serie nicht, nur ein Ergebnis gegen die Richtung). Außerdem bleibt
 * K = 32, solange die gleitende Abweichung deutlich ist: Summe von Ergebnis − Erwartung über die
 * letzten zehn gezählten Partien mindestens AUFHOL_SCHWELLE (2,5) nach oben oder unten; ab
 * AUFHOL_SCHWELLE_STARK (3) gilt sogar K = 64. Grund: Wer nach einer Pause viel stärker
 * zurückkommt oder zu hoch eingestuft war, soll nicht dutzende Partien gegen unpassende Gegner
 * spielen, bis A stimmt.
 * Sonderfälle: A sinkt nie unter 100; abgebrochene Partien und Partien mit mittlerer oder starker
 * Karte zählen nicht (R38); bis zehn Partien gezählt sind, ist E = A (R3).
 */
import { erwartung, K_ANFANG, K_DANACH } from "../../spiel/wertung";
import type { Kartenspiel } from "../schnittstelle/karten";
import type { Ausgang, Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { EINGANG_PARTIEN } from "./spielstand";
import { schrittInKlasse, wertungsklasse, type Zeitlage } from "./zeitklassenwertung";

/** Unter diesen Wert fällt A nie (R2). */
export const A_MIN = 100;
/** So viele für A gezählte Partien rechnen mit dem großen K (R2), ebenso im Aufholmodus (R2b). */
export const PARTIEN_MIT_GROSSEM_K = 10;
/** Pause in Tagen, nach der der Aufholmodus beginnt (R2b, Startwert). */
export const AUFHOL_PAUSE_TAGE = 30;
/** So viele Überraschungen in Folge starten den Aufholmodus (R2b, Startwert). */
export const AUFHOL_SERIE = 4;
/** So viele gezählte Partien umfasst die gleitende Abweichung (R2b). */
export const AUFHOL_FENSTER = 10;
/**
 * Ab diesem Betrag der Summe Ergebnis − Erwartung im Fenster bleibt K = 32 (R2b, gemessen mit
 * aufholen.messung.ts, Entscheidungen 8.12.2026).
 */
export const AUFHOL_SCHWELLE = 2.5;
/**
 * Ab diesem Betrag (sehr deutlich) gilt das größere K_AUFHOL_STARK (R2b). Ein Spieler, dessen A
 * stimmt, erreicht ±3 in zehn Partien selten (Streuung der Summe etwa 1,6).
 */
export const AUFHOL_SCHWELLE_STARK = 3;
/**
 * K bei sehr deutlicher Abweichung (R2b). Grund: Mit K = 32 allein braucht ein Rückkehrer 400 über
 * A mindestens 33 Partien bis ±100 (Messung 8.12.2026), weil die Erwartung nahe am Ziel kaum noch
 * Abstand lässt; K = 64 bei |Σ| ≥ 3 bringt ihn auf etwa 26, ohne stabile Spieler zu berühren.
 */
export const K_AUFHOL_STARK = 64;
/** Grenze der Erwartung für eine Überraschung: Sieg bei höchstens, Niederlage bei mindestens. */
const UEBERRASCHUNG_ERWARTUNG = 0.5;
/** Nachkommastellen, mit denen eine Abweichung im Stand steht (kurz im Speicher). */
const ABWEICHUNG_STELLEN = 1000;
const MS_JE_TAG = 86_400_000;

/**
 * Überträgt die Änderung der App-Wertung auf A (R2). Beim ersten Lesen einer App-Wertung ohne
 * gezählte Story-Partien übernimmt A sie ganz. Ohne App-Wertung bleibt alles.
 */
export function mitAppWertung(stand: Abenteuerstand, appWertung: number | null): Abenteuerstand {
  if (appWertung === null || appWertung === stand.appWertungZuletzt) return stand;
  const wertung =
    stand.appWertungZuletzt === null
      ? stand.wertungPartien === 0
        ? appWertung
        : stand.wertung
      : stand.wertung + (appWertung - stand.appWertungZuletzt);
  const neu = Math.max(A_MIN, Math.round(wertung));
  // Solange E noch läuft (R3), folgt E dem neuen A (Hinweis von mittel-2, vierter Bericht).
  const eingangLaeuft = stand.eingangPartien < EINGANG_PARTIEN;
  // Der gemerkte Startwert (R2c) geht mit, sonst zöge das nächste Urteil die Änderung zurück.
  const { anfang } = stand;
  return {
    ...stand,
    ...(anfang ? { anfang: { ...anfang, start: anfang.start + neu - stand.wertung } } : {}),
    wertung: neu,
    appWertungZuletzt: appWertung,
    eingangswertung: eingangLaeuft ? neu : stand.eingangswertung,
  };
}

/** Zählt diese Partie nach R38 für A: ganze Partie aus der Grundstellung, zählt für die App. */
export function zaehltFuerA(
  auftrag: Pick<Partieauftrag, "format" | "startstellung" | "zaehltFuerApp">,
): boolean {
  return (
    auftrag.format.art === "partie" &&
    auftrag.startstellung.art === "grundstellung" &&
    auftrag.zaehltFuerApp
  );
}

/** Punkte für die Elo-Formel: Sieg 1, Remis ½, Niederlage 0; abgebrochen zählt nicht (null). */
function punkte(ausgang: Ausgang): number | null {
  if (ausgang === "sieg") return 1;
  if (ausgang === "remis") return 0.5;
  if (ausgang === "niederlage") return 0;
  return null;
}

/** Felder des Aufholmodus (R2b), wie sie nach einer gezählten Partie im Stand stehen. */
type Aufholfelder = Pick<
  Abenteuerstand,
  "aufholPartien" | "aufholserie" | "aufholverlauf" | "letzteWertungspartie"
>;

/**
 * Lagen mehr als AUFHOL_PAUSE_TAGE zwischen der letzten gezählten Partie und dieser?
 * Beispiel: zuletzt „2026-10-01…“, jetzt „2026-11-05…“ → true; ohne Datum → false.
 */
export function nachPause(letzte: string | undefined, am: string | null): boolean {
  if (!letzte || !am) return false;
  const tage = (Date.parse(am) - Date.parse(letzte)) / MS_JE_TAG;
  return Number.isFinite(tage) && tage > AUFHOL_PAUSE_TAGE;
}

/**
 * Die Überraschungsserie nach einer Partie (R2b): positiv zählt Siege mit Erwartung ≤ 0,5,
 * negativ Niederlagen mit Erwartung ≥ 0,5. Ein Ergebnis, das nicht überrascht, lässt die Serie
 * stehen, solange es in ihre Richtung weist (Ergebnis − Erwartung mit gleichem Vorzeichen oder 0);
 * nur ein Ergebnis gegen die Richtung beendet sie.
 * Warum: Wer viel stärker ist als A, gewinnt auch gegen Schwächere; diese erwarteten Siege dürfen
 * die Serie nicht abbrechen (Messung 8.12.2026: sonst hält sie selten vier Partien).
 * Beispiel: Serie 2, Sieg mit Erwartung 0,4 → 3; Serie 2, Sieg mit Erwartung 0,7 → 2;
 * Serie 2, Niederlage mit Erwartung 0,3 → 0; Serie 2, Niederlage mit Erwartung 0,6 → −1.
 */
export function naechsteSerie(serie: number, ergebnis: number, erwartet: number): number {
  if (ergebnis === 1 && erwartet <= UEBERRASCHUNG_ERWARTUNG) return serie > 0 ? serie + 1 : 1;
  if (ergebnis === 0 && erwartet >= UEBERRASCHUNG_ERWARTUNG) return serie < 0 ? serie - 1 : -1;
  const richtung = Math.sign(ergebnis - erwartet);
  return richtung === 0 || richtung === Math.sign(serie) ? serie : 0;
}

/**
 * Die gleitende Abweichung (R2b): Summe der gespeicherten Ergebnis − Erwartung der letzten
 * AUFHOL_FENSTER gezählten Partien. Beispiel: [0,4; 0,3; 0,5; 0,6; 0,4; 0,5] → 2,7; leer → 0.
 */
export function abweichungssumme(verlauf: readonly number[] | undefined): number {
  return (verlauf ?? []).reduce((a, b) => a + b, 0);
}

/** Der Verlauf nach dieser Partie: die letzten AUFHOL_FENSTER Werte, kurz gerundet. */
function naechsterVerlauf(verlauf: readonly number[] | undefined, abweichung: number): number[] {
  const wert = Math.round(abweichung * ABWEICHUNG_STELLEN) / ABWEICHUNG_STELLEN;
  return [...(verlauf ?? []), wert].slice(-AUFHOL_FENSTER);
}

/**
 * Das K dieser Partie und die Felder des Aufholmodus danach (R2, R2b).
 * Warum: Nach der Eingangsphase lernt A mit K = 20 langsam; nach einer langen Pause oder einer
 * Serie von Überraschungen stimmt A offenbar nicht mehr, dann gilt wieder K = 32 (bei sehr
 * deutlicher gleitender Abweichung 64).
 * Eingaben: Stand vor der Partie, Punkte (1, ½, 0), Erwartung gegen Z, Ende der Partie (ISO).
 * Ausgabe: K und die neuen Felder. Beispiel: 40 Partien gezählt, letzte vor 45 Tagen → K = 32,
 * aufholPartien 9; Summe der letzten zehn Abweichungen +2,7 → K = 32, −3,4 → K = 64.
 * Sonderfall: Die Partie, die eine Serie vollendet, rechnet noch mit dem alten K; die zehn
 * Partien danach mit 32, und die Serie beginnt von vorn. Der Verlauf zählt erst ab der nächsten
 * Partie (die Abweichung dieser Partie kommt danach dazu).
 */
export function aufholschritt(
  stand: Abenteuerstand,
  ergebnis: number,
  erwartet: number,
  am: string | null,
): { readonly k: number } & Aufholfelder {
  const offen = nachPause(stand.letzteWertungspartie, am)
    ? PARTIEN_MIT_GROSSEM_K
    : (stand.aufholPartien ?? 0);
  const abweichung = Math.abs(abweichungssumme(stand.aufholverlauf));
  const gross =
    stand.wertungPartien < PARTIEN_MIT_GROSSEM_K || offen > 0 || abweichung >= AUFHOL_SCHWELLE;
  const k = abweichung >= AUFHOL_SCHWELLE_STARK ? K_AUFHOL_STARK : gross ? K_ANFANG : K_DANACH;
  const serie = naechsteSerie(stand.aufholserie ?? 0, ergebnis, erwartet);
  const serieVoll = Math.abs(serie) >= AUFHOL_SERIE;
  const letzte = am ?? stand.letzteWertungspartie;
  return {
    k,
    aufholPartien: serieVoll ? PARTIEN_MIT_GROSSEM_K : Math.max(0, offen - 1),
    aufholserie: serieVoll ? 0 : serie,
    aufholverlauf: naechsterVerlauf(stand.aufholverlauf, ergebnis - erwartet),
    ...(letzte ? { letzteWertungspartie: letzte } : {}),
  };
}

/**
 * A nach einer Story-Partie (R2, R2b, R38): Elo-Schritt gegen die Zielstärke Z vor dem
 * Zustandsfaktor; nichts bei Abbruch oder mittlerer/starker Karte. Solange E noch läuft (R3),
 * folgt E dem neuen A und die Partie zählt für `eingangPartien`. `am` ist das Ende der Partie
 * (ISO) für die Pause des Aufholmodus; ohne Angabe zählt keine Pause.
 */
export function nachStoryPartie(
  stand: Abenteuerstand,
  zielElo: number,
  ausgang: Ausgang,
  gespielteKarten: readonly Kartenspiel[],
  zeit: Zeitlage | null = null,
  am: string | null = null,
): Abenteuerstand {
  const s = punkte(ausgang);
  if (s === null || gespielteKarten.some((k) => k.frei !== true && k.stufe !== "leicht"))
    return stand;
  const { k, ...aufhol } = aufholschritt(stand, s, erwartung(stand.wertung, zielElo), am);
  const tempo = zeit ? wertungsklasse(zeit) : "rapid";
  const schritt = schrittInKlasse(stand.wertung, zielElo, s, k, tempo, zeit?.abzug ?? 0);
  const wertung = Math.max(A_MIN, Math.round(schritt));
  const eingangLaeuft = stand.eingangPartien < EINGANG_PARTIEN;
  return {
    ...stand,
    ...aufhol,
    wertung,
    wertungPartien: stand.wertungPartien + 1,
    eingangswertung: eingangLaeuft ? wertung : stand.eingangswertung,
    eingangPartien: eingangLaeuft ? stand.eingangPartien + 1 : stand.eingangPartien,
  };
}
