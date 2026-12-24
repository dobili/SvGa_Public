/**
 * Rücksicht des Verkehrs außer Sicht (Befund S3, 24.12.2026, Campus in Silicon Bay): Der Verkehr
 * hing dauerhaft, weil Statisten und Tiere nur nah am Bild gehen (belebungsschicht.ts) und weiter
 * weg stehen bleiben, auch mitten auf der Spur; das vorderste Auto wartete dort ewig, alle anderen
 * stauten sich dahinter. Zwei Regeln:
 * - Wer sich wegen der Entfernung nicht mehr bewegt, hält nicht auf einer Spur, sondern geht seinen
 *   Weg bis zum nächsten Feld daneben weiter (`spurfelder`, belebungsschicht.ts).
 * - Liegen Fahrzeug und Figur beide weit außerhalb des Bildes, wartet das Fahrzeug nicht
 *   (`unbeachtet`). Der Held und seine Begleiter zählen immer (verkehrsbelegung.ts).
 * Niemand sieht ein Fahrzeug durch eine Figur fahren: Der Abstand zum Bild wächst mit der Länge des
 * Fahrzeugs, und kommt die Figur dem Bild näher, während es noch über ihr steht, verschwindet es
 * (`Durchfahrten`).
 * Rolle im Gesamtbild: reine Regeln ohne Phaser. Abhängigkeiten: verkehrsroute.ts, verkehrssicht.ts,
 * bruecke.ts.
 */
import type { Feld } from "./belebung";
import { decksUeber, feldAufDeck, type Brueckenflaeche } from "./bruecke";
import { fahrzeugfelder, lageVon, type Belegt, type Fahrzeug, type Sicht } from "./verkehr";
import { laenge, lageBei, type Route } from "./verkehrsroute";
import { AUSSER_SICHT_RAND, ausserSicht, fahrzeugAusserSicht } from "./verkehrssicht";

/** Abstand der Stichproben entlang einer Route (Felder). */
const STICHPROBE = 0.5;
/** Felder Reserve zwischen „nicht beachtet“ und „das Fahrzeug darüber ragt ins Bild“. */
const RESERVE = 1;

/** Alle Felder („x,y“), über die Fahrzeuge der Routen fahren. Beispiel: (0, 5) bis (2, 5) → 3. */
export function spurfelder(routen: readonly Route[]): ReadonlySet<string> {
  const felder = new Set<string>();
  for (const r of routen) {
    const gesamt = laenge(r);
    for (let s = 0; s <= gesamt; s += STICHPROBE) {
      const l = lageBei(r, s);
      felder.add(`${Math.round(l.x)},${Math.round(l.y)}`);
    }
  }
  return felder;
}

/**
 * Steht oder geht dieser Statist oder dieses Tier auf einer Spur? Dort geht auch weiter, wer weit weg
 * vom Bild ist, bis zum nächsten Feld daneben. Eingabe: Lage in Kacheln, `spur` (Verkehrsschicht).
 */
export function aufSpur(b: Feld, u?: { readonly spur?: Belegt }): boolean {
  return u?.spur?.(Math.round(b.x), Math.round(b.y)) === true;
}

/**
 * Darf das Fahrzeug eine Figur auf diesem Feld übergehen? Nur wenn es selbst außer Sicht ist und die
 * Figur um mehr als seine Länge weiter draußen steht: So ragt es auch dann nicht ins Bild, wenn es
 * gerade über ihr ist. Story-Fahrten und Fahrzeuge mit Halt warten immer.
 * Beispiel: Pkw 3 Felder lang, Ausschnitt 0–8 × 0–18 (Quadrat −5 bis 13), Rand 2 + 3 + 1: Figur auf
 * (20, 9) → ja, auf (18, 9) → nein.
 */
export function unbeachtet(f: Fahrzeug, feld: Feld, sicht: Sicht): boolean {
  if (f.haltBei !== null || f.route.story) return false;
  const rand = AUSSER_SICHT_RAND + f.laenge + RESERVE;
  return ausserSicht(feld, sicht, rand) && fahrzeugAusserSicht(f, sicht);
}

/**
 * Felder unter den Fahrzeugen, vor denen Figuren warten: ohne die unter einer Brücke, denn dort steht
 * die Figur oben auf dem Deck.
 */
export function sperrfelder(
  fahrzeuge: readonly Fahrzeug[],
  decks: readonly Brueckenflaeche[],
  kachel: number,
): string[] {
  return fahrzeuge.flatMap((f) => {
    const ueber = decksUeber(lageVon(f).winkel, decks);
    return [...fahrzeugfelder([f])].filter((feld) => {
      const [x = 0, y = 0] = feld.split(",").map(Number);
      return !feldAufDeck(x, y, ueber, kachel);
    });
  });
}

/** Was unter einem Fahrzeug steht: niemand, nur Unbeachtete oder jemand, der zählt. */
export type Darunter = "niemand" | "unbeachtet" | "beachtet";

/** Prüft die Felder unter dem Fahrzeug („x,y“); `belegt` mit Fahrzeug zählt nur Beachtete. */
export function darunter(f: Fahrzeug, felder: Iterable<string>, belegt: Belegt): Darunter {
  let aus: Darunter = "niemand";
  for (const feld of felder) {
    const [x = 0, y = 0] = feld.split(",").map(Number);
    if (!belegt(x, y)) continue;
    if (belegt(x, y, f)) return "beachtet";
    aus = "unbeachtet";
  }
  return aus;
}

/**
 * Merkt sich die Fahrzeuge, die gerade außer Sicht über jemandem stehen. Kommt er dem Bild näher
 * (der Held läuft hin, die Kamera schwenkt), gibt `zuRaeumen` das Fahrzeug aus, bevor es im Bild ist.
 */
export class Durchfahrten {
  private readonly ids = new Set<number>();

  /** `felderUnter`: Felder unter einem Fahrzeug jetzt. Ausgabe: Fahrzeuge, die verschwinden müssen. */
  zuRaeumen(
    fahrzeuge: readonly Fahrzeug[],
    felderUnter: (f: Fahrzeug) => Iterable<string>,
    belegt: Belegt,
    sicht: Sicht,
  ): Fahrzeug[] {
    return fahrzeuge.filter((f) => {
      if (!this.ids.has(f.id) && !fahrzeugAusserSicht(f, sicht)) return false; // im Bild: nie darüber
      const lage = darunter(f, felderUnter(f), belegt);
      const weg = lage === "beachtet" && this.ids.has(f.id);
      if (lage === "unbeachtet") this.ids.add(f.id);
      else this.ids.delete(f.id);
      return weg;
    });
  }
}
