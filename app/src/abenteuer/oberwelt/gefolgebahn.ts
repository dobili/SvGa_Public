/**
 * Bahn eines Begleiters auf einem Steg: Juno folgt dem Helden nicht genau auf seiner Linie, sondern
 * auf der anderen Bahn, wenn der Steg zwei hat.
 *
 * Warum (Befund 3.12.2026, Fotos Eisenbrücke, Raststätte, Pinewood): Der Held steht auf einem Steg
 * auf dem Standpunkt zwischen den Geländern (standlage.ts). Begleiter rechneten in ganzen Kacheln;
 * eine Stegkachel mit Geländerzelle galt als gesperrt, Juno fand kein freies Feld neben dem Helden
 * und stand auf seiner Kachel genau vor ihm. Seitdem folgen sie auf Standkacheln, und wo der Steg
 * quer zur Laufrichtung eine zweite Bahn hat, gehen sie dort, schräg hinter dem Helden, statt
 * auf seiner Linie hinter ihm.
 * Rolle: reine Logik ohne Phaser für gefolgeschicht.ts.
 * Abhängigkeiten: standlage.ts (Standkacheln mit Schritten).
 * Beispiel: Eisenbrücke Riverton–Ironwood, Deck in den Reihen 50 (ganz frei) und 51 (unteres
 * Geländer in der Kachel). Held auf (24, 51) geht nach rechts, Spur hinter ihm (23, 51) → Juno geht
 * auf (23, 50), die obere Bahn.
 */
import type { Begehbar, Ort } from "./standlage";

/** Quer zur Laufrichtung zuerst nach oben (links), dann nach unten (rechts). */
const QUER_WAAGERECHT: readonly Ort[] = [
  { x: 0, y: -1 },
  { x: 0, y: 1 },
];
const QUER_SENKRECHT: readonly Ort[] = [
  { x: -1, y: 0 },
  { x: 1, y: 0 },
];

/**
 * Das Feld, auf dem ein Begleiter dem Helden folgt.
 * Eingaben: sein Feld auf der Spur (`ziel`, regeln/gefolge.ts), das Feld davor auf der Spur
 * (`vorne`: der Held oder der Begleiter vor ihm, dort gilt die Laufrichtung), Standkacheln
 * mit Schritten (`stand`, Sperrkarte, standlage.ts), ganz freie Kacheln (`ganzFrei`, Sperrkarte
 * `kachel`) und besetzte Felder (andere Begleiter).
 * Ausgabe: `ziel`, außer `ziel` ist eine Stegkachel (Standkachel, aber nicht ganz frei) gerade
 * hinter oder neben `vorne` und quer dazu liegt eine Standkachel, die man mit einem Schritt
 * erreicht: dann diese (die andere Bahn).
 * Sonderfälle: Auf ganz freiem Boden ändert sich nichts (Spur wie bisher). Schräg hinter `vorne`
 * (Spur über Eck) bleibt `ziel`. Der Steg mit nur einer Bahn: `ziel`.
 */
export function folgefeld(
  ziel: Ort,
  vorne: Ort,
  stand: Begehbar,
  ganzFrei: (x: number, y: number) => boolean,
  besetzt: (x: number, y: number) => boolean = () => false,
): Ort {
  if (ganzFrei(ziel.x, ziel.y) || !stand(ziel.x, ziel.y)) return ziel;
  const dx = vorne.x - ziel.x;
  const dy = vorne.y - ziel.y;
  if (Math.abs(dx) + Math.abs(dy) !== 1) return ziel;
  for (const q of dx === 0 ? QUER_SENKRECHT : QUER_WAAGERECHT) {
    const n = { x: ziel.x + q.x, y: ziel.y + q.y };
    if (!stand(n.x, n.y) || besetzt(n.x, n.y)) continue;
    if (stand.schritt && !stand.schritt(ziel, n)) continue;
    return n;
  }
  return ziel;
}
