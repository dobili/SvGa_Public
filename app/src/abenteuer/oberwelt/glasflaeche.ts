/**
 * Reine Rechnung zu den Fensterscheiben (glasschicht.ts): Glaszeilen im zugeschnittenen Bild. Ohne Phaser, getestet in glasflaeche.test.ts.
 */

/** Glas in einer Bildzeile: Zeile, erste Spalte, Spalte nach der letzten. */
export type Glaszeile = readonly [zeile: number, von: number, bis: number];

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
