/**
 * Rekordtafel (Gamifizierung P5): Rekorde prüfen und schreiben, nur echte Verbesserungen zählen.
 *
 * Rolle im Gesamtbild: Wettbewerb mit sich selbst statt Bestenliste (Vorrecherche
 * docs/nebenchat/gamifizierung.md, P5). Welche Rekorde es gibt, steht als Liste in
 * training/rekordarten.ts; ein späterer Trainer trägt dort eine Zeile ein und meldet seinen Wert mit
 * pruefeRekorde(daten, { quelle: "<seine Quelle>", wert }, jetzt). Gespeichert wird im Feld
 * „rekorde“ (Wert und Datum der letzten Verbesserung), das erste Datum zusätzlich in „verdient“
 * als „rekord:<kennung>“ (speicher/verdient.ts). Reine Funktionen.
 * Abhängigkeiten: speicher/format.ts (Typen), speicher/verdient.ts, app/stapel.ts (Typ Ansicht).
 */
import type { Ansicht } from "../app/stapel";
import type { Nutzerdaten } from "../speicher/format";
import type { Rekord } from "../speicher/gamifizierung";
import { mitVerdient } from "../speicher/verdient";
import { tagesschluessel } from "./kurzplaene";

/**
 * Anlass einer Prüfung: eine Quelle und, wenn die Quelle den Wert selbst kennt, der Wert.
 * Beispiele: { quelle: "zeitrunde", wert: 14 } nach der Zeitrunde; { quelle: "runde" } am Ende
 * jeder Trainerrunde; { quelle: "partie" } nach dem Partieende.
 */
export interface Rekordanlass {
  readonly quelle: string;
  readonly wert?: number;
}

/** Quelle, die alle Rekordarten mit Wert aus den Nutzerdaten prüft (Rekordtafel beim Öffnen). */
export const ALLE_QUELLEN = "alle";

/** Eine Art von Rekord. Größer ist immer besser. */
export interface Rekordart {
  /** Schlüssel im Feld „rekorde“ und der Texte „rekorde.art.<k>“ und „rekorde.wert.<k>“. */
  readonly kennung: string;
  /** Anlässe, bei denen der Rekord geprüft wird (etwa „runde“, „partie“, „zeitrunde“). */
  readonly quellen: readonly string[];
  /** Wert aus den Nutzerdaten; fehlt er, bringt der Anlass den Wert mit. */
  readonly ausDaten?: (daten: Nutzerdaten) => number | null;
  /** Wohin der Knopf „Versuchen“ führt; null ohne Knopf. */
  readonly versuchen: Ansicht | null;
  /**
   * Nur einmal am Tag melden: Ein Tageswert (etwa „Richtige Trainerantworten an einem Tag“)
   * steigt mit jeder Runde; gemeldet wird nur das erste Überholen am Tag, danach wächst der Wert
   * still weiter (Selbstprüfung N2141, 6.12.2026: sonst meldete jede Runde einen Rekord).
   */
  readonly einmalAmTag?: boolean;
}

/** Ein neuer Rekord: vorher null, wenn es noch keinen Wert gab. */
export interface Verbesserung {
  readonly kennung: string;
  readonly wert: number;
  readonly vorher: number | null;
}

/**
 * Der Wert einer Rekordart bei diesem Anlass, oder null, wenn sie nicht geprüft wird.
 * Beispiel: Art „taktikZeit“ (Quelle „zeitrunde“), Anlass { quelle: "zeitrunde", wert: 14 } → 14.
 * Sonderfall: Anlass „alle“ prüft nur Arten mit Wert aus den Nutzerdaten.
 */
export function rekordwert(
  art: Rekordart,
  daten: Nutzerdaten,
  anlass: Rekordanlass,
): number | null {
  const alle = anlass.quelle === ALLE_QUELLEN;
  if (!alle && !art.quellen.includes(anlass.quelle)) return null;
  if (art.ausDaten) return art.ausDaten(daten);
  return alle ? null : (anlass.wert ?? null);
}

/** Wurde der Rekord dieser Art heute schon gemeldet (nur Arten mit „einmalAmTag“)? */
function heuteGemeldet(art: Rekordart, alt: Rekord | undefined, jetzt: Date): boolean {
  if (art.einmalAmTag !== true || alt === undefined) return false;
  return tagesschluessel(new Date(alt.datum)) === tagesschluessel(jetzt);
}

/**
 * Prüft die Rekordarten und schreibt jede echte Verbesserung mit Datum.
 *
 * Warum: Nur ein größerer Wert ist ein Rekord (gleich viel ist keiner); 0 ist nie ein Rekord.
 * Eingaben: Daten, Anlass, Zeitpunkt, Liste der Arten. Ausgabe: neue Daten (dieselben, wenn nichts
 * neu ist; der Speicher schreibt dann nichts) und die Verbesserungen in der Reihenfolge der Liste.
 * Beispiel: Rekord taktikZeit 11, Zeitrunde mit 14 → Rekord 14 heute, Verbesserung { 14, vorher 11 }.
 * Sonderfall: Eine Art mit „einmalAmTag“, deren Rekord heute schon gemeldet wurde, wächst still
 * (Wert und Datum neu, „vorher“ bleibt der Stand vor heute, keine Verbesserung in „neue“).
 */
export function pruefeRekorde(
  daten: Nutzerdaten,
  anlass: Rekordanlass,
  jetzt: Date,
  arten: readonly Rekordart[],
): { readonly daten: Nutzerdaten; readonly neue: readonly Verbesserung[] } {
  const neue: Verbesserung[] = [];
  const still: Verbesserung[] = [];
  for (const art of arten) {
    const wert = rekordwert(art, daten, anlass);
    const alt = daten.rekorde[art.kennung];
    const vorher = alt?.wert ?? null;
    if (wert === null || !Number.isFinite(wert) || wert <= (vorher ?? 0)) continue;
    if (alt !== undefined && heuteGemeldet(art, alt, jetzt))
      still.push({ kennung: art.kennung, wert, vorher: alt.vorher ?? null });
    else neue.push({ kennung: art.kennung, wert, vorher });
  }
  if (neue.length === 0 && still.length === 0) return { daten, neue };
  const datum = jetzt.toISOString();
  const rekorde = { ...daten.rekorde };
  for (const { kennung, wert, vorher } of [...neue, ...still])
    rekorde[kennung] = vorher === null ? { wert, datum } : { wert, datum, vorher };
  const schluessel = neue.map((v) => `rekord:${v.kennung}`);
  return { daten: mitVerdient({ ...daten, rekorde }, schluessel, jetzt), neue };
}
