/**
 * Story-Fahrten im Dialog (Format mit S2 abgestimmt, 11.12.2026): Ein Ink-Tag `#fahrzeug` lässt ein
 * Fahrzeug einer Route der Karte ankommen oder abfahren, mit Figuren, die aus- oder einsteigen.
 *
 * Formen:
 * - `#fahrzeug:ROUTE>ankunft`: Ein Fahrzeug fährt bis zum Halt der Route und bleibt dort stehen.
 * - `#fahrzeug:ROUTE>ankunft>aus:mutter,juno`: Danach steigen die Genannten an der Tür aus.
 * - `#fahrzeug:ROUTE>ankunft>abbrechbar`: Die Fahrt hat der Spieler selbst gewählt (Fernbus,
 *   Fahrplan); solange das Fahrzeug kommt, bietet der Dialog „Abbrechen“ (Befund S2, 15.12.2026:
 *   bei Story-Ankünften brach gewohntes Tippen das Gespräch ab).
 * - `#fahrzeug:ROUTE>abfahrt`: Das stehende Fahrzeug fährt weiter bis zum Ende der Route.
 * - `#fahrzeug:ROUTE>abfahrt:held,mutter,juno`: Erst gehen die Genannten zur Tür und steigen ein.
 *   Ohne `held` ist das zugleich „Mama fährt weg“.
 * Rolle im Gesamtbild: reine Regel (Lesen des Tags) für fahrzeugregie.ts.
 * Abhängigkeiten: verkehr.ts (Lage eines Fahrzeugs), belebung.ts (Feld).
 * Beispiel: „fernbus>abfahrt:held,juno“ → { route: "fernbus", art: "abfahrt", personen: ["held", "juno"] }.
 */

import type { Feld } from "./belebung";
import { lageVon, type Fahrzeug } from "./verkehr";

/** Was eine Story-Fahrt tun soll. */
export interface Fahrzeugauftrag {
  readonly route: string;
  readonly art: "ankunft" | "abfahrt";
  /** Ankunft: wer aussteigt; Abfahrt: wer einsteigt (in dieser Reihenfolge). */
  readonly personen: readonly string[];
  /** Nur selbst gewählte Ankünfte (`>abbrechbar`) dürfen abgebrochen werden. */
  readonly abbrechbar?: boolean;
}

const PFEIL = ">";
const AUS = "aus:";
const ABBRECHBAR = "abbrechbar";

/** Namen aus „a,b,c“ (Leerzeichen und leere Teile fallen weg). */
const namen = (text: string): string[] =>
  text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Liest den Wert eines `#fahrzeug`-Tags. Ausgabe: der Auftrag, oder null bei einem Tippfehler
 * (Route fehlt, Art unbekannt); die Bühne meldet das dann in der Konsole.
 */
export function fahrzeugauftrag(wert: string | undefined): Fahrzeugauftrag | null {
  if (!wert) return null;
  const [route, art, ...rest] = wert.split(PFEIL).map((s) => s.trim());
  if (!route || !art) return null;
  if (art === "ankunft") {
    const aus = rest.find((t) => t.startsWith(AUS));
    const personen = aus ? namen(aus.slice(AUS.length)) : [];
    return rest.includes(ABBRECHBAR)
      ? { route, art, personen, abbrechbar: true }
      : { route, art, personen };
  }
  const [name, liste] = art.split(":");
  if (name !== "abfahrt") return null;
  return { route, art: "abfahrt", personen: namen(liste ?? "") };
}

/**
 * Felder an der Tür eines stehenden Fahrzeugs: rechts zur Fahrtrichtung (Gehweg bei Rechtsverkehr),
 * ein Feld neben dem Wagen, für mehrere Personen nebeneinander entlang des Wagens. Ist das Feld
 * rechts nicht begehbar (`frei`), aber links, steigt man links aus (Befund des Verifizierers
 * 19.12.2026: Der Morgenzug in Desert Springs fährt nach links, rechts lag hinter dem Gleis, Mama
 * stand dort ohne Weg; der Bahnsteig liegt links).
 * Beispiel: Bus fährt nach links auf Reihe 25 → Tür auf Reihe 24 (rechts von links ist oben);
 * Reihe 24 gesperrt, Reihe 26 frei → Tür auf Reihe 26.
 */
export function tuerfelder(
  f: Fahrzeug,
  anzahl: number,
  frei: (x: number, y: number) => boolean = () => true,
): Feld[] {
  const l = lageVon(f);
  const vor = { x: Math.round(Math.cos(l.winkel)), y: Math.round(Math.sin(l.winkel)) };
  const seite = (s: number) => ({ x: -vor.y * s, y: vor.x * s });
  const mitte = (s: number) => ({
    x: Math.round(l.x + seite(s).x),
    y: Math.round(l.y + seite(s).y),
  });
  const rechtsFrei = frei(mitte(1).x, mitte(1).y);
  const s = rechtsFrei || !frei(mitte(-1).x, mitte(-1).y) ? 1 : -1;
  return Array.from({ length: anzahl }, (_, i) => {
    const entlang = i - Math.floor(anzahl / 2);
    return {
      x: Math.round(l.x + seite(s).x + vor.x * entlang),
      y: Math.round(l.y + seite(s).y + vor.y * entlang),
    };
  });
}
