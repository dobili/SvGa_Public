/**
 * Der Kollisionskörper des Helden: ein flacher Streifen an den Füßen (Fußkörper).
 *
 * Warum (Befund des Autors, 30.11.2026, Parkbank in Maple Falls): Bis 0.3.61 war der Körper
 * 12 × 12 Pixel groß und reichte von 14 bis 2 Pixel über den Füßen. Von unten stieß deshalb seine
 * Brust an die Unterkante einer Sperre; seine Füße blieben fast eine Kachel unter den Füßen der Bank
 * stehen, der Kopf noch unter ihr. Wie in Draufsicht-Spielen üblich stößt jetzt nur der Fuß an:
 * 12 Pixel breit (Durchgänge seitlich bleiben wie bisher, Regel 10.92), 4 Pixel hoch, unten genau
 * auf der Fußlinie. Von unten kommen die Füße bis 4 Pixel unter die Unterkante einer Sperre, der
 * Oberkörper ragt über das Möbel, und die Zeichentiefe (heldtiefe.ts) zeichnet ihn davor.
 * Punkt der Figur: die Mitte ihrer Fußkachel, die Fußlinie liegt eine halbe Kachel darunter
 * (figurbilder.ts, fussUrsprungY). Der Körper liegt im Ruhestand im untersten Zellstreifen (4 Pixel)
 * der Fußkachel.
 * Die Kachel des Helden (Auslöser, Spielstand, Wege) ist die Kachel der Oberkante seines Körpers
 * (fusskachel): Steht er mit dem Fuß dicht unter einer Sperre, liegt sein Punkt schon in der Kachel
 * darüber, sein Fuß aber ganz darunter. Im Ruhestand liegt die Oberkante 4 Pixel über der
 * Kachelgrenze: Nach unten wechselt die Kachel, sobald der Fußstreifen ganz auf der nächsten steht
 * (4 Pixel), nach oben, sobald er in die Kachel darüber reicht (12 Pixel). Die Mitte des Streifens
 * (2 Pixel über der Grenze) wechselte schon bei einem Ruckeln.
 * Kopien der Maße: pipeline/abenteuer/engstelle.py (HELD, KOERPER_OBEN), heldtiefe.py.
 * Abhängigkeiten: keine.
 * Beispiel: Held auf Kachel (3, 13), Punkt (56, 216): Körper x 50..62, y 220..224.
 */

/** Breite des Körpers in Kartenpixeln (wie bisher: Durchlässe von 12 Pixeln, Regel 10.92). */
export const KOERPER_BREITE = 12;
/** Halbe Breite des Körpers. */
export const KOERPER_HALB = KOERPER_BREITE / 2;
/** Höhe des Fußstreifens in Kartenpixeln (eine Zelle, feinsperren.ts). */
export const KOERPER_HOEHE = 4;
/** Unterkante des Körpers unter dem Punkt der Figur: die Fußlinie (halbe Kachel von 16). */
export const KOERPER_UNTEN = 8;
/** Oberkante des Körpers unter dem Punkt der Figur. */
export const KOERPER_OBEN = KOERPER_UNTEN - KOERPER_HOEHE;
/** Mitte des Körpers unter dem Punkt der Figur. */
export const KOERPER_MITTE = KOERPER_OBEN + KOERPER_HOEHE / 2;

/** Ein Punkt in Kartenpixeln. */
interface Punkt {
  readonly x: number;
  readonly y: number;
}

/**
 * Die Kachel des Helden: die Kachel der Oberkante seines Fußkörpers.
 * Eingaben: Punkt der Figur (Mitte der Fußkachel im Ruhestand), Kachelgröße.
 * Beispiel: Punkt (56, 204) dicht unter der Parkbank (Sperre bis 208) → Kachel (3, 13), nicht 12.
 * Sonderfall: Auf der Kachelmitte ist es dieselbe Kachel wie die des Punkts.
 */
export function fusskachel(punkt: Punkt, kachel: number): { x: number; y: number } {
  return { x: Math.floor(punkt.x / kachel), y: Math.floor((punkt.y + KOERPER_OBEN) / kachel) };
}

/** Kantenlänge einer Zelle in Kartenpixeln (vier Zellen je Kachel, feinsperren.ts). */
const ZELLE_PX = 4;
/**
 * Der Körper in Zellen von 4 Pixeln (Lauftests, Einschluss, Pipeline engstelle.HELD): 3 breit,
 * 1 hoch. Eine Lage des Körpers ist seine linke obere Zelle; seine Kachel ist die unter seiner Mitte
 * (bei einer Zelle Höhe dieselbe wie die seiner Oberkante, fusskachel).
 */
export const KOERPER_ZELLEN = {
  breite: KOERPER_BREITE / ZELLE_PX,
  hoehe: KOERPER_HOEHE / ZELLE_PX,
} as const;

/**
 * Die Kachel unter der Mitte einer Lage des Körpers (linke obere Zelle zx, zy; Zellen je Kachel).
 * Beispiel: Lage (11, 55), 4 Zellen je Kachel → Mitte in Zelle (12,5; 55,5) → Kachel (3, 13).
 */
export function kachelDerLage(zx: number, zy: number, zellen: number): { x: number; y: number } {
  return {
    x: Math.floor((zx + KOERPER_ZELLEN.breite / 2) / zellen),
    y: Math.floor((zy + KOERPER_ZELLEN.hoehe / 2) / zellen),
  };
}
