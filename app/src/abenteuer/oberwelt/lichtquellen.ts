/**
 * Lichtquellen dunkler Karten: Grubenlampen, Laternen, Kerzen, Feuer und einfallendes Tageslicht
 * geben einen weichen warmen Lichtkreis (Befund der Sichtprüfung, 30.11.2026: In den Stollen der
 * Goldmine und des Steinbruchs war außer um den Helden alles schwarz, obwohl Grubenlampen
 * gezeichnet sind).
 *
 * Erkennung: die Art im Katalog (`art`: lampe, laterne, stehlampe, kerze, feuer, kamin, licht).
 * Der Katalog kann ein Möbel mit `leuchtet` ausdrücklich markieren (true) oder ausnehmen (false,
 * etwa „ccBankerlampeAus“, eine ausgeschaltete Lampe).
 * Halbmesser je Art in Feldern; die Grubenlampe leuchtet 3,5 Felder weit, so sieht man den Gang
 * in Abschnitten, dazwischen bleibt es dunkel. Höchstens MEHR_NICHT Lichtkreise je Karte, damit
 * das Handy nicht zu viel zeichnet; dicht beieinander hängende Lampen zählen als eine.
 * Rolle im Gesamtbild: reine Logik für lichtkarte.ts (Zeichnen) und szene.ts; getestet in
 * lichtquellen.test.ts. Abhängigkeiten: moebel.ts (nur der Typ).
 * Beispiel: Grubenlampe 16 × 32 Pixel auf (312, 168) → Licht bei (320, 184), 3,5 Felder.
 */
import type { Moebelangabe } from "./moebel";

/** Ein Lichtkreis in Kartenpixeln. */
export interface Lichtquelle {
  readonly x: number;
  readonly y: number;
  /** Halbmesser in Pixeln. */
  readonly halbmesser: number;
}

/** Was von einem Möbel gebraucht wird (Lage und Katalogangabe). */
export interface Leuchtmoebel {
  readonly x: number;
  readonly y: number;
  readonly angabe: Pick<Moebelangabe, "art" | "breite" | "hoehe"> & { readonly leuchtet?: boolean };
}

/** Halbmesser je Art in Feldern. */
const HALBMESSER_JE_ART: Readonly<Record<string, number>> = {
  lampe: 3.5,
  laterne: 3.5,
  stehlampe: 3,
  kerze: 2,
  feuer: 4.5,
  kamin: 4,
  licht: 3,
};
/** Halbmesser eines Möbels, das der Katalog mit `leuchtet: true` markiert, ohne bekannte Art. */
const HALBMESSER_MARKIERT = 3;
/** Höchstens so viele Lichtkreise je Karte (Leistung auf dem Handy). */
export const MEHR_NICHT = 16;
/** Lampen näher als so viele Felder zueinander werden zu einem Licht. */
const ZUSAMMEN_FELDER = 1;

/**
 * Halbmesser des Lichts eines Möbels in Feldern, null für kein Licht.
 * Beispiel: { art: "lampe" } → 3,5; { art: "lampe", leuchtet: false } → null; { art: "tisch" } → null.
 */
export function leuchtweite(angabe: Leuchtmoebel["angabe"]): number | null {
  if (angabe.leuchtet === false) return null;
  const nachArt = angabe.art ? HALBMESSER_JE_ART[angabe.art] : undefined;
  if (nachArt !== undefined) return nachArt;
  return angabe.leuchtet === true ? HALBMESSER_MARKIERT : null;
}

/**
 * Die Lichtquellen einer Karte: Mitte des Möbelbildes, Halbmesser nach Art. Lampen dicht
 * beieinander zählen einmal (die größere Weite gilt), höchstens MEHR_NICHT.
 * Sonderfälle: keine leuchtenden Möbel → leere Liste.
 */
export function lichtquellenAus(
  moebel: readonly Leuchtmoebel[],
  kachel: number,
): readonly Lichtquelle[] {
  const liste: Lichtquelle[] = [];
  for (const m of moebel) {
    const weite = leuchtweite(m.angabe);
    if (weite === null) continue;
    const licht = {
      x: m.x + m.angabe.breite / 2,
      y: m.y + m.angabe.hoehe / 2,
      halbmesser: weite * kachel,
    };
    const nah = liste.findIndex(
      (l) => Math.hypot(l.x - licht.x, l.y - licht.y) < ZUSAMMEN_FELDER * kachel,
    );
    const vorher = nah >= 0 ? liste[nah] : undefined;
    if (vorher === undefined) liste.push(licht);
    else if (vorher.halbmesser < licht.halbmesser) liste[nah] = licht;
  }
  return liste.slice(0, MEHR_NICHT);
}
