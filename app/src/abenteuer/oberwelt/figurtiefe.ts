/**
 * Zeichentiefe des Helden gegenüber anderen Figuren, Statisten und Tieren, deren Bild er überlappt.
 *
 * Warum (Befund des Autors, 30.11.2026 abends, Gehweg in Maple Falls): Seit Figuren nur noch ihren
 * Fußstreifen sperren (heldkoerper.ts, FUSSFLAECHE), geht der Held dicht hinter oder vor ihnen
 * vorbei, und die Bilder überlappen sich. Dann muss gelten: Wer weiter unten steht (tiefere
 * Fußlinie), liegt davor. Figuren haben die Tiefe ihres Punkts (figurenaufstellung.ts,
 * belebungsschicht.ts), der Held auch, solange ihn die Regel für Möbel (heldtiefe.ts) nicht über
 * ein Möbel hebt oder unter eines senkt. Hebt sie ihn neben einem Zaun über eine Figur, die vor ihm
 * steht, deckte er sie zu.
 * Regel: Für jede Figur, deren Bild das Bild des Helden schneidet, bleibt seine Tiefe knapp unter
 * ihrer, wenn ihre Tiefe größer ist als sein Punkt (sie steht vor ihm), und knapp darüber, wenn sie
 * kleiner ist (sie steht hinter ihm). Gleiche Tiefe kommt nicht vor: Zwei Fußstreifen von 4 Pixeln
 * auf derselben Höhe stoßen aneinander.
 * Gehobene Stehende (seit 1.12.2026, figurenaufstellung.ts stehtiefe): Eine Figur neben einem Möbel
 * liegt knapp über ihm statt auf ihrem Punkt. Für den Vergleich mit dem Helden zählt dann ihr Punkt
 * (`fuss`): Der Held vor Ada am Marktstand (Punkt 270, Ada 264, gehoben auf 284) liegt vor ihr.
 * Rolle: reine Logik; szene.ts ruft sie jedes Bild nach setzeHeldtiefe. Abhängigkeiten: keine.
 * Beispiel: Held auf y 200 neben einem Zaun auf Tiefe 215 gehoben, Statist darunter auf y 212 →
 * Tiefe 211,99 statt 215,01.
 */

/** So knapp liegt der Held unter oder über einer Figur (wie heldtiefe.ts). */
const KNAPP = 0.01;
/** Datenschlüssel am Sprite: Die Stehende liegt nach der Möbelregel über ihrem Punkt. */
export const GEHOBEN = "gehoben";

/** Ein Rechteck in Weltpixeln. */
export interface Bildflaeche {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/** Eine andere Figur, so weit die Regel sie braucht: Zeichentiefe und Bild. */
export interface Tiefenfigur {
  readonly tiefe: number;
  readonly bild: Bildflaeche;
  /** Punkt (y) einer gehobenen Stehenden; ohne Angabe entscheidet die Tiefe, wer vorn steht. */
  readonly fuss?: number;
}

function schneiden(a: Bildflaeche, b: Bildflaeche): boolean {
  return a.x < b.x + b.breite && b.x < a.x + a.breite && a.y < b.y + b.hoehe && b.y < a.y + a.hoehe;
}

/**
 * Die Tiefe des Helden nach den Figuren, deren Bild er überlappt.
 * Eingaben: Tiefe nach der Möbelregel, Punkt des Helden (y in Weltpixeln), sein Bild, die Figuren.
 * Ausgabe: die Tiefe, falls nötig knapp unter die Figuren vor ihm und über die hinter ihm gerückt.
 * Sonderfall: Widersprechen sich beide Grenzen, gewinnt die Figur vor ihm (sie deckt ihn).
 */
export function tiefeBeiFiguren(
  tiefe: number,
  y: number,
  bild: Bildflaeche,
  figuren: readonly Tiefenfigur[],
): number {
  let unter = Infinity;
  let ueber = -Infinity;
  for (const f of figuren) {
    if (!schneiden(bild, f.bild)) continue;
    if ((f.fuss ?? f.tiefe) > y) unter = Math.min(unter, f.tiefe - KNAPP);
    else ueber = Math.max(ueber, f.tiefe + KNAPP);
  }
  return Math.min(unter, Math.max(ueber, tiefe));
}

/** Was die Regel von einem Sprite der Szene braucht (Phaser, hier ohne Phaser). */
interface Bildquelle {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly visible: boolean;
  getBounds(): { x: number; y: number; width: number; height: number };
  /** Phaser-Daten am Sprite (GEHOBEN); fehlt im Test. */
  getData?(schluessel: string): unknown;
}

/** Ein Objekt der Szene, wie Phaser es in `children.list` führt (Karte, Möbelbilder, Sprites). */
interface Szenenobjekt {
  readonly type?: string;
}

/** So nah (Pixel) muss der Punkt einer Figur an dem des Helden sein, damit sich Bilder schneiden. */
const NAEHE = 48;

function istFigur(o: Szenenobjekt, held: Bildquelle): o is Szenenobjekt & Bildquelle {
  if (o === held || o.type !== "Sprite") return false;
  const s = o as Szenenobjekt & Bildquelle;
  return Math.abs(s.x - held.x) < NAEHE && Math.abs(s.y - held.y) < NAEHE;
}

/**
 * Die anderen Figuren nahe beim Helden als Tiefenfiguren: alle Sprites der Szene außer ihm (Möbel
 * sind Bilder, keine Sprites; Figuren, Statisten, Tiere, Gefolge und Geister sind Sprites), sichtbar
 * und stehend oder sitzend, also mit einer Tiefe höchstens `spanne` Pixel neben ihrem Punkt.
 * Liegende (zwei Kacheln tiefer, über dem Bett) und fliegende Vögel (über allem) folgen eigenen
 * Regeln und zählen nicht. Gehobene Stehende (GEHOBEN) zählen immer, mit ihrem Punkt als `fuss`.
 */
export function andereFiguren(
  held: Bildquelle,
  liste: readonly Szenenobjekt[],
  spanne: number,
): Tiefenfigur[] {
  return liste
    .filter((o) => istFigur(o, held))
    .filter((s) => s.visible && (Math.abs(s.depth - s.y) <= spanne || gehoben(s)))
    .map((s) => {
      const r = s.getBounds();
      const bild = { x: r.x, y: r.y, breite: r.width, hoehe: r.height };
      return gehoben(s) ? { tiefe: s.depth, bild, fuss: s.y } : { tiefe: s.depth, bild };
    });
}

/** Liegt die Figur nach der Möbelregel über ihrem Punkt (figurenaufstellung.ts, stehtiefe)? */
function gehoben(s: Bildquelle): boolean {
  return s.getData?.(GEHOBEN) === true;
}
