/**
 * Gehen oder Rennen im Bild eines Begleiters (Befund des Autors, 9.12.2026, Weg nach Ironwood mit
 * Juno: „Die Rennanimation ist nach wie vor falsch“).
 *
 * Warum: Begleiter laufen der Spur des Helden nach und holen mit ihrem Tempo auf (gefolgeschicht.ts).
 * Rennt der Held, laufen sie mit Renntempo hinterher, zeigten aber immer die Gehbilder. Jetzt
 * entscheidet ihr geglättetes Tempo: Weil der Begleiter feldweise aufholt (kurz schnell, dann
 * still), schwankt sein Tempo je Bild stark; erst der gleitende Mittelwert zeigt, ob er im Mittel
 * so schnell ist wie der gehende (56 px/s) oder der rennende Held (56 × 1,8 px/s, gangart.ts).
 * Hysterese wie beim Joystick, damit das Bild an der Grenze nicht flackert.
 * Abhängigkeiten: keine (reine Regel, getestet in gefolgegang.test.ts).
 */

/** Zeitkonstante der Glättung in Millisekunden (etwas mehr als ein Feld Weg beim Gehen). */
export const GLAETTUNG_MS = 400;
/** Ab diesem mittleren Tempo (px/s) zeigt der Begleiter Rennbilder. */
export const RENNBILD_AB = 80;
/** Unter diesem mittleren Tempo (px/s) zeigt er wieder Gehbilder. */
export const GEHBILD_UNTER = 68;

/** Gleitender Mittelwert des Tempos und ob gerade Rennbilder laufen. */
export interface Gangbild {
  readonly mittel: number;
  readonly rennt: boolean;
}

/** Anfangszustand: steht, Gehbilder. */
export const STEHT: Gangbild = { mittel: 0, rennt: false };

/**
 * Nächster Zustand aus dem Tempo dieses Bildes.
 * Eingaben: alter Zustand, Tempo in Kartenpixeln je Sekunde (0, wenn er steht), Dauer des Bildes in ms.
 * Ausgabe: neuer Mittelwert und Wahl der Bilder.
 * Beispiel: Held rennt (gut 100 px/s) → nach etwa einer halben Sekunde rennt Juno auch im Bild;
 * Held geht (im Mittel 56 px/s, je Bild 112 oder 0) → Gehbilder.
 * Sonderfall: Bilddauer 0 oder negativ ändert nichts.
 */
export function naechstesGangbild(alt: Gangbild, tempo: number, delta: number): Gangbild {
  if (delta <= 0) return alt;
  const anteil = Math.min(1, delta / GLAETTUNG_MS);
  const mittel = alt.mittel + (tempo - alt.mittel) * anteil;
  const rennt = mittel >= RENNBILD_AB ? true : mittel < GEHBILD_UNTER ? false : alt.rennt;
  return { mittel, rennt };
}
