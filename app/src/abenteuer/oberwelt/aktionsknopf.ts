/**
 * Schriftgröße des Aktionsknopfs (Befund des Autors, 3.12.2026: „Verscheuchen“ ragte rechts aus
 * dem quadratischen Knopf).
 *
 * Warum: Der Knopf ist 72 px breit und schreibt in 18 px. Wörter mit Leerzeichen („Schlafen bis
 * morgen“) brechen um, ein langes Wort ohne Leerzeichen aber nicht: Es lief über den Rand. Jetzt
 * wählt die App die Schrift so, dass das längste Wort in den Knopf passt; der Knopf darf dazu bis
 * KNOPF_HOECHSTBREITE_PX breiter werden (joystick.css, `.abenteuer-aktion`), und als letzte
 * Sicherung bricht das Wort im Knopf um (`overflow-wrap: anywhere`), statt hinauszuragen.
 * Gerechnet wird mit einer vorsichtigen mittleren Zeichenbreite der fetten Schrift (gemessen am
 * Foto: „Verscheuchen“ in 18 px ist etwa 104 px breit, 0,48 em je Zeichen; in Chromium mit der
 * Ersatzschrift, falls Source Sans nicht geladen ist, 0,57 em; hier 0,6 em).
 * Abhängigkeiten: keine; Joystick.tsx setzt das Ergebnis als `--aktion-schrift`.
 */

/** Größte Schrift im Knopf (px), wie --groesse-gross der App. */
export const AKTION_SCHRIFT_GROSS_PX = 18;
/** Kleinste Schrift (px): darunter liest man auf dem Handy nicht mehr sicher. */
export const AKTION_SCHRIFT_KLEIN_PX = 12;
/** So breit darf der Knopf höchstens werden (px), CSS `max-width` in joystick.css. */
export const KNOPF_HOECHSTBREITE_PX = 104;
/** Innenrand links und rechts zusammen (px), CSS `padding-inline` in joystick.css. */
export const KNOPF_INNENRAND_PX = 8;
/** Vorsichtige mittlere Zeichenbreite der fetten Schrift in em (gemessen 0,48 bis 0,57). */
export const ZEICHENBREITE_EM = 0.6;

/**
 * Schriftgröße in px, mit der das längste Wort von `text` in den Knopf passt.
 * Eingabe: die Beschriftung des Knopfs. Ausgabe: ganze Zahl zwischen AKTION_SCHRIFT_KLEIN_PX
 * und AKTION_SCHRIFT_GROSS_PX.
 * Beispiel: „Ansehen“ → 18; „Verscheuchen“ (12 Zeichen) → 13; „Schlafen bis morgen“ → 18
 * (das längste Wort „Schlafen“ passt, der Rest bricht um).
 * Sonderfälle: leerer Text → 18.
 */
export function aktionsschrift(text: string): number {
  const laengstes = Math.max(0, ...text.split(/\s+/u).map((wort) => [...wort].length));
  if (laengstes === 0) return AKTION_SCHRIFT_GROSS_PX;
  const innen = KNOPF_HOECHSTBREITE_PX - KNOPF_INNENRAND_PX;
  const passend = Math.floor(innen / (laengstes * ZEICHENBREITE_EM));
  return Math.max(AKTION_SCHRIFT_KLEIN_PX, Math.min(AKTION_SCHRIFT_GROSS_PX, passend));
}
