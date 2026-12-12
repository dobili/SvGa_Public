/**
 * Auf dem Rad oder zu Fuß (Aufgabe des Autors, 9.12.2026: echte Fahrradbilder, Knopf
 * „Absteigen“/„Aufsteigen“ neben dem Joystick).
 *
 * Regeln:
 * - Wer das Fahrrad hat (Gegenstand `fahrrad`, Quest riverton.schuppen), fährt draußen, solange er
 *   nicht abgestiegen ist; drinnen geht er immer zu Fuß. Der Wunsch „abgestiegen“ gilt über
 *   Kartenwechsel hinweg: Beim Hinausgehen sitzt er wieder auf dem Rad, wenn er vorher fuhr.
 * - Auf dem Rad gibt es kein Gehen und Rennen: Der kleine Ausschlag des Joysticks fährt langsam
 *   (RAD_LANGSAM), der große schnell (Fahrradtempo der Szenendaten, sonst RAD_SCHNELL). Die
 *   Tretbilder laufen im Verhältnis zum Tempo schneller (radbildzeit).
 * Zustand: zur Laufzeit hier, dazu im Spielstand als Dialogvariable RAD_VARIABLE (kein neues
 * Speicherformat): Wer abgestiegen ist, bleibt es auch nach dem Neuladen (Auftrag 9.12.2026).
 * useWeltladen.ts liest sie beim Aufbau jeder Karte (setzeRadWunsch) und hinterlegt, wie der
 * Knopf sie schreibt (merkeRadSpeicher).
 * Die Szene meldet, ob das Rad auf der Karte gilt (setzeRadVerfuegbar), der Knopf (Radknopf.tsx)
 * liest das über useSyncExternalStore und schaltet den Wunsch um.
 * Abhängigkeiten: keine (reine Regeln, getestet in radfahrt.test.ts).
 */

/** Tempofaktor auf dem Rad beim kleinen Ausschlag (Gehen = 1). */
export const RAD_LANGSAM = 1.5;
/** Tempofaktor auf dem Rad beim großen Ausschlag, wenn die Szene keinen nennt. */
export const RAD_SCHNELL = 2.8;

/** Was der Knopf zeigt: ob es hier ein Rad gibt und ob der Held gerade auf ihm sitzen will. */
export interface Radlage {
  readonly verfuegbar: boolean;
  readonly faehrt: boolean;
  /** Läuft ein Gespräch? Dann geht der Held zu Fuß, und der Knopf ist weg (Radknopf.tsx). */
  readonly gespraech: boolean;
  /** Begleitung ohne Rad (Kurzname, etwa „mutter“): Der Held geht mit ihr zu Fuß; sonst null. */
  readonly ohneRad: string | null;
}

const GRUNDLAGE: Radlage = { verfuegbar: false, faehrt: true, gespraech: false, ohneRad: null };
let lage: Radlage = GRUNDLAGE;
const hoerer = new Set<() => void>();

function setze(neu: Radlage): void {
  const gleich =
    neu.verfuegbar === lage.verfuegbar &&
    neu.faehrt === lage.faehrt &&
    neu.gespraech === lage.gespraech &&
    neu.ohneRad === lage.ohneRad;
  if (gleich) return;
  lage = neu;
  hoerer.forEach((h) => h());
}

/** Die aktuelle Lage (für useSyncExternalStore; gleiche Lage, gleiches Objekt). */
export function radlage(): Radlage {
  return lage;
}

/** Meldet Änderungen der Lage; Ausgabe: Abmelden. */
export function beobachteRad(hoer: () => void): () => void {
  hoerer.add(hoer);
  return () => hoerer.delete(hoer);
}

/** Die Szene meldet beim Aufbau: Gibt es auf dieser Karte ein Rad (draußen, Fahrrad, Radbilder)? */
export function setzeRadVerfuegbar(verfuegbar: boolean): void {
  setze({ ...lage, verfuegbar });
}

/** Dialogvariable im Spielstand: true, solange der Held abgestiegen ist. */
export const RAD_VARIABLE = "radAbgestiegen";

/** Wie der Wunsch in den Spielstand kommt (useWeltladen.ts), null außerhalb der Oberwelt. */
let speicher: ((abgestiegen: boolean) => void) | null = null;

/** Hinterlegt, wie der Knopf den Wunsch in den Spielstand schreibt. */
export function merkeRadSpeicher(schreibe: ((abgestiegen: boolean) => void) | null): void {
  speicher = schreibe;
}

