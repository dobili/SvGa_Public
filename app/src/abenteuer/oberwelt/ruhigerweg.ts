/**
 * Ruhiger Weg: unter allen kürzesten Kachelwegen der mit den wenigsten Richtungswechseln.
 *
 * Warum (Befund des Autors, 7.12.2026, Spieltest P7): Die Breitensuche der geführten Wege
 * (gefuehrterweg.ts, wegZu) nahm den ersten kürzesten Weg, den sie fand. Um Möbel, Figuren und
 * Geländer herum war das oft eine Treppe (rechts, unten, rechts, unten …): Der Held drehte sich
 * auf jedem Feld, „wild nach links und rechts“. Gleich lange Wege mit einem Knick sehen aus, als
 * wüsste die Figur, wohin sie geht. Die Länge bleibt die kürzeste (die Gehdauer der Dialoge,
 * pipeline/abenteuer/gehdauer.py, rechnet damit).
 * Wie: Breitensuche bis zur Schicht des ersten Ziels, dann je Kachel und Richtung die kleinste
 * Zahl der Wechsel über die Vorgänger der vorigen Schicht (dynamische Programmierung in der
 * Reihenfolge der Suche). Bei Gleichstand gewinnt das Ziel, das die Suche zuerst fand.
 * Rolle im Gesamtbild: reine Logik für gefuehrterweg.ts (wegZu); dieselbe Regel im Prüfwerkzeug
 * gehweg.karten.test.ts.
 * Abhängigkeiten: standlage.ts (nur der Typ der Abfrage mit Schritten).
 * Beispiel: 3 × 3 freie Kacheln, Start (0, 0), Ziel (2, 2) → rechts, rechts, unten, unten (ein
 * Knick), nicht rechts, unten, rechts, unten.
 */
import type { Begehbar } from "./standlage";

interface Ort {
  readonly x: number;
  readonly y: number;
}

