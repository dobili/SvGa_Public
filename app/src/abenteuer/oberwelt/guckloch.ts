/**
 * Guckloch (Wunsch des Autors, 22.12.2026, für alles seit 27.12.2026): Steht der Held hinter einem
 * Haus, einem Baum oder einem Marktstand, bleibt das Bild deckend, und nur ein weicher, runder
 * Bereich um ihn wird durchsichtig.
 *
 * Warum: Vorher blendete der Durchblick das ganze Bild; ein Gebäude (Schule, 384 × 368 Pixel) wirkte
 * dabei geisterhaft, und der Leser sah nicht, wohinter er steht.
 * Regel: Das Loch gehört der Figur, nicht dem Bild. Alles, was vor ihr liegt, bekommt an derselben
 * Stelle dasselbe Loch. Deshalb braucht es weder eine Liste der Häuser noch eine Größe, ab der es
 * gilt, und zwischen zwei Baumkronen oder den Teilen eines Hauses gibt es keine harte Kante.
 *
 * Rolle im Gesamtbild: reine Rechnung ohne Phaser; gucklochzeichner.ts zeichnet das Loch,
 * lochschicht.ts öffnet und schließt es, durchblickschicht.ts sagt, wer verdeckt ist.
 * Abhängigkeiten: durchblick.ts (Rechteck).
 */
import type { Rechteck } from "./durchblick";

/** Bis zu diesem Abstand von der Körpermitte gilt die volle Durchsicht (Weltpixel). */
export const INNEN = 14;
/** Ab diesem Abstand ist das Bild wieder ganz deckend (Weltpixel). */
export const AUSSEN = 36;
/** Deckkraft des Bildes in der Mitte des Lochs. */
export const LOCH_DECKKRAFT = 0.2;
/** So viele Löcher zugleich: der Held, Sprechende und wer mit ihm geht. */
export const LOECHER_HOECHSTENS = 6;

/** Ein Loch in Weltpixeln: Mitte und Öffnung 0 (zu) bis 1 (offen). */
export interface Loch {
  readonly x: number;
  readonly y: number;
  readonly offen: number;
}

/** Berührt das Loch um den Weltpunkt dieses Rechteck (Weltpixel)? Beispiel: 40 Pixel daneben → nein. */
export function lochBeruehrt(r: Rechteck, wx: number, wy: number): boolean {
  const naechstes = (wert: number, ab: number, laenge: number) =>
    Math.min(Math.max(wert, ab), ab + laenge);
  return Math.hypot(wx - naechstes(wx, r.x, r.breite), wy - naechstes(wy, r.y, r.hoehe)) < AUSSEN;
}
