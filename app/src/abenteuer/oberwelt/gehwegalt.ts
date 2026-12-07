/**
 * Die geführten Wege, wie die App sie bis zum 7.12.2026 ging: zum Vergleich im Prüfwerkzeug
 * (gehwegpruefung.ts, Verfahren „alt“), damit die Zahl der Befunde vorher und nachher feststeht.
 *
 * - wegAlt: erste gefundene kürzeste Breitensuche (gefuehrterweg.ts bis 7.12.2026).
 * - gangAlt: Figuren gingen gerade von Standpunkt zu Standpunkt; der Held wählte je Bild die Achse
 *   nach dem Abstand zum Standpunkt des nächsten Felds (erst waagerecht über 1,5 Pixel, dann
 *   senkrecht), so dass ein Versatz zwischen zwei Standpunkten ein eigenes Stück mit eigenem Blick
 *   ergab.
 * Außerdem punktFreiFuerKoerper: Steht der Fußkörper an einem Punkt frei (ohne Körpertiefe)?
 * Rolle im Gesamtbild: nur für das Prüfwerkzeug; die App nutzt diese Datei nicht.
 * Abhängigkeiten: gefuehrterweg.ts (Typen, blickZu), heldkoerper.ts, standlage.ts.
 */
import { blickZu, type Blick, type Feld } from "./gefuehrterweg";
import { KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";
import { kachelpunkt, type Begehbar, type Ort, type Standlagen } from "./standlage";

const KACHEL = 16;
const ZELLE_PX = 4;
/** So nah (Pixel) galt ein Feld als erreicht (fuehrungsschicht.ts bis 7.12.2026). */
const NAH = 1.5;
const SUCHGRENZE = 8192;
const NACHBARN: readonly Feld[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/** Die alte Breitensuche (erster kürzester Weg). */
export function wegAlt(start: Feld, ziele: readonly Feld[], frei: Begehbar): Feld[] | null {
  const k = (f: Feld) => `${f.x},${f.y}`;
  const zielmenge = new Set(ziele.map(k));
  if (zielmenge.has(k(start))) return [];
  const vorher = new Map<string, Feld | null>([[k(start), null]]);
  const schlange: Feld[] = [start];
  const startGesperrt = !frei(start.x, start.y);
  while (schlange.length > 0 && vorher.size < SUCHGRENZE) {
    const jetzt = schlange.shift() as Feld;
    for (const d of NACHBARN) {
      const n = { x: jetzt.x + d.x, y: jetzt.y + d.y };
      const schritt = (startGesperrt && jetzt === start) || (frei.schritt?.(jetzt, n) ?? true);
      if (vorher.has(k(n)) || !frei(n.x, n.y) || !schritt) continue;
      vorher.set(k(n), jetzt);
      if (zielmenge.has(k(n))) {
        const weg: Feld[] = [];
        for (let f: Feld | null = n; f && vorher.get(k(f)) !== null; f = vorher.get(k(f)) ?? null)
          weg.unshift(f);
        return weg;
      }
      schlange.push(n);
    }
  }
  return null;
}

/** Punkte und Blick je Stück, wie Held oder Figur sie früher gingen. */
export function gangAlt(
  anfang: Ort,
  start: Feld,
  weg: readonly Feld[],
  stand: Standlagen,
  held: boolean,
): { punkte: Ort[]; blicke: Blick[] } {
  const punkte: Ort[] = [anfang];
  const blicke: Blick[] = [];
  let feld = start;
  let p = anfang;
  for (const naechstes of weg) {
    const q = kachelpunkt(stand.punkt, naechstes, KACHEL);
    if (!held) {
      punkte.push(q);
      blicke.push(blickZu(feld, naechstes) ?? "unten");
    } else {
      // Erst waagerecht bis auf NAH, dann senkrecht: je ein Stück mit eigenem Blick.
      if (Math.abs(q.x - p.x) > NAH) {
        punkte.push({ x: q.x, y: p.y });
        blicke.push(q.x > p.x ? "rechts" : "links");
      }
      if (Math.abs(q.y - p.y) > NAH) {
        punkte.push(q);
        blicke.push(q.y > p.y ? "unten" : "oben");
      }
    }
    feld = naechstes;
    p = q;
  }
  return { punkte, blicke };
}

/** Steht der Fußkörper (12 × 4 Pixel) am Punkt p ganz auf freien Zellen? */
export function punktFreiFuerKoerper(frei: (zx: number, zy: number) => boolean, p: Ort): boolean {
  const links = Math.floor((p.x - KOERPER_HALB) / ZELLE_PX);
  const rechts = Math.ceil((p.x + KOERPER_HALB) / ZELLE_PX) - 1;
  const oben = Math.floor((p.y + KOERPER_OBEN) / ZELLE_PX);
  const unten = Math.ceil((p.y + KOERPER_UNTEN) / ZELLE_PX) - 1;
  for (let zy = oben; zy <= unten; zy++) {
    for (let zx = links; zx <= rechts; zx++) if (!frei(zx, zy)) return false;
  }
  return true;
}
