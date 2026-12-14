// Typen zu skripte/figurrand.mjs, damit der Komponententest sie ohne any nutzen kann.

/** Mehr Rand über dem Kopf gibt es nicht. */
export const HOECHSTER_RAND: number;

/** Die Maße der Leinwand mit `oben` zusätzlichen Zeilen über dem Kopf. */
export function mitRand<T extends { readonly hoehe: number }>(
  masse: T,
  oben: number,
): T & { readonly oben: number };

/** Die oberste Zeile mit einem deckenden Pixel, oder die Rahmenhöhe bei einem leeren Rahmen. */
export function obersteZeile(rahmen: Buffer): number;

/** Hat ein Rahmen des Bogens in seiner obersten Zeile ein deckendes Pixel? */
export function obereZeileBelegt(
  bogen: Buffer,
  breite: number,
  hoehe: number,
  reihen: number,
): boolean;
