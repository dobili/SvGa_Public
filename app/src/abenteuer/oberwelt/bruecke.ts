/**
 * Fahrzeuge unter Brücken (Frage von S1, 12.12.2026: Autobahn senkrecht unter der Glasbrücke auf
 * weg-ironwood-silicon-glasbruecke). Ohne eigene Regel lägen Fahrzeuge nach ihrer Radlinie über
 * dem Deck und fuhren sichtbar über die Brücke.
 *
 * Regel: Fährt ein Wagen unter einem Möbel mit Katalogart „bruecke“ durch und berührt sein Bild noch
 * dessen Bildfläche (ein Feld rundum dazu), wird es knapp unter der Oberkante dieser Fläche
 * gezeichnet: unter Deck, Geländer und allem, was auf der Brücke steht (deren Fuß liegt tiefer im
 * Bild), über dem Boden; höher als seine eigene Tiefe wird es dabei nie (tiefeUnterBrueckeBild).
 * Bis 22.12.2026 zählte nur sein Tiefenpunkt: Fuhr ein Wagen unten heraus, sprang er von 143 auf
 * 286 über Deck und Held (200), obwohl sein Bild noch auf dem Deck lag (Hinweis des Verifizierers, Glasbrücke).
 * Rolle im Gesamtbild: reine Regel für verkehrsschicht.ts.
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

/** Zeichentiefe unter der Brücke an einem Punkt (x, Tiefe), oder null außerhalb jeder Brücke. */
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

/**
 * Zeichentiefe eines Wagenbilds unter der Brücke, oder null, wenn der Wagen unter keiner Brücke ist.
 * Zwei Fälle: Sein Tiefenpunkt liegt in der Fläche (tiefeUnterBruecke), oder er fährt unter dem
 * Deck durch, also liegt seine Mitte in x zwischen den Enden der Brücke (ohne das Feld Rand), und
 * sein Bild berührt die Fläche noch. Wer nur daneben hält, behält seine Tiefe: Der Bus an der
 * Haltestelle in Ironwood (Mitte x 200) ragt mit dem Bild in die Fläche der Kanalbrücke (bis x 176);
 * er rutschte unter das Deck, und ein Held hinter ihm lag vor ihm (Verifizierer 22.12.2026, teil25).
 * Eingaben: Flächen, Bildrechteck in Kartenpixeln, eigene Tiefe, Kachelgröße (Rand der Flächen).
 * Nie höher als die eigene Tiefe: Wer nördlich der Brücke fährt und die Fläche nur streift, rückt
 * nicht vor Figuren dort.
 * Beispiel: Wagen nach Süden, Bild y 240 bis 300 (Punkt 286), Fläche bis 270, Oberkante 144 → 143.
 */
export function tiefeUnterBrueckeBild(
  flaechen: readonly Brueckenflaeche[],
  bild: Brueckenflaeche,
  eigen: number,
  kachel: number,
): number | null {
  const mitte = (bild.links + bild.rechts) / 2;
  const treffer = flaechen.filter((f) => {
    if (tiefeUnterBruecke([f], mitte, eigen) !== null) return true;
    const darunter = mitte >= f.links + kachel && mitte <= f.rechts - kachel;
    return darunter && bild.oben <= f.unten && bild.unten >= f.oben;
  });
  if (treffer.length === 0) return null;
  return Math.min(eigen, Math.min(...treffer.map((f) => f.oben)) - 1);
}

/** Ein Wagenbild, wie die Brückenregel es braucht (Phaser-Bild oder Nachbau im Test). */
interface Wagenbild {
  readonly depth: number;
  getBounds(): Readonly<Record<"left" | "right" | "top" | "bottom", number>>;
  setDepth(tiefe: number): unknown;
}

/** Legt jedes Wagenbild, das unter einer Brücke durchfährt, unter Deck und Aufbauten. */
export function legeUnterBruecken(
  bilder: readonly Wagenbild[],
  flaechen: readonly Brueckenflaeche[],
  kachel: number,
): void {
  if (flaechen.length === 0) return;
  for (const b of bilder) {
    const r = b.getBounds();
    const bild = { links: r.left, oben: r.top, rechts: r.right, unten: r.bottom };
    const tiefe = tiefeUnterBrueckeBild(flaechen, bild, b.depth, kachel);
    if (tiefe !== null) b.setDepth(tiefe);
  }
}
