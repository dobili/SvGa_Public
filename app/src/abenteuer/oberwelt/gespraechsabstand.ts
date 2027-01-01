/**
 * Abstand im Gespräch (Befund des Autors, 1.1.2027, Fotos aus dem Pavillon in Riverton und der
 * Halle der Capital Arena): Heldin und Slick standen ineinander, {rivale} steckte im Helden.
 *
 * Warum: Figuren sperren nur ihren Fußstreifen (heldkoerper.ts), damit man dicht hinter ihnen
 * vorbeikommt. Wer eine Figur von unten anspricht, steht deshalb bis auf 4 Pixel an ihr und verdeckt
 * sie bis auf die Mütze, das ganze Gespräch lang; `#gehe:held>slick` bewegte ihn nicht, weil er schon
 * auf dem Nachbarfeld stand. Im Gehen bleibt das so; beginnt ein Gespräch, tritt der Held auf die Mitte
 * seines Felds zurück (eine Kachel Abstand) und behält den Blick zur Figur.
 * Rolle im Gesamtbild: reine Regel für abstandsschicht.ts. Abhängigkeiten: keine.
 */
/** Ein Punkt in Kartenpixeln (Mitte der Fußkachel einer Figur). */
interface Punkt {
  readonly x: number;
  readonly y: number;
}

/** Näher als so (Kartenpixel) decken sich zwei Figuren: waagerecht eine gute halbe Körperbreite … */
const NAH_WAAGERECHT = 10;
/** … und senkrecht, bis der Vordere dem Hinteren mehr als das Kinn verdeckt. */
const NAH_SENKRECHT = 14;

/**
 * Stehen zwei Figuren ineinander?
 * Beispiel: Held (104, 188), Slick (104, 184) → true; eine Kachel Abstand (104, 200) → false;
 * nebeneinander (120, 184) → false.
 */
export function stehenIneinander(a: Punkt, b: Punkt): boolean {
  return Math.abs(a.x - b.x) < NAH_WAAGERECHT && Math.abs(a.y - b.y) < NAH_SENKRECHT;
}

/**
 * Wohin der Held zurücktritt, oder null, wenn er bleiben kann.
 * Eingaben: Punkt des Helden, Punkte der sichtbaren Figuren, Standpunkt seines Felds.
 * Ausgabe: der Standpunkt, wenn er dort in keiner Figur mehr steht; sonst null (kein Platz).
 * Beispiel: Held (104, 188) auf Feld (6, 12), Slick (104, 184) → (104, 200).
 */
export function ruecktritt(
  held: Punkt,
  figuren: readonly Punkt[],
  standpunkt: Punkt,
): { nach: Punkt; vor: Punkt } | null {
  const vor = figuren.find((f) => stehenIneinander(held, f));
  if (!vor || figuren.some((f) => stehenIneinander(standpunkt, f))) return null;
  return { nach: standpunkt, vor };
}
