/**
 * Sicht für den Verkehr (Wunsch des Autors 21.12.2026): Fahrzeuge verschwinden an Endpunkten auf der
 * Karte (Station, Sackgasse) nicht mehr im Bild und tauchen an Startpunkten auf der Karte nicht im
 * Bild auf; beides erst außer Sicht. Auch ein Fahrzeug, das lange vor dem Helden wartet, verschwindet
 * nur außer Sicht (verkehrsschicht.ts).
 * Warum eine eigene Datei: verkehr.ts bliebe sonst nicht unter 400 Zeilen.
 * Abhängigkeiten: verkehrsroute.ts (lageBei), verkehr.ts (nur Typen).
 */
import type { Fahrzeug, Sicht } from "./verkehr";
import { laenge, lageBei, type Lage, type Route } from "./verkehrsroute";

/** Rand (Felder) um den Blick, ab dem ein Fahrzeug als außer Sicht gilt (ausserSicht). */
export const AUSSER_SICHT_RAND = 2;
/** Abstand der Stichproben über die Länge eines Fahrzeugs (Felder). */
const STICHPROBE = 0.5;

/**
 * Liegt der Punkt außer Sicht, im Hoch- wie im Querformat? Geprüft gegen ein Quadrat um die Mitte
 * des Ausschnitts mit seiner längeren Seite, dazu `rand` (Wunsch des Autors 21.12.2026:
 * nichts verschwindet oder erscheint im Bild, auch nicht nach dem Drehen des Handys).
 * Beispiel: Ausschnitt 0–8 × 0–18 (hoch), Quadrat x −7 bis 15: Punkt (14, 9) sichtbar, (16, 9) außer
 * Sicht.
 */
export function ausserSicht(p: Pick<Lage, "x" | "y">, s: Sicht, rand = AUSSER_SICHT_RAND): boolean {
  const mx = (s.links + s.rechts) / 2;
  const my = (s.oben + s.unten) / 2;
  const halb = Math.max(s.rechts - s.links, s.unten - s.oben) / 2 + rand;
  return Math.abs(p.x - mx) > halb || Math.abs(p.y - my) > halb;
}

/**
 * Liegt die Bildmitte im Bereich der Route (`nurBei`)? Ohne Angabe überall.
 * Beispiel: Bahndamm mit nurBei [0, 90], Ausschnitt 95–103 → nein.
 */
export function imBereich(r: Route, s: Sicht): boolean {
  const mitte = (s.links + s.rechts) / 2;
  return !r.nurBei || (mitte >= r.nurBei[0] && mitte <= r.nurBei[1]);
}

/** Ist das ganze Fahrzeug außer Sicht (Stichproben über seine Länge)? */
export function fahrzeugAusserSicht(f: Fahrzeug, s: Sicht): boolean {
  for (let d = -f.laenge / 2; d <= f.laenge / 2 + 1e-6; d += STICHPROBE) {
    if (!ausserSicht(lageBei(f.route, f.strecke + d), s)) return false;
  }
  return true;
}

/**
 * Die Routen mit `endeInnen` und `startInnen`: Endpunkt oder Anfang liegt auf der Karte (Station,
 * Sackgasse, Halt), nicht jenseits des Rands, wo die Routen sonst beginnen und enden (RAND_FELDER).
 * Eingaben: Routen, Tiled-Karte mit `width` und `height` in Kacheln.
 * Beispiel: Desert Springs „zurTankstelle“ von (−4, 20) bis (38, 14) → endeInnen, nicht startInnen.
 */
export function mitInnenenden(routen: readonly Route[], karte: object): Route[] {
  const { width = 0, height = 0 } = karte as { width?: number; height?: number };
  const innen = (p: { x: number; y: number } | undefined) =>
    p !== undefined && p.x >= 0 && p.y >= 0 && p.x < width && p.y < height;
  return routen.map((r) => ({
    ...r,
    endeInnen: innen(r.punkte.at(-1)),
    startInnen: innen(r.punkte[0]),
  }));
}

/**
 * Steckt das Fahrzeug noch ganz hinter dem Kartenrand, an dem seine Route beginnt (Front höchstens
 * `rand` Felder weit, so weit beginnt die Route vor dem Rand)? Dann sieht es niemand, und es darf
 * sich zurückziehen (verkehr.ts, schrittVerkehr). Nicht für Story-Fahrten und Routen, die auf der
 * Karte beginnen. Warum (Dinerprobe 22.12.2026, Drosselung 6): Ein Pkw fuhr am Diner noch durch die
 * Felder hinter dem Rand, als der Held an den Übergang kam; er hielt mit der Nase im Bild vor ihm und
 * wartete, für immer (halb sichtbar gilt nicht als außer Sicht).
 * Beispiel: Route ab x −4, Pkw 2 Felder lang, Strecke 2,5 → Front bei 3,5 ≤ 4: ja.
 */
export function hinterDemRand(f: Fahrzeug, rand: number): boolean {
  if (f.haltBei !== null || f.route.story || f.route.startInnen) return false;
  return f.strecke + f.laenge / 2 <= rand;
}

/** Deckkraft an einer Stelle der Route: über ein Feld am Anfang ein-, am Ende ausblenden. */
export function randblende(r: Route, strecke: number): number {
  return Math.min(1, Math.max(0, Math.min(strecke, laenge(r) - strecke)));
}
