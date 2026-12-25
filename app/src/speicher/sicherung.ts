/**
 * Datensicherung: alle eigenen Daten als eine Datei exportieren und wieder einspielen.
 *
 * Rolle im Gesamtbild: exportiere und importiere aus Konzept 6.4; Pflichtenheft 4, Stufe 2
 * „Datensicherung: Export und Import aller eigenen Daten als eine Datei“ mit dem Abnahmepunkt
 * „Export auf einem Gerät und Import auf einem anderen“. Die Datei ist JSON mit Kennung,
 * App-Version, Zeitpunkt und den Nutzerdaten (Konzept 4.7: „Export schreibt alle Daten mit
 * schemaVersion und App-Version“). Beim Einspielen gilt dieselbe Umwandlung wie beim Laden.
 * Der Kursstand („Erste Schritte“) liegt als Merker außerhalb der Nutzerdaten; er steht deshalb eigens
 * in der Datei (`kurs`, seit 25.12.2026). Ältere Apps übergehen das Feld, ältere Dateien haben es nicht.
 * Abhängigkeiten: speicher/format.ts, speicher/speicher.ts, training/ersteschritte/kursstand.ts.
 */
import { wandleUm, type Nutzerdaten, type Sicherungserinnerung } from "./format";
import { aendere, speichere, speicherzustand } from "./speicher";
import { geschaffteLektionen, setzeLektionen } from "../training/ersteschritte/kursstand";
import { fassung, nurSpiel, type Fassung } from "../pwa/fassung";

/** Kennung im Kopf jeder Sicherungsdatei; Dateien ohne sie werden als fremd abgelehnt. */
export const DATEIKENNUNG = "schach-von-grund-auf/nutzerdaten";
/** Einrückung der Datei, damit sie sich zur Not auch von Hand lesen lässt. */
const EINRUECKUNG = 2;
/**
 * Nach so vielen Tagen ohne Sicherung erscheint der sanfte Hinweis, je nach Einstellung
 * (Konzept 9.4: vier Wochen als Vorgabe; zwei Wochen zur Wahl seit 6.12.2026).
 */
export const ABSTAND_TAGE: Readonly<Record<Exclude<Sicherungserinnerung, "nie">, number>> = {
  zweiWochen: 14,
  vierWochen: 28,
};
/**
 * Safari im Browser (nicht installiert) erinnert spätestens nach einer Woche: Safari löscht die
 * Daten einer Website nach sieben Tagen ohne Besuch (app/safarihinweis.ts). Die Erinnerung kann
 * das nicht verhindern, aber sie hält den möglichen Verlust bei höchstens einer Woche.
 */
export const SAFARI_ABSTAND_TAGE = 7;
const MS_JE_TAG = 86_400_000;
const TAGE_JE_WOCHE = 7;

export interface Sicherungsdatei {
  readonly art: typeof DATEIKENNUNG;
  readonly appVersion: string;
  readonly exportiert: string;
  readonly daten: Nutzerdaten;
  /** Geschaffte Lektionen der „Ersten Schritte“; fehlt in Dateien bis 0.4.26. */
  readonly kurs?: readonly string[];
}

export type Sicherungspruefung =
  | {
      readonly ok: true;
      readonly daten: Nutzerdaten;
      readonly appVersion: string;
      readonly exportiert: string;
      /** Geschaffte Lektionen aus der Datei; fehlt, wenn die Datei keinen Kursstand trägt. */
      readonly kurs?: readonly unknown[];
    }
  | { readonly ok: false; readonly grund: "keinJson" | "fremd" | "kaputt" | "neuer" };

/** Kurzbeschreibung einer Sicherung für die Rückfrage vor dem Einspielen. */
export interface Inhaltsangabe {
  readonly abbildungen: number;
  readonly uebungen: number;
  readonly lernziele: number;
  /** Gespeicherte Partien (gespielt und eingelesen). */
  readonly partien: number;
  /** Eigene Varianten (ab Format 8). */
  readonly varianten: number;
}

/**
 * Dateiname mit dem Tag nach Ortszeit, etwa „schach-von-grund-auf-sicherung-2026-10-15.json“.
 * Sonderfall: Kurz nach Mitternacht stand vorher der Vortag im Namen (UTC; Fehlertest 1.11.2026).
 */
