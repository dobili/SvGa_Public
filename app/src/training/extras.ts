/**
 * Freischaltbare Extras (Gamifizierung P7, Entscheidung E8): die Liste der Extras und ihre
 * Freischaltregeln.
 *
 * Rolle im Gesamtbild: Etwas zum Vorzeigen, das man nur durch Lernen bekommt. Alles, was es schon
 * gab, bleibt frei; freischaltbar ist nur Neues. Jedes Extra steht als eine Zeile in `EXTRAS`
 * (Kennung, Art, Wert, Bedingung, Bild); spätere Pakete (Titel und Zubehör aus der Meisterschaft
 * P3) tragen eine Zeile ein, neue Arten eine Zeile in `EXTRAARTEN` und, falls nötig, eine neue
 * Bedingungsart in `PRUEFUNGEN`. Die Freischaltung wird nur abgeleitet (Stufe, Orden,
 * Meisterschaft P3), nichts wird gespeichert. Grundsatz „nie wegnehmen“: Ein schon gewähltes
 * Extra bleibt gewählt, auch wenn seine Bedingung (etwa nach dem Laden einer Sicherung) nicht
 * erfüllt ist.
 * Die Oberfläche (Profilkarte „Dein Aussehen“, seit 7.11.2026 die einzige Wahl von Brett und
 * Figuren) liest diese Datei über ui/komponenten/extras/. Seit 4.12.2026 stehen Typen und Listen
 * in eigenen Dateien (extratypen.ts, extraliste.ts, extraliste-spiel.ts); diese Datei reicht die
 * Typen weiter und hält die Regeln.
 * Abhängigkeiten: extratypen.ts, extraliste.ts, extraliste-spiel.ts, meisterschaftsstand.ts.
 */
import { APP_EXTRAS } from "./extraliste";
import { SPIEL_EXTRAS } from "./extraliste-spiel";
import {
  LIGEN,
  SPIELBEDINGUNGEN,
  type Bedingung,
  type Extra,
  type Extraart,
  type Extralage,
  type Liga,
} from "./extratypen";
import { zaehleThemen } from "./meisterschaftsstand";

export {
  EXTRAARTEN,
  LIGEN,
  ORDENGRUPPEN,
  SPIELBEDINGUNGEN,
  type Bedingung,
  type Extra,
  type Extraart,
  type Extralage,
  type Liga,
  type Ordengruppe,
  type Spielmerkmale,
} from "./extratypen";

/**
 * Alle Extras: erst die der App (extraliste.ts), dann die des Schach-Abenteuers
 * (extraliste-spiel.ts). Seit 4.12.2026 in zwei Listen, weil es viele mehr wurden.
 */
export const EXTRAS: readonly Extra[] = [...APP_EXTRAS, ...SPIEL_EXTRAS];
/** Kennung eines Extras (Schlüssel der Texte „extras.name.<kennung>“). */
export type Extrakennung = string;

/**
 * Die Clubnadeln des Abenteuers als Dialogvariablen (eine je Club, Wert über 0: Nadel verdient).
 * Ortsnamen englisch (RO53.6).
 */
export const NADELVARIABLEN = [
  "nadelMapleFalls",
  "nadelCedarCreek",
  "nadelRiverton",
  "nadelIronwood",
  "nadelPortDelacroix",
  "nadelDesertSprings",
  "nadelSiliconBay",
  "nadelSummitCity",
] as const;

/** Ist eine Dialogvariable gesetzt? true, eine Zahl über 0 oder ein nicht leerer Text. */
function gesetzt(wert: number | string | boolean | undefined): boolean {
  if (typeof wert === "number") return wert > 0;
  return wert === true || (typeof wert === "string" && wert.length > 0);
}

/** Zahl der verdienten Clubnadeln. Beispiel: nadelRiverton 2, nadelIronwood 0 → 1. */
export function zaehleNadeln(lage: Extralage): number {
  const variablen = lage.spiel?.variablen ?? {};
  return NADELVARIABLEN.filter((n) => gesetzt(variablen[n])).length;
}

/** Rang einer Liga (bronze 1 … gold 3), ohne Liga 0. */
export function ligarang(liga: Liga | null | undefined): number {
  return liga ? LIGEN.indexOf(liga) + 1 : 0;
}

