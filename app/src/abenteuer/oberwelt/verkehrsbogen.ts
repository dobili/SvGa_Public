/**
 * Bögen im Verkehr (Wunsch des Autors, 11.12.2026: Zugräder laufen auch in Kurven auf den
 * Schienen): Ein Eckpunkt der Route kann einen Halbmesser tragen („x,y,r“ in Feldern). Die App
 * ersetzt die Ecke durch einen Kreisbogen, der beide Abschnitte berührt, in kleinen Stücken; so
 * folgen Wagen dem gezeichneten Gleisbogen (wc15Gleisbogen…), statt die Ecke abzuschneiden.
 *
 * Rolle im Gesamtbild: reine Geometrie für verkehrsschicht.ts (nach der Gegenspur angewandt).
 * Abhängigkeiten: verkehrsroute.ts (Typen), belebung.ts (Feld).
 * Beispiel: [[52,4],[56,4,3.5],[56,10]] → gerade bis (52.5, 4), Viertelkreis um (52.5, 7.5) bis
 * (56, 7.5), dann gerade bis (56, 10).
 * Sonderfälle: Reicht ein anliegender Abschnitt nicht für den Bogen, wird der Halbmesser darauf
 * gekürzt (zwei Bögen dicht hintereinander brauchen genug gerades Stück dazwischen); gerade
 * Durchgänge (kein Knick) bleiben, wie sie sind.
 */
import type { Feld } from "./belebung";
import type { Route } from "./verkehrsroute";

/** Länge eines Bogenstücks in Feldern (fein genug für Wagen von 9 Feldern Länge). */
const STUECK = 0.25;

const laengeVon = (v: Feld) => Math.hypot(v.x, v.y);
const einheit = (v: Feld): Feld => {
  const l = laengeVon(v) || 1;
  return { x: v.x / l, y: v.y / l };
};

/**
 * Die Punkte eines Bogens an Ecke `p` zwischen den Richtungen `rein` und `raus` (Einheitsvektoren)
 * mit Halbmesser `r`: Tangentenpunkte und Zwischenpunkte auf dem Kreis, in Fahrtrichtung.
 */
function bogenpunkte(p: Feld, rein: Feld, raus: Feld, r: number, kuerzer: number): Feld[] {
  const knick = Math.acos(Math.max(-1, Math.min(1, rein.x * raus.x + rein.y * raus.y)));
  if (knick < 1e-6 || r <= 0) return [p];
  const tangente = Math.min(r * Math.tan(knick / 2), kuerzer);
  const halbmesser = tangente / Math.tan(knick / 2);
  const anfang = { x: p.x - rein.x * tangente, y: p.y - rein.y * tangente };
  // Kreismitte: vom Anfang senkrecht zur Fahrtrichtung, zur Innenseite der Kurve.
  const links = rein.x * raus.y - rein.y * raus.x < 0;
  const normale = links ? { x: rein.y, y: -rein.x } : { x: -rein.y, y: rein.x };
  const mitte = { x: anfang.x + normale.x * halbmesser, y: anfang.y + normale.y * halbmesser };
  const start = Math.atan2(anfang.y - mitte.y, anfang.x - mitte.x);
  const schritte = Math.max(2, Math.ceil((halbmesser * knick) / STUECK));
  const drehung = links ? -knick : knick;
  return Array.from({ length: schritte + 1 }, (_, i) => {
    const w = start + (drehung * i) / schritte;
    return { x: mitte.x + Math.cos(w) * halbmesser, y: mitte.y + Math.sin(w) * halbmesser };
  });
}

/** Die Route mit Bögen an den Ecken, die einen Halbmesser tragen; ohne solche unverändert. */
export function geglaettet(route: Route): Route {
  if (!route.radien.some((r) => r > 0)) return route;
  const p = route.punkte;
  const punkte: Feld[] = [p[0] as Feld];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1] as Feld, p[i] as Feld, p[i + 1] as Feld];
    const rein = { x: b.x - a.x, y: b.y - a.y };
    const raus = { x: c.x - b.x, y: c.y - b.y };
    const kuerzer = Math.min(laengeVon(rein), laengeVon(raus));
    punkte.push(...bogenpunkte(b, einheit(rein), einheit(raus), route.radien[i] ?? 0, kuerzer));
  }
  punkte.push(p[p.length - 1] as Feld);
  return { ...route, punkte, radien: punkte.map(() => 0) };
}
