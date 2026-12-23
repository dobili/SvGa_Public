/**
 * Kennung eines Wohnhauses ohne Innenraum in der Liste der wachen Räume (toenung.ts, `wach`): Die
 * Fenster richten sich dort nach festen Zeiten (wohnhauslicht.json, fensterwache.ts).
 * Beispiel: "mf4VillaRot" → "haus:mf4VillaRot".
 */
export function hausraum(moebel: string): string {
  return `haus:${moebel}`;
}
