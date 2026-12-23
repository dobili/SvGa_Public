/**
 * Kennung eines Wohnhauses ohne Innenraum in der Liste der wachen Räume (toenung.ts, `wach`): Die
 * Fenster richten sich dort nach festen Zeiten (wohnhauslicht.json, fensterwache.ts).
 * Beispiel: "mf4VillaRot" → "haus:mf4VillaRot".
 * Mit Feld („…@21,35“, linke obere Kachel) genau dieses eine Haus: In Ironwood stehen zwei gleiche graue
 * Stadthäuser, in einem wohnt Frau Demir, das andere ist die Kneipe.
 */
export function hausraum(moebel: string): string {
  return `haus:${moebel}`;
}

/** Kantenlänge einer Kachel in Kartenpixeln. */
const KACHEL = 16;

/**
 * Beide Kennungen eines Hauses auf der Karte: nach dem Bild und nach Bild und Feld.
 * Beispiel: iw5StadthausGrau bei (336, 560) → ["haus:iw5StadthausGrau", "haus:iw5StadthausGrau@21,35"].
 */
export function hausraeume(m: {
  readonly name: string;
  readonly x: number;
  readonly y: number;
}): readonly string[] {
  return [hausraum(m.name), hausraum(mitFeld(m))];
}

/** Bild und linke obere Kachel eines Möbels. Beispiel: „iw5StadthausGrau@21,35“. */
export function mitFeld(m: {
  readonly name: string;
  readonly x: number;
  readonly y: number;
}): string {
  return `${m.name}@${Math.floor(m.x / KACHEL)},${Math.floor(m.y / KACHEL)}`;
}
