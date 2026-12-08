/**
 * Zielpfeil zu Aufgaben in einer Erinnerung: Liegt das Ziel in einem Ort der Art „erinnerung“
 * (London, die Siedlung) und steht der Held nicht dort, zeigt der Pfeil auf den Einstieg in die
 * Erinnerung statt ins Leere.
 *
 * Warum (Befund des Autors, 8.12.2026): „Mit Ambrose die Züge im Kaffeehaus erraten“ verfolgt, und
 * kein Pfeil erschien. Das Ziel ist der Schachtisch in erinnerungLondon.kaffeehaus; in eine
 * Erinnerung führt aber kein Weg, nur ein Gespräch (die große Uhr in der Bahnhofshalle von
 * Riverton) oder ein Übergang mit Dialog (die Treppe im Laden von Ghost Town). Die Wegsuche
 * (useZielhinweis.ts) fand deshalb von keiner Karte außerhalb einen Ausgang.
 * Reihenfolge des Einstiegs: ein Übergang aus einem anderen Ort in die Erinnerung, sonst der Start
 * der Quest, wenn er ein Auslöser auf einer Karte ist (Quest „riverton.flashbackLondon“ beginnt an
 * der großen Uhr), sonst kein Ersatz.
 * Rolle im Gesamtbild: useZielhinweis.ts (zielfeld) und der Dauertest tests/durchlauf/zielpfeil.test.ts.
 * Abhängigkeiten: daten/laden.ts, zielsuche.ts (nur Typen).
 */
import { findeKarte, type Questdaten, type Spieldaten } from "../daten/laden";
import type { Zielangabe } from "./zielsuche";

/** Art eines Ortes, in den man nur über ein Gespräch oder einen besonderen Übergang kommt. */
const ERINNERUNG = "erinnerung";

/** Der Ort einer Zielangabe (Feld `ort` oder Ort ihrer Karte), sonst undefined. */
function zielort(angabe: Zielangabe, daten: Spieldaten): string | undefined {
  return angabe.ort ?? (angabe.karte ? findeKarte(daten, angabe.karte)?.ort.kennung : undefined);
}

/** Ein Übergang aus einem anderen Ort in den Ort `ort`, als Zielangabe, sonst null. */
function uebergangHinein(ort: string, daten: Spieldaten): Zielangabe | null {
  for (const fremd of daten.orte) {
    if (fremd.kennung === ort || fremd.art === ERINNERUNG) continue;
    for (const a of fremd.ausloeser) {
      if (a.art !== "uebergang" || !a.ziel) continue;
      if (findeKarte(daten, a.ziel.karte)?.ort.kennung !== ort) continue;
      return { karte: a.karte ?? fremd.karten[0]?.kennung ?? "", objekt: a.name };
    }
  }
  return null;
}

/**
 * Der Einstieg in eine Erinnerung für eine Quest, deren Ziel dort liegt, oder null.
 * Beispiel: Quest „riverton.flashbackLondon“, Ziel im Kaffeehaus der Erinnerung London →
 * { karte: „riverton.bahnhofshalle“, objekt: „grosseUhr“ }.
 */
export function erinnerungseinstieg(
  quest: Questdaten | undefined,
  ort: string,
  daten: Spieldaten,
): Zielangabe | null {
  const uebergang = uebergangHinein(ort, daten);
  if (uebergang) return uebergang;
  const start = quest?.start;
  if (start?.art === "ort" && findeKarte(daten, start.karte)?.ort.kennung !== ort) {
    return { karte: start.karte, ...(start.ausloeser ? { objekt: start.ausloeser } : {}) };
  }
  return null;
}

/**
 * Die Zielangabe, auf die der Pfeil vom Ort `ortDesHelden` aus zeigen soll: die Angabe selbst, oder
 * der Einstieg (erinnerungseinstieg), wenn sie in einer Erinnerung liegt und der Held woanders ist.
 * Beispiel: Held in Riverton, Ziel Schachtisch im Kaffeehaus → große Uhr; Held schon in London →
 * Schachtisch. Sonderfall: kein Einstieg bekannt → die Angabe selbst (der Pfeil zeigt wie bisher).
 */
export function zielVonHier(
  angabe: Zielangabe,
  quest: Questdaten | undefined,
  ortDesHelden: string,
  daten: Spieldaten,
): Zielangabe {
  const ort = zielort(angabe, daten);
  if (!ort || ort === ortDesHelden) return angabe;
  if (daten.orte.find((o) => o.kennung === ort)?.art !== ERINNERUNG) return angabe;
  return erinnerungseinstieg(quest, ort, daten) ?? angabe;
}
