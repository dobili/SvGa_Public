/**
 * Radbilder auf den Maßstab des stehenden Helden bringen (Befund des Autors, 20.12.2026: „beim
 * Aufsteigen wächst er sichtbar“).
 *
 * Warum: PixelLab hat Fahren, Stehen auf dem Rad und Aufsteigen einzeln gezeichnet; beim Helden
 * sind Fahren und Stehen in längeren Proportionen geraten (Scheitel 43 statt 35 Pixel über dem
 * Boden, Rad 39 statt 28 Pixel breit). Seit 23.12.2026 sind sie im Maßstab des Stehenden neu gezeichnet,
 * und kein Faktor ist gesetzt. Das Werkzeug bleibt für neue Lieferungen: pipeline/abenteuer/
 * radhoehen.py misst die Kopfbreite und schreibt je Figur, Zustand und Richtung einen Faktor nach
 * figurhoehen.json (Feld `rad`, nur verkleinern).
 * Hier verkleinert der Paketbau (figurrad.mjs) die Rohbilder damit, bevor er sie auf die Fußlinie
 * setzt; die App bleibt unverändert.
 * Verfahren: Flächenmittel (jedes Zielpixel mittelt die Quellpixel, die es überdeckt, Farben mit
 * ihrer Deckkraft gewichtet), danach deckend ab DECKEND, sonst durchsichtig, und jede Farbe auf die
 * nächste Farbe des Rohbilds eingerastet. So bleiben Umrisse geschlossen und keine Mischfarben
 * entstehen (am vergrößerten Bild verglichen mit „nächster Nachbar“, 20.12.2026).
 * Abhängigkeiten: figurhoehen.json.
 */
import { readFileSync } from "node:fs";

const KANAELE = 4;
const VOLL = 255;
/** Ab diesem gemittelten Alpha (von 255) wird ein Zielpixel deckend. */
const DECKEND = 110;
const TABELLE = new URL("../src/abenteuer/oberwelt/figurhoehen.json", import.meta.url);

/** Faktoren aus figurhoehen.json: Figur → Zustand → Richtung → Faktor (fehlt: leer). */
export function radfaktoren() {
  return JSON.parse(readFileSync(TABELLE, "utf8")).rad ?? {};
}

/** Faktor einer Figur, eines Zustands und einer Richtung (fehlt: 1). */
export function radfaktor(tabelle, figur, zustand, richtung) {
  return tabelle?.[figur]?.[zustand]?.[richtung] ?? 1;
}

/** Alle deckenden Farben eines Bildes (RGB, ohne Doppelte). */
function palette(daten) {
  const farben = new Map();
  for (let i = 0; i < daten.length; i += KANAELE) {
    if (daten[i + 3] === 0) continue;
    const schluessel = (daten[i] << 16) | (daten[i + 1] << 8) | daten[i + 2];
    farben.set(schluessel, [daten[i], daten[i + 1], daten[i + 2]]);
  }
  return [...farben.values()];
}

/** Nächste Farbe der Palette (euklidisch). */
function naechste(farben, r, g, b) {
  let beste = farben[0];
  let abstand = Infinity;
  for (const f of farben) {
    const d = (f[0] - r) ** 2 + (f[1] - g) ** 2 + (f[2] - b) ** 2;
    if (d < abstand) [beste, abstand] = [f, d];
  }
  return beste;
}

/** Überdeckung des Quellintervalls [q, q+1) mit dem Zielintervall [a, b) in Quellpixeln. */
function ueberdeckung(q, a, b) {
  return Math.max(0, Math.min(q + 1, b) - Math.max(q, a));
}

/** Gemittelte Werte (Alpha, Farbe mit Deckkraft gewichtet) eines Zielpixels. */
function mittel(daten, breite, x0, x1, y0, y1) {
  const summe = [0, 0, 0, 0];
  let flaeche = 0;
  for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
    for (let x = Math.floor(x0); x < Math.ceil(x1); x++) {
      const w = ueberdeckung(x, x0, x1) * ueberdeckung(y, y0, y1);
      const i = (y * breite + x) * KANAELE;
      const a = daten[i + 3] / VOLL;
      for (let k = 0; k < 3; k++) summe[k] += daten[i + k] * a * w;
      summe[3] += a * w;
      flaeche += w;
    }
  }
  return { alpha: (summe[3] / flaeche) * VOLL, farbe: summe.slice(0, 3).map((s) => s / summe[3]) };
}

/**
 * Verkleinert ein RGBA-Rohbild um `faktor` (unter 1). Ausgabe: { daten, breite, hoehe }.
 * Beispiel: Held fahrend 48 × 48 mit 0,81 → 39 × 39. Sonderfall: Faktor ab 1 gibt das Bild zurück.
 */
export function verkleinere(daten, breite, hoehe, faktor) {
  if (faktor >= 1) return { daten, breite, hoehe };
  const zb = Math.max(1, Math.round(breite * faktor));
  const zh = Math.max(1, Math.round(hoehe * faktor));
  const farben = palette(daten);
  const aus = Buffer.alloc(zb * zh * KANAELE);
  for (let y = 0; y < zh; y++) {
    for (let x = 0; x < zb; x++) {
      const [x0, x1] = [(x * breite) / zb, ((x + 1) * breite) / zb];
      const [y0, y1] = [(y * hoehe) / zh, ((y + 1) * hoehe) / zh];
      const { alpha, farbe } = mittel(daten, breite, x0, x1, y0, y1);
      if (alpha < DECKEND || farben.length === 0) continue;
      const i = (y * zb + x) * KANAELE;
      const [r, g, b] = naechste(farben, ...farbe);
      aus[i] = r;
      aus[i + 1] = g;
      aus[i + 2] = b;
      aus[i + 3] = VOLL;
    }
  }
  return { daten: aus, breite: zb, hoehe: zh };
}