/** Die vier Richtungen in fester Reihenfolge (waagerecht zuerst, wie die Laufwege). */
const RICHTUNGEN: readonly Ort[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

const schluessel = (f: Ort) => `${f.x},${f.y}`;
/** Vorgänger ist der Start; die Einträge des Starts selbst. */
const VOM_START = -1;
const AM_START = -2;

/** Bester Stand einer Kachel, wenn man sie in einer Richtung betritt: Wechsel und Vorgängerrichtung. */
interface Ankunft {
  readonly wechsel: number;
  /** Richtung, mit der der Vorgänger betreten wurde; VOM_START: der Vorgänger ist der Start. */
  readonly vorher: number;
}

/** Breitensuche: Abstände und Reihenfolge bis einschließlich der Schicht des ersten Ziels. */
function schichten(
  start: Ort,
  ziele: ReadonlySet<string>,
  frei: Begehbar,
  grenze: number,
  schritt: (von: Ort, nach: Ort) => boolean,
): { abstand: Map<string, number>; reihe: Ort[]; ziel: number } {
  const abstand = new Map<string, number>([[schluessel(start), 0]]);
  const reihe: Ort[] = [start];
  let ziel = Number.POSITIVE_INFINITY;
  for (let i = 0; i < reihe.length && abstand.size < grenze; i++) {
    const jetzt = reihe[i] as Ort;
    const d = abstand.get(schluessel(jetzt)) ?? 0;
    if (d >= ziel) break;
    for (const r of RICHTUNGEN) {
      const n = { x: jetzt.x + r.x, y: jetzt.y + r.y };
      const k = schluessel(n);
      if (abstand.has(k) || !frei(n.x, n.y) || !schritt(jetzt, n)) continue;
      abstand.set(k, d + 1);
      reihe.push(n);
      if (ziele.has(k)) ziel = d + 1;
    }
  }
  return { abstand, reihe, ziel };
}

/**
 * Kürzester Weg mit den wenigsten Richtungswechseln vom Start zu einem der Ziele. Eingaben wie
 * wegZu (gefuehrterweg.ts): Start (darf gesperrt sein), Ziele, Abfrage „Kachel frei?“ mit
 * optionaler Schrittabfrage, Suchgrenze. Ausgabe: die Kacheln nach dem Start bis zum Ziel; [] wenn
 * der Start ein Ziel ist; null ohne Weg.
 * Beispiel: siehe Dateikopf.
 */
export function ruhigerWeg(
  start: Ort,
  ziele: readonly Ort[],
  frei: Begehbar,
  grenze: number,
): Ort[] | null {
  const zielmenge = new Set(ziele.map(schluessel));
  if (zielmenge.has(schluessel(start))) return [];
  const startGesperrt = !frei(start.x, start.y);
  const schritt = (von: Ort, nach: Ort): boolean =>
    (startGesperrt && von.x === start.x && von.y === start.y) ||
    (frei.schritt?.(von, nach) ?? true);
  const { abstand, reihe, ziel } = schichten(start, zielmenge, frei, grenze, schritt);
  if (!Number.isFinite(ziel)) return null;
  const beste = new Map<string, Ankunft[]>();
  // Am Start zählt jede Richtung ohne Wechsel.
  beste.set(
    schluessel(start),
    RICHTUNGEN.map(() => ({ wechsel: 0, vorher: AM_START })),
  );
  for (const kachel of reihe.slice(1)) {
    const d = abstand.get(schluessel(kachel)) ?? 0;
    const eintraege: Ankunft[] = [];
    RICHTUNGEN.forEach((r, ri) => {
      const v = { x: kachel.x - r.x, y: kachel.y - r.y };
      const davor = beste.get(schluessel(v));
      if (!davor || abstand.get(schluessel(v)) !== d - 1 || !schritt(v, kachel)) return;
      eintraege[ri] = besteAnkunft(davor, ri);
    });
    beste.set(schluessel(kachel), eintraege);
  }
  return rueckweg(beste, reihe, abstand, zielmenge, ziel);
}

/** Die beste Ankunft in Richtung `ri` aus den Ankünften des Vorgängers (am Start ohne Wechsel). */
function besteAnkunft(davor: readonly Ankunft[], ri: number): Ankunft {
  let bester: Ankunft = { wechsel: Number.POSITIVE_INFINITY, vorher: VOM_START };
  davor.forEach((a, vi) => {
    if (!a) return;
    const amStart = a.vorher === AM_START;
    const kosten = a.wechsel + (amStart || vi === ri ? 0 : 1);
    if (kosten < bester.wechsel) bester = { wechsel: kosten, vorher: amStart ? VOM_START : vi };
  });
  return bester;
}

/** Wählt das Ziel mit den wenigsten Wechseln und geht die Richtungen zurück bis zum Start. */
function rueckweg(
  beste: ReadonlyMap<string, readonly Ankunft[]>,
  reihe: readonly Ort[],
  abstand: ReadonlyMap<string, number>,
  zielmenge: ReadonlySet<string>,
  ziel: number,
): Ort[] {
  let ende: { feld: Ort; ri: number; wechsel: number } | null = null;
  for (const kachel of reihe) {
    const k = schluessel(kachel);
    if (!zielmenge.has(k) || abstand.get(k) !== ziel) continue;
    (beste.get(k) ?? []).forEach((a, ri) => {
      if (a && (!ende || a.wechsel < ende.wechsel)) ende = { feld: kachel, ri, wechsel: a.wechsel };
    });
  }
  const weg: Ort[] = [];
  let jetzt = ende as { feld: Ort; ri: number } | null;
  while (jetzt) {
    weg.unshift(jetzt.feld);
    const r = RICHTUNGEN[jetzt.ri] as Ort;
    const vorher = { x: jetzt.feld.x - r.x, y: jetzt.feld.y - r.y };
    const a = beste.get(schluessel(jetzt.feld))?.[jetzt.ri];
    jetzt = a && a.vorher !== VOM_START ? { feld: vorher, ri: a.vorher } : null;
  }
  return weg;
}
