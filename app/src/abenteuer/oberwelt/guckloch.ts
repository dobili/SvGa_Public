/**
 * Guckloch (Wunsch des Autors, 22.12.2026): Steht der Held hinter einem Haus, bleibt das Haus
 * deckend, und nur ein weicher, runder Bereich um ihn wird durchsichtig.
 *
 * Warum: Bisher blendete der Durchblick (durchblick.ts) das ganze Bild. Bei einer Baumkrone passt
 * das, ein ganzes Gebäude (Schule, 384 × 368 Pixel) wirkte dabei geisterhaft (Fund N4, 22.12.2026).
 * Probe: Vorerst gilt es nur für GUCKLOCH_HAEUSER; alle anderen Möbel blenden wie bisher.
 *
 * Rolle im Gesamtbild: reine Rechnung ohne Phaser; gucklochfilter.ts zeichnet das Loch,
 * durchblickschicht.ts entscheidet, wann eins offen ist.
 * Abhängigkeiten: durchblick.ts (Bildlage).
 */
import type { Bildlage } from "./durchblick";

/** Häuser der Probe: rotes Haus in Maple Falls, Bäckerei in Riverton (hinter beide kommt man). */
export const GUCKLOCH_HAEUSER: ReadonlySet<string> = new Set([
  "mf11HausHintenBRot",
  "rv8Baeckerei",
]);
/** Bis zu diesem Abstand von der Körpermitte gilt die volle Durchsicht (Weltpixel). */
export const INNEN = 14;
/** Ab diesem Abstand ist das Haus wieder ganz deckend (Weltpixel). */
export const AUSSEN = 36;
/** Deckkraft des Hauses in der Mitte des Lochs. */
export const LOCH_DECKKRAFT = 0.2;
/** So viele Löcher zugleich: der Held, Sprechende und wer mit ihm geht. */
export const LOECHER_HOECHSTENS = 6;

/** Ein Loch in Bildpixeln: Mitte, innerer und äußerer Radius, Öffnung 0 (zu) bis 1 (offen). */
export interface Loch {
  readonly x: number;
  readonly y: number;
  readonly innen: number;
  readonly aussen: number;
  readonly offen: number;
}

/**
 * Das Loch um einen Weltpunkt, umgerechnet in Pixel des Hausbildes. Anders als bildpixel darf die
 * Mitte außerhalb des Bildes liegen (Kopf des Helden über dem First).
 * Beispiel: Haus auf (100, 200), Ursprung 0, Maßstab 0,5; Held bei (110, 210) → Mitte (20, 20),
 * Radien doppelt so groß.
 */
export function lochUm(lage: Bildlage, wx: number, wy: number, offen: number): Loch {
  const [dx, dy] = [wx - lage.x, wy - lage.y];
  const [cos, sin] = [Math.cos(-lage.drehung), Math.sin(-lage.drehung)];
  const x = (dx * cos - dy * sin) / lage.massstabX + lage.ursprungX * lage.breite;
  const y = (dx * sin + dy * cos) / lage.massstabY + lage.ursprungY * lage.hoehe;
  return {
    x: lage.spiegeln ? lage.breite - x : x,
    y,
    innen: INNEN / lage.massstabX,
    aussen: AUSSEN / lage.massstabX,
    offen,
  };
}
