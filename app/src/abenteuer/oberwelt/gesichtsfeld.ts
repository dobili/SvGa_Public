/**
 * Das Feld vor dem Gesicht einer Figur: Dort stellt sich der Held zum Ansprechen hin, wenn es nah ist.
 * Warum (Spieltest Akt 1, 8.12.2026 abends; Empfehlung, gleich umgesetzt am 9.12.2026): Herr Wolff
 * drehte sich zum Helden, der über ihm stand, und man sah im ganzen Gespräch nur seinen Hinterkopf.
 * Stellt sich der Held vor das Gesicht der Figur, sieht man sie von vorn.
 * Regel: Bei Stehenden ist das Gesicht unten (zum Betrachter). Wer sitzt oder hinter einem Tresen
 * steht (das Feld unter ihr ist gesperrt), spricht in ihre eigene Blickrichtung. Das Feld muss frei,
 * nicht belegt und keine Sitzfläche sein, und der Weg dorthin höchstens MAX_UMWEG Schritte lang;
 * sonst bleibt der Held, wo er ist.
 * Rolle im Gesamtbild: reine Regel ohne Phaser für heldplatz.ts (stelleVorsGesicht).
 * Abhängigkeiten: keine.
 */

/** Blickrichtung einer Figur. */
export type Gesichtsrichtung = "oben" | "unten" | "links" | "rechts";

/** Ein Feld der Karte in Kacheln. */
export interface Gesichtsfeld {
  readonly x: number;
  readonly y: number;
}

/**
 * Höchstens so viele Schritte geht der Held zum Gesicht der Figur. Vier reichen genau einmal um
 * eine Figur herum (vom Feld über ihr zum Feld unter ihr); der Hauptchat nannte „etwa 2 Felder“,
 * damit wäre der Fall Wolff (Held über ihm) nicht gelöst.
 */
export const MAX_UMWEG = 4;

const SCHRITT: Readonly<Record<Gesichtsrichtung, Gesichtsfeld>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};

/**
 * Wohin schaut das Gesicht der Figur? Stehend und unten frei: unten. Sitzend oder hinter einem
 * Tresen: ihre Blickrichtung (ohne Angabe unten).
 * Beispiel: Wolff steht, unten frei → "unten"; Hector hinter der Theke (unten gesperrt), Blick
 * "unten" → "unten" (das Feld ist dann gesperrt, der Held bleibt); Okafor sitzt mit Blick "rechts" →
 * "rechts".
 */
export function gesichtsrichtung(
  figur: { readonly sitzt: boolean; readonly blick: Gesichtsrichtung | null },
  untenFrei: boolean,
): Gesichtsrichtung {
  if (!figur.sitzt && untenFrei) return "unten";
  return figur.blick ?? "unten";
}

/**
 * Das Feld, auf das der Held zum Ansprechen geht, oder null (bleiben).
 * Eingaben: Feld der Figur, ihre Gesichtsrichtung, Feld des Helden, frei (begehbar, nicht belegt,
 * keine Sitzfläche), Weglänge vom Helden zu einem Feld (Schritte, null ohne Weg).
 * Beispiel: Wolff (38, 37), Held (38, 36) darüber, ringsum frei → (38, 38) mit 4 Schritten.
 * Sonderfälle: Held steht schon dort → null; Feld nicht frei, kein Weg oder zu weit → null.
 */
export function gesichtsfeld(
  figur: Gesichtsfeld,
  richtung: Gesichtsrichtung,
  held: Gesichtsfeld,
  frei: (x: number, y: number) => boolean,
  schritte: (ziel: Gesichtsfeld) => number | null,
): Gesichtsfeld | null {
  const ziel = { x: figur.x + SCHRITT[richtung].x, y: figur.y + SCHRITT[richtung].y };
  if (ziel.x === held.x && ziel.y === held.y) return null;
  if (!frei(ziel.x, ziel.y)) return null;
  const laenge = schritte(ziel);
  return laenge !== null && laenge <= MAX_UMWEG ? ziel : null;
}
