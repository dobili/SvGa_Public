/**
 * Rechnung des Zuschnitts für das eigene Profilbild (Wunsch des Autors vom 7.12.2026: hochgeladenes
 * Bild mit Vorschau zuschneiden, skalieren und im Rahmen platzieren).
 *
 * Rolle im Gesamtbild: Der Zuschneider (Zuschneider.tsx) zeigt das Bild in einem quadratischen
 * Fenster mit rundem Rahmen; Schieben und Zoom ergeben eine Lage. Diese Datei rechnet daraus, wo
 * das Bild im Fenster liegt (für die Anzeige) und welches Quadrat des Originals ausgeschnitten wird
 * (für eigenesBild.ts). Reine Funktionen, damit Tests sie ohne Browser prüfen.
 * Grundsatz: Das Bild deckt das Fenster immer ganz; bei Zoom 1 passt die kurze Seite genau hinein.
 * Abhängigkeiten: keine.
 */

/** Kleinster und größter Zoom (1: kurze Seite füllt das Fenster). */
export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;

/** Schieben und Zoom, wie der Leser sie eingestellt hat. `dx`, `dy`: Verschiebung der Bildmitte
 * gegen die Fenstermitte in Bildpunkten des Fensters. */
export interface Lage {
  readonly zoom: number;
  readonly dx: number;
  readonly dy: number;
}

export const ANFANGSLAGE: Lage = { zoom: ZOOM_MIN, dx: 0, dy: 0 };

/** Wo und wie groß das Bild im Fenster liegt (Bildpunkte des Fensters). */
export interface Bildlage {
  readonly links: number;
  readonly oben: number;
  readonly breite: number;
  readonly hoehe: number;
}

/** Quadrat im Original in Bildpunkten des Originals. */
export interface Quadrat {
  readonly x: number;
  readonly y: number;
  readonly seite: number;
}

function begrenze(wert: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, wert));
}

/**
 * Die Lage, begrenzt: Zoom zwischen ZOOM_MIN und ZOOM_MAX, Verschiebung nur so weit, dass kein
 * leerer Rand ins Fenster kommt. Beispiel: Bild 400 × 300, Fenster 300, Zoom 1, dx 200 → dx 50.
 */
export function begrenzteLage(lage: Lage, breite: number, hoehe: number, fenster: number): Lage {
  const zoom = begrenze(lage.zoom, ZOOM_MIN, ZOOM_MAX);
  const massstab = (fenster / Math.min(breite, hoehe)) * zoom;
  const spielX = (breite * massstab - fenster) / 2;
  const spielY = (hoehe * massstab - fenster) / 2;
  return { zoom, dx: begrenze(lage.dx, -spielX, spielX), dy: begrenze(lage.dy, -spielY, spielY) };
}

/**
 * Lage des Bildes im Fenster für die Anzeige. Beispiel: Bild 400 × 300, Fenster 300, Anfangslage →
 * Breite 400, Höhe 300, links −50, oben 0.
 */
export function bildlage(lage: Lage, breite: number, hoehe: number, fenster: number): Bildlage {
  const l = begrenzteLage(lage, breite, hoehe, fenster);
  const massstab = (fenster / Math.min(breite, hoehe)) * l.zoom;
  const b = breite * massstab;
  const h = hoehe * massstab;
  return { links: (fenster - b) / 2 + l.dx, oben: (fenster - h) / 2 + l.dy, breite: b, hoehe: h };
}

/**
 * Das ausgeschnittene Quadrat im Original. Beispiel: Bild 400 × 300, Fenster 300, Anfangslage →
 * x 50, y 0, Seite 300; Zoom 2 → Seite 150 um die Mitte (x 125, y 75).
 */
export function quadratImOriginal(
  lage: Lage,
  breite: number,
  hoehe: number,
  fenster: number,
): Quadrat {
  const b = bildlage(lage, breite, hoehe, fenster);
  const massstab = b.breite / breite;
  // „+ 0“ macht aus −0 eine 0 (am Rand liegt das Bild genau bei 0).
  return { x: -b.links / massstab + 0, y: -b.oben / massstab + 0, seite: fenster / massstab };
}

/**
 * Anfangslage für Fotos im Hochformat: etwas nach unten geschoben, damit das obere Drittel (wo
 * meist das Gesicht ist) in der Mitte liegt. Beispiel: Bild 300 × 400, Fenster 300 → dy 25.
 */
export function anfangslage(breite: number, hoehe: number, fenster: number): Lage {
  if (hoehe <= breite) return ANFANGSLAGE;
  const ANTEIL_NACH_UNTEN = 0.25; // ein Viertel des Spielraums: Gesicht etwas über der Mitte
  const spiel = (hoehe * (fenster / breite) - fenster) / 2;
  return begrenzteLage(
    { zoom: ZOOM_MIN, dx: 0, dy: spiel * 2 * ANTEIL_NACH_UNTEN },
    breite,
    hoehe,
    fenster,
  );
}