/** Je Bedingungsart eine Prüfung; eine neue Art (etwa Meisterschaft) bekommt hier eine Zeile. */
const PRUEFUNGEN: {
  readonly [A in Bedingung["art"]]: (
    bedingung: Extract<Bedingung, { art: A }>,
    lage: Extralage,
  ) => boolean;
} = {
  stufe: (b, lage) => lage.stufe >= b.ab,
  orden: (b, lage) => lage.volleOrdengruppen.has(b.gruppe),
  meisterschaft: (b, lage) => zaehleThemen(lage.themenstufen, b.stufe, b.praefix) >= b.anzahl,
  abzeichen: (b, lage) => lage.abzeichen?.has(b.kennung) ?? false,
  kapiteltests: (b, lage) => (lage.kapiteltests ?? 0) >= b.anzahl,
  abenteuer: (b, lage) => b.funde.every((f) => lage.abenteuerfunde.has(f)),
  akt: (b, lage) => (lage.spiel?.akt ?? 0) >= b.ab,
  liga: (b, lage) => ligarang(lage.spiel?.liga) >= ligarang(b.stufe),
  dialog: (b, lage) => gesetzt(lage.spiel?.variablen[b.variable]),
  nadeln: (b, lage) => zaehleNadeln(lage) >= b.anzahl,
};

/**
 * Ist die Bedingung erfüllt? Beispiel: { art: "stufe", ab: 3 } bei Stufe 4 → true.
 */
export function bedingungErfuellt(bedingung: Bedingung, lage: Extralage): boolean {
  // Die Prüfung gehört zur Art der Bedingung (PRUEFUNGEN ist danach getippt).
  const pruefe = PRUEFUNGEN[bedingung.art] as (b: Bedingung, l: Extralage) => boolean;
  return pruefe(bedingung, lage);
}

/**
 * Die Extras, die die App zeigt: alle, außer denen des Schach-Abenteuers, solange es keinen
 * Spielstand gibt (alle Bedingungsarten aus SPIELBEDINGUNGEN). Beispiel: ohne Spielstand fehlt
 * das Brett „Riverton-Pavillon“, auch im Zähler.
 */
export function sichtbareExtras(lage: Extralage, extras: readonly Extra[] = EXTRAS): readonly Extra[] {
  return lage.abenteuerAktiv
    ? extras
    : extras.filter((e) => !SPIELBEDINGUNGEN.has(e.bedingung.art));
}

/** Die Kennungen aller freien Extras. Beispiel: Stufe 3 → Konfetti und Rahmen Bronze. */
export function freieExtras(
  lage: Extralage,
  extras: readonly Extra[] = EXTRAS,
): ReadonlySet<string> {
  return new Set(extras.filter((e) => bedingungErfuellt(e.bedingung, lage)).map((e) => e.kennung));
}

/** Das Extra zu einem Wert einer Art; undefined, wenn der Wert immer frei ist (etwa „holz“). */
export function extraZu(
  art: Extraart,
  wert: string,
  extras: readonly Extra[] = EXTRAS,
): Extra | undefined {
  return extras.find((e) => e.art === art && e.wert === wert);
}

/** Die Extras einer Art in der Reihenfolge der Liste. Beispiel: „rahmen“ → Bronze, Silber, Gold. */
export function extrasDerArt(art: Extraart, extras: readonly Extra[] = EXTRAS): readonly Extra[] {
  return extras.filter((e) => e.art === art);
}

/**
 * Das sperrende Extra zu einem Wert, sonst undefined. Frei sind alle Werte ohne Extra, alle
 * Extras mit erfüllter Bedingung und der gerade gewählte Wert (nie wegnehmen, E8).
 * Beispiel: Figurensatz „gold“ bei Stufe 4, gewählt ist „buch“ → das Extra „figuren-gold“.
 */
export function sperre(
  art: Extraart,
  wert: string,
  gewaehlt: string,
  lage: Extralage,
  extras: readonly Extra[] = EXTRAS,
): Extra | undefined {
  if (wert === gewaehlt) return undefined;
  const extra = extraZu(art, wert, extras);
  return extra && !bedingungErfuellt(extra.bedingung, lage) ? extra : undefined;
}