/**
 * Der Wunsch aus dem Spielstand beim Aufbau einer Karte. Beispiel: { radAbgestiegen: true } →
 * der Held geht zu Fuß, bis er wieder aufsteigt.
 */
export function setzeRadWunsch(variablen: Readonly<Record<string, unknown>>): void {
  setze({ ...lage, faehrt: variablen[RAD_VARIABLE] !== true });
}

/**
 * Die Begleiter der Karte (gefolgeschicht.ts): Ist jemand ohne Radbogen dabei, bleibt das Rad
 * stehen (Befund des Autors 12.12.2026: Mama lief, Held und Juno fuhren). Eingaben: Kurznamen der
 * Begleiter und die mit Rad. Beispiel: (["juno", "mutter"], ["juno"]) → zu Fuß wegen „mutter“.
 */
export function setzeBegleiterRaeder(
  begleiter: readonly string[],
  mitRad: readonly string[],
): void {
  setze({ ...lage, ohneRad: begleiter.find((n) => !mitRad.includes(n)) ?? null });
}

/** Der Knopf: absteigen, wenn er fährt, sonst aufsteigen, und im Spielstand merken. */
export function wechsleRad(): void {
  if (!lage.verfuegbar || lage.ohneRad) return;
  setze({ ...lage, faehrt: !lage.faehrt });
  speicher?.(!lage.faehrt);
}

/**
 * Der Kern meldet Anfang und Ende eines Gesprächs (kern.ts, dialogOffen). Der Wunsch im Spielstand
 * bleibt: Nach dem Gespräch sitzt der Held wieder auf, wenn er vorher fuhr.
 * Warum: Auf dem Rad standen Held und Juno die ganze Abschiedsszene an der Arena-Treppe, Juno „auf
 * Zehenspitzen“ auf der Glasbrücke, mit Rad auf einem Baumstamm am Lagerfeuer.
 */
export function setzeRadImGespraech(offen: boolean): void {
  setze({ ...lage, gespraech: offen });
}

/** Ist der Held nur wegen eines Gesprächs abgestiegen? (heldbild.ts: sofort, ohne Animation) */
export function radImGespraech(): boolean {
  return lage.gespraech && lage.verfuegbar && lage.faehrt && !lage.ohneRad;
}

/** Soll der Held jetzt auf dem Rad sitzen? (verfügbar, nicht abgestiegen, kein Gespräch) */
export function sollFahren(): boolean {
  return lage.verfuegbar && lage.faehrt && !lage.gespraech && !lage.ohneRad;
}

/** Für Tests: Grundzustand (kein Rad, aufgestiegen). */
export function vergissRad(): void {
  lage = GRUNDLAGE;
  hoerer.clear();
  speicher = null;
}

/**
 * Tempofaktor auf dem Rad. Beispiel: kleiner Ausschlag → 1,3; großer mit Fahrradtempo 2 → 2.
 * Sonderfall: ohne Fahrradtempo der Szene gilt RAD_SCHNELL.
 */
export function radfaktor(schnell: boolean, fahrradtempo?: number): number {
  return schnell ? (fahrradtempo ?? RAD_SCHNELL) : RAD_LANGSAM;
}

/**
 * Zeitmaß der Tretbilder zum Tempo: 1 beim langsamen Fahren, darüber im Verhältnis schneller,
 * nie unter einem Viertel (ein Begleiter, der gerade aufholt oder anhält, tritt nicht still).
 * Beispiel: Faktor 1,3 → 1; Faktor 2 → etwa 1,54.
 */
export function radbildzeit(faktor: number): number {
  const MINDESTENS = 0.25;
  return Math.max(MINDESTENS, faktor / RAD_LANGSAM);
}

/**
 * Nach einer Fahrt kommt der Held zu Fuß an (Wunsch des Autors, 11.12.2026): Er steigt nicht mit
 * dem Rad aus dem Zug. Gilt für Übergänge mit `fahrzeug` (Zug, Bus, Fähre, Boot), reise() im
 * Dialog und die Schnellreise. Das Rad steht danach wie gewohnt bereit (Knopf „Aufsteigen“).
 * Ausgabe: die Dialogvariablen mit RAD_VARIABLE = true. Beispiel: Wüstenzug Port Delacroix →
 * Canyonbahnhof, vorher auf dem Rad → am Bahnsteig zu Fuß.
 */
export function zuFussNachDerFahrt(
  variablen: Readonly<Record<string, string | number | boolean>>,
): Record<string, string | number | boolean> {
  return { ...variablen, [RAD_VARIABLE]: true };
}
