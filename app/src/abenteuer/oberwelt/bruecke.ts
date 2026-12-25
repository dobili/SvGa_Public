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
 * Seit 25.12.2026 liegt ein Wagen, der quer unter einem Deck durchfährt, auch unter dessen Boden
 * (UNTER_DECK): Der Kartenbau legt flache Decks auf die Bodentiefe 1, die Autos fuhren mit 143 deckend
 * über das Glas (Fund der Prüfrunde).
 * Seit 24.12.2026 trennt sie auch, wer oben und wer unten ist (`decksUeber`, `ohneDecks`): Ein Auto
 * unter der Glasbrücke wartete auf den Helden, der oben auf dem Deck stand, und sperrte ihn dort.
 * Rolle im Gesamtbild: reine Regel für verkehrsschicht.ts.
 * Abhängigkeiten: moebel.ts (Typ).
 * Beispiel: Deck wsgDeck16 auf Reihe 10 bis 15 → Fahrzeug nach Süden auf Reihe 12 bekommt Tiefe 0,5,
 * das Glas (1), Geländer und Held auf dem Deck (Fuß etwa 200) liegen darüber.
 */
import type { Moebel } from "./moebel";
import { BODENTIEFE } from "./zeichentiefe";
import type { Rechteck } from "./fahrzeuggrundriss";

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

/** Die Decks selbst, ohne das Feld rundum, das `brueckenflaechen` dazugibt. */
export function decksVon(flaechen: readonly Brueckenflaeche[], rand: number): Brueckenflaeche[] {
  return flaechen.map((f) => ({
    links: f.links + rand,
    oben: f.oben + rand,
    rechts: f.rechts - rand,
    unten: f.unten - rand,
  }));
}

/** Die Brücken einer Karte: Bildflächen mit einem Feld rundum (Tiefe) und die Decks selbst. */
export interface Bruecken {
  readonly flaechen: readonly Brueckenflaeche[];
  readonly decks: readonly Brueckenflaeche[];
}

/** Liest die Brücken aus den Möbeln der Karte. */
export function brueckenVon(moebel: readonly Moebel[], kachel: number): Bruecken {
  const flaechen = brueckenflaechen(moebel, kachel);
  return { flaechen, decks: decksVon(flaechen, kachel) };
}

/**
 * Die Decks, unter denen jemand mit dieser Fahrtrichtung (Winkel im Bogenmaß) durchfährt: die, die
 * quer zu ihm liegen. Wer längs fährt, fährt auf der Brücke (Bus auf der Stahlbrücke in Ironwood,
 * auf der Holzbrücke im Park von Maple Falls).
 * Beispiel: Autobahn nach Süden, Glasbrücke 256 × 94 → darunter; Bus nach Osten, 160 × 84 → darauf.
 */
export function decksUeber(
  winkel: number,
  decks: readonly Brueckenflaeche[],
): readonly Brueckenflaeche[] {
  if (decks.length === 0) return decks;
  const senkrecht = Math.abs(Math.sin(winkel)) > Math.abs(Math.cos(winkel));
  return decks.filter((d) => d.rechts - d.links >= d.unten - d.oben === senkrecht);
}

/** Liegt die Mitte des Felds auf einem dieser Decks? */
export function feldAufDeck(
  x: number,
  y: number,
  decks: readonly Brueckenflaeche[],
  kachel: number,
): boolean {
  const [px, py] = [(x + 0.5) * kachel, (y + 0.5) * kachel];
  return decks.some((d) => px >= d.links && px <= d.rechts && py >= d.oben && py <= d.unten);
}

/**
 * Was von den Grundrissen eines Fahrzeugs außerhalb der Decks über ihm liegt: Nur dort sperrt es und
 * hält vor jemandem. Je Deck bleiben die Stücke davor und dahinter (Decks reichen quer über die Spur).
 * Beispiel: Wagen y 60 bis 120, Deck y 100 bis 200 → y 60 bis 100.
 */
export function ohneDecks(
  grundrisse: readonly Rechteck[],
  decks: readonly Brueckenflaeche[],
): Rechteck[] {
  return decks.reduce<Rechteck[]>(
    (rest, d) =>
      rest.flatMap((r) => {
        const beruehrt =
          r.x < d.rechts && r.x + r.breite > d.links && r.y < d.unten && r.y + r.hoehe > d.oben;
        if (!beruehrt) return [r];
        const davor = { ...r, hoehe: d.oben - r.y };
        const dahinter = { ...r, y: d.unten, hoehe: r.y + r.hoehe - d.unten };
        return [davor, dahinter].filter((s) => s.hoehe > 0);
      }),
    [...grundrisse],
  );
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

/** Tiefe unter dem Boden eines Decks: über dem Hintergrund (Straße), unter flachen Bildern. */
export const UNTER_DECK = BODENTIEFE / 2;

/** Berührt das Bild diese Fläche? */
const beruehrt = (b: Brueckenflaeche, f: Brueckenflaeche): boolean =>
  b.links < f.rechts && b.rechts > f.links && b.oben < f.unten && b.unten > f.oben;

/**
 * Legt die Wagenbilder eines Fahrzeugs, das unter einer Brücke durchfährt, unter Deck und Aufbauten.
 * Eingaben: Bilder, Brücken der Karte, Kachelgröße, Fahrtrichtung (Winkel). Fährt es quer unter einem
 * Deck durch (`decksUeber`), kommt es ganz darunter (UNTER_DECK), solange sein Bild das Deck berührt;
 * sonst gilt `tiefeUnterBrueckeBild` (der Bus, der auf der Stahlbrücke fährt, bleibt über ihrem Deck).
 */
export function legeUnterBruecken(
  bilder: readonly Wagenbild[],
  { flaechen, decks }: Bruecken,
  kachel: number,
  winkel: number,
): void {
  if (flaechen.length === 0) return;
  const ueber = decksUeber(winkel, decks);
  for (const b of bilder) {
    const r = b.getBounds();
    const bild = { links: r.left, oben: r.top, rechts: r.right, unten: r.bottom };
    const tiefe = tiefeUnterBrueckeBild(flaechen, bild, b.depth, kachel);
    if (tiefe === null) continue;
    b.setDepth(ueber.some((d) => beruehrt(bild, d)) ? UNTER_DECK : tiefe);
  }
}
