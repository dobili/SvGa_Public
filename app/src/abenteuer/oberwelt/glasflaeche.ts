/**
 * Reine Rechnung zu den Fensterscheiben (glasschicht.ts): Glaszeilen im zugeschnittenen Bild und
 * das weiche Ein- und Ausblenden. Ohne Phaser, getestet in glasflaeche.test.ts.
 */

/** Glas in einer Bildzeile: Zeile, erste Spalte, Spalte nach der letzten. */
export type Glaszeile = readonly [zeile: number, von: number, bis: number];

/** Dauer des Ein- und Ausblendens über die ganze Strecke (wie das Tageslicht, toenungsschicht.ts). */
export const UMBLENDEN_MS = 2000;

/**
 * Glaszeilen, verschoben um den Zuschnitt des Möbels (links, oben in Bildpixeln).
 * Beispiel: [10, 4, 9] mit Zuschnitt 2 links, 3 oben → { x: 2, y: 7, breite: 5 }.
 * Sonderfall: Was links oder oben weggeschnitten ist, fällt weg.
 */
export function glaszeilen(
  zeilen: readonly Glaszeile[],
  links: number,
  oben: number,
): { x: number; y: number; breite: number }[] {
  return zeilen.flatMap(([zeile, von, bis]) => {
    const x = Math.max(0, von - links);
    const breite = bis - links - x;
    return zeile >= oben && breite > 0 ? [{ x, y: zeile - oben, breite }] : [];
  });
}

/**
 * Nächste Stärke auf dem Weg zum Ziel. Beispiel: (0, 1, 500 ms) → 0,25.
 * Sonderfall: Zeitschritt keine endliche Zahl → gleich das Ziel (nie NaN).
 */
export function staerkeSchritt(aktuell: number, ziel: number, deltaMs: number): number {
  if (!Number.isFinite(aktuell) || !Number.isFinite(deltaMs)) return ziel;
  const schritt = deltaMs / UMBLENDEN_MS;
  if (Math.abs(ziel - aktuell) <= schritt) return ziel;
  return aktuell + Math.sign(ziel - aktuell) * schritt;
}