export function dateiname(jetzt: Date, f: Fassung = fassung()): string {
  const zweistellig = (z: number) => String(z).padStart(2, "0");
  const tag = `${jetzt.getFullYear()}-${zweistellig(jetzt.getMonth() + 1)}-${zweistellig(jetzt.getDate())}`;
  // Chessfare allein: ohne den Namen des Buches (Auftrag des Autors 14.12.2026).
  return `${nurSpiel(f) ? "chessfare" : "schach-von-grund-auf"}-sicherung-${tag}.json`;
}

/** Die Sicherungsdatei als Text (rein, für Tests); `kurs`: geschaffte Lektionen, fehlt: ohne. */
export function sicherungAlsText(
  daten: Nutzerdaten,
  appVersion: string,
  jetzt: Date,
  kurs?: readonly string[],
): string {
  const datei: Sicherungsdatei = {
    art: DATEIKENNUNG,
    appVersion,
    exportiert: jetzt.toISOString(),
    daten,
    ...(kurs ? { kurs } : {}),
  };
  return JSON.stringify(datei, null, EINRUECKUNG);
}

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function liesJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    // Kein Fehler der App: Der Leser hat eine andere Datei gewählt; pruefeSicherung meldet es.
    return undefined;
  }
}

/**
 * Prüft eine Sicherungsdatei und wandelt ihre Daten in das aktuelle Format um.
 *
 * Warum: Eine Datei kann von einer älteren App stammen, von einer neueren, oder gar keine
 * Sicherung sein; nichts davon darf die Daten auf dem Gerät beschädigen.
 * Eingaben: Text der Datei, Zeitpunkt. Ausgabe: Daten mit App-Version und Datum, oder Grund.
 * Beispiel: eine Datei aus 0.2.22 auf einem zweiten Gerät → ok mit allen Haken und Abbildungen.
 * Sonderfälle: „keinJson“ (Bild, PDF …), „fremd“ (JSON ohne Kennung), „neuer“ (Format einer
 * späteren App: erst aktualisieren), „kaputt“ (Kennung da, Daten unbrauchbar).
 */
export function pruefeSicherung(text: string, jetzt: Date): Sicherungspruefung {
  const roh = liesJson(text);
  if (roh === undefined) return { ok: false, grund: "keinJson" };
  if (!istObjekt(roh) || roh.art !== DATEIKENNUNG) return { ok: false, grund: "fremd" };
  const ergebnis = wandleUm(roh.daten, jetzt);
  if (!ergebnis.ok) return { ok: false, grund: ergebnis.grund };
  return {
    ok: true,
    daten: ergebnis.daten,
    appVersion: typeof roh.appVersion === "string" ? roh.appVersion : "?",
    exportiert: typeof roh.exportiert === "string" ? roh.exportiert : "",
    ...(Array.isArray(roh.kurs) ? { kurs: roh.kurs } : {}),
  };
}

/** Was in einer Sicherung steckt (für die Rückfrage „Ersetzen?“). */
export function inhaltsangabe(daten: Nutzerdaten): Inhaltsangabe {
  return {
    abbildungen: Object.keys(daten.fortschritt.gesehen).length,
    uebungen: Object.values(daten.fortschritt.uebungen).filter((s) => s.geloest).length,
    lernziele: Object.values(daten.lernstand).reduce((summe, punkte) => summe + punkte.length, 0),
    partien: daten.spiel.partien.length,
    varianten: daten.variationen.length,
  };
}

/**
 * Gibt es eigene Daten, die eine Sicherung wert sind? Seit dem Fehlertest (1.11.2026) zählen
 * auch Partien: Wer nur spielte, bekam nie den Hinweis auf die Sicherung; ebenso Varianten.
 */
export function hatEigeneDaten(angabe: Inhaltsangabe): boolean {
  const { abbildungen, uebungen, lernziele, partien, varianten } = angabe;
  return abbildungen + uebungen + lernziele + partien + varianten > 0;
}

/**
 * Nach wie vielen Tagen ohne Sicherung erinnert die App? null: nie (Einstellung).
 * Beispiel: ("vierWochen", false) → 28; ("vierWochen", true) → 7 (Safari im Browser).
 */
