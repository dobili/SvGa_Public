/**
 * Gemerkte Lage der Figuren, die ein Gespräch versetzt hat (`#stelle`, `#gehe`), je Karte.
 *
 * Warum (Spieler-Durchläufe Akt 3 und 4, 9.12.2026, S5 Punkt 5): Nach einer Partie baut die App
 * die Karte neu auf; Figuren standen dann wieder auf dem Platz der Szene. Mama stand nach dem
 * Clubkampf in der Hütte neben dem Sessel statt darin, Victor fehlte nach der Fernpartie im Saloon
 * ganz (er wartete wieder unsichtbar in der Tür, orte.json `auftritt.wartet`). Die Lage lebt im
 * Speicher, solange die App offen ist und der Held die Karte nicht verlässt; nach dem Neuladen
 * gilt wieder die Szene (kein Speicherformat).
 *
 * Rolle im Gesamtbild: reiner Speicher; useBuehne.ts merkt am Ende eines Gesprächs, was sich
 * bewegt hat, figurlagenschicht.ts stellt es nach dem Aufbau der Karte wieder hin.
 * Abhängigkeiten: gefuehrterweg.ts (nur Typen).
 */
import type { Stellauftrag } from "./gefuehrterweg";

/** Karte → Figur → letzte Lage. */
const lagen = new Map<string, Map<string, Stellauftrag>>();

/**
 * Merkt die Lage einer Figur auf einer Karte (überschreibt die alte).
 * Beispiel: summitCity.huette, mutterHuette auf 6,6 sitzend nach rechts.
 */
export function merkeLage(karte: string, lage: Stellauftrag): void {
  const jeKarte = lagen.get(karte) ?? new Map<string, Stellauftrag>();
  jeKarte.set(lage.wer, lage);
  lagen.set(karte, jeKarte);
}

/** Vergisst eine Figur (sie ist gegangen; beim Neuaufbau gilt wieder die Szene). */
export function vergissLage(karte: string, wer: string): void {
  lagen.get(karte)?.delete(wer);
}

/** Die gemerkten Lagen einer Karte, in der Reihenfolge des Merkens. */
export function lagenAuf(karte: string): readonly Stellauftrag[] {
  return [...(lagen.get(karte)?.values() ?? [])];
}

/**
 * Behält nur die Lagen dieser Karte: Wer die Karte verlässt, findet bei der Rückkehr die Szene
 * (die Geschichte ist weitergegangen). Beispiel: Wechsel von summitCity.huette nach
 * summitCity.aussen → die Lagen der Hütte sind vergessen.
 */
export function behalteNurKarte(karte: string): void {
  for (const andere of [...lagen.keys()]) if (andere !== karte) lagen.delete(andere);
}
