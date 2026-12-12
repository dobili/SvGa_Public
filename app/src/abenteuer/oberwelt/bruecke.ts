/**
 * Fahrzeuge unter Brücken (Frage von S1, 12.12.2026: Autobahn senkrecht unter der Glasbrücke auf
 * weg-ironwood-silicon-glasbruecke). Ohne eigene Regel lägen Fahrzeuge nach ihrer Radlinie über
 * dem Deck und fuhren sichtbar über die Brücke.
 *
 * Regel: Liegt die Radlinie eines Fahrzeugs in der Bildfläche eines Möbels mit Katalogart
 * „bruecke“ (ein Feld rundum dazu), wird es knapp unter der Oberkante dieser Fläche gezeichnet: unter
 * Deck, Geländer und allem, was auf der Brücke steht (deren Fuß liegt tiefer im Bild), über dem
 * Boden. Rolle im Gesamtbild: reine Regel für verkehrsschicht.ts.
 * Abhängigkeiten: moebel.ts (Typ).
 * Beispiel: Deck wsgDeck16 auf Reihe 10 bis 15 → Fahrzeug auf Reihe 12 bekommt Tiefe 143 (Oberkante
 * 160 minus ein Feld minus 1), der Held auf dem Deck (Fuß etwa 200) liegt darüber.
 */
import type { Moebel } from "./moebel";

/** Rechteck in Kartenpixeln. */
export interface Brueckenflaeche {
  readonly links: number;
  readonly oben: number;
  readonly rechts: number;
  readonly unten: number;
}

/** Die Flächen aller Brückenbilder der Karte, je ein Feld rundum vergrößert. */
export function brueckenflaechen(moebel: readonly Moebel[], kachel: number): Brueckenflaeche[] {
  return moebel
    .filter((m) => m.angabe.art === "bruecke")
    .map((m) => ({
      links: m.x - kachel,
      oben: m.y - kachel,
      rechts: m.x + m.angabe.breite + kachel,
      unten: m.y + m.angabe.hoehe + kachel,
    }));
}

/** Zeichentiefe unter der Brücke an Punkt (x, Radlinie y), oder null außerhalb jeder Brücke. */
export function tiefeUnterBruecke(
  flaechen: readonly Brueckenflaeche[],
  x: number,
  y: number,
): number | null {
  const treffer = flaechen.filter(
    (f) => x >= f.links && x <= f.rechts && y >= f.oben && y <= f.unten,
  );
  if (treffer.length === 0) return null;
  return Math.min(...treffer.map((f) => f.oben)) - 1;
}