export function abstandTage(
  erinnerung: Sicherungserinnerung,
  safariImBrowser: boolean,
): number | null {
  if (erinnerung === "nie") return null;
  const tage = ABSTAND_TAGE[erinnerung];
  return safariImBrowser ? Math.min(tage, SAFARI_ABSTAND_TAGE) : tage;
}

/** Tage seit der letzten Sicherung, ohne Sicherung seit dem ersten Start (Bruchteile zählen mit). */
function tageSeitSicherung(daten: Nutzerdaten, jetzt: Date): number {
  const seit = daten.letzteSicherung ?? daten.angelegt;
  return (jetzt.getTime() - new Date(seit).getTime()) / MS_JE_TAG;
}

/**
 * Ganze Wochen seit der letzten Sicherung für die Erinnerung („vor 5 Wochen“); null ohne Sicherung.
 * Beispiel: gesichert vor 36 Tagen → 5.
 */
export function wochenSeitSicherung(daten: Nutzerdaten, jetzt: Date): number | null {
  if (daten.letzteSicherung === null) return null;
  return Math.floor(tageSeitSicherung(daten, jetzt) / TAGE_JE_WOCHE);
}

/**
 * Ist es Zeit für den sanften Hinweis „Daten sichern“?
 *
 * Warum: Die Daten liegen nur im Browser (Konzept 9.4); wer nie sichert, verliert mit dem Gerät
 * alles. Gezählt wird ab der letzten Sicherung, ohne Sicherung ab dem ersten Start; ohne eigene
 * Daten gibt es nichts zu sichern. Der Abstand folgt der Einstellung (zwei, vier Wochen, nie).
 * Eingaben: Daten, Zeitpunkt, ob Safari im Browser läuft (dann höchstens eine Woche).
 * Beispiel: Übung gelöst, Vorgabe vier Wochen, 28 Tage später → true.
 */
export function sicherungFaellig(
  daten: Nutzerdaten,
  jetzt: Date,
  safariImBrowser = false,
): boolean {
  const abstand = abstandTage(daten.einstellungen.sicherungserinnerung, safariImBrowser);
  if (abstand === null || !hatEigeneDaten(inhaltsangabe(daten))) return false;
  return tageSeitSicherung(daten, jetzt) >= abstand;
}

/**
 * Der Text der Sicherungsdatei mit dem Datum dieser Sicherung, ohne es schon zu merken.
 *
 * Warum: Beim Teilen weiß die App erst nach dem Menü, ob der Leser die Datei wirklich
 * weitergab; bricht er ab, bleibt die Sicherung fällig. Die Datei trägt das Datum trotzdem, damit
 * sie nach dem Einspielen nicht gleich wieder erinnert.
 */
export function sicherungstext(appVersion: string, jetzt: Date): string {
  const daten = { ...speicherzustand().daten, letzteSicherung: jetzt.toISOString() };
  return sicherungAlsText(daten, appVersion, jetzt, geschaffteLektionen());
}

/** Merkt das Datum einer gelungenen Sicherung (Erinnerung beginnt neu). */
export function merkeSicherung(jetzt: Date): Promise<boolean> {
  return aendere((daten) => ({ ...daten, letzteSicherung: jetzt.toISOString() }));
}

/**
 * Exportiert alle eigenen Daten als Text und merkt das Datum der Sicherung.
 *
 * Ausgabe: der Dateiinhalt; das Herunterladen übernimmt die Oberfläche.
 */
export async function exportiere(appVersion: string, jetzt: Date = new Date()): Promise<string> {
  await merkeSicherung(jetzt);
  return sicherungAlsText(speicherzustand().daten, appVersion, jetzt, geschaffteLektionen());
}

/**
 * Ersetzt alle eigenen Daten durch eine geprüfte Sicherung (nach der Rückfrage).
 *
 * Eingaben: Nutzerdaten und Kursstand der Datei. Ausgabe: true, wenn gespeichert; sonst steht der
 * Fehler im Speicherhinweis, und auch der Kursstand bleibt, wie er war.
 * Sonderfall: Datei ohne Kursstand (bis 0.4.26) → der Kursstand dieses Geräts bleibt.
 */
export async function importiere(daten: Nutzerdaten, kurs?: readonly unknown[]): Promise<boolean> {
  const gespeichert = await speichere(daten);
  if (gespeichert && kurs) setzeLektionen(kurs);
  return gespeichert;
}
