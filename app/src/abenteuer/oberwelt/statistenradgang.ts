/**
 * Regeln für Statisten mit Fahrrad (Wunsch des Autors, 28.12.2026): was sie tun, wie schnell sie
 * fahren, wann sie anhalten und wie viel Platz das längs liegende Rad braucht.
 * Rolle im Gesamtbild: reine Logik ohne Phaser (getestet in statistenradgang.test.ts) für belebung.ts,
 * belebungsbewegung.ts und belebungsschicht.ts; das Zeichnen steht in statistenrad.ts.
 * Abhängigkeiten: belebungsbewegung.ts (nur Typ).
 */
import type { Bewegung } from "./belebungsbewegung";

/** Was ein Statist mit seinem Rad tut. */
export type Statistenrad = "faehrt" | "schiebt";

/** Die Eigenschaft `rad` aus der Karte; Unbekanntes zählt nicht. Beispiel: „faehrt“ → „faehrt“. */
export function liesRad(text: string | undefined): Statistenrad | null {
  return text === "faehrt" || text === "schiebt" ? text : null;
}

/** Tempo beim Fahren in Kacheln je Sekunde: gemütlich, etwas langsamer als der Held (5,3). */
export const FAHRTEMPO = 4;
/** Halbe Länge eines Rads von der Seite, in Kartenpixeln. */
const HALBE_LAENGE = 14;
const KACHELPIXEL = 16;

interface Mitrad {
  readonly rad?: Statistenrad;
}

/** Von der Seite (links, rechts) liegt das Rad längs. */
function laengs(v: Mitrad, b: Pick<Bewegung, "richtung">): boolean {
  return v.rad !== undefined && (b.richtung === "links" || b.richtung === "rechts");
}

/** So viele Kacheln früher hält ein Radfahrer an: Das Vorderrad ist vor seinen Füßen. */
export function radvorlauf(v: Mitrad, b: Pick<Bewegung, "richtung">): number {
  return laengs(v, b) ? HALBE_LAENGE / KACHELPIXEL : 0;
}

/**
 * Die Sperrfläche `f` eines Statisten, mit Rad von der Seite auf dessen Länge verbreitert.
 * `kachel`: Größe einer Kachel in der Einheit von `f` (16 Pixel; 1, wenn `f` in Kacheln rechnet).
 * Beispiel: Fußstreifen x −6, 12 breit → mit Rad nach rechts x −14, 28 breit.
 */
export function radflaeche<F extends { readonly x: number; readonly breite: number }>(
  v: Mitrad,
  b: Pick<Bewegung, "richtung">,
  f: F,
  kachel = KACHELPIXEL,
): F {
  const halb = (HALBE_LAENGE * kachel) / KACHELPIXEL;
  if (!laengs(v, b) || f.breite >= 2 * halb) return f;
  return { ...f, x: -halb, breite: 2 * halb };
}

/** Derselbe Eintrag ohne Rad (kein Radbogen im Paket): Er geht zu Fuß, auch im Tempo. */
export function ohneRad<V extends Mitrad>(v: V): V {
  const kopie = { ...v };
  delete (kopie as { rad?: Statistenrad }).rad;
  return kopie;
}

/**
 * Rückt ein fahrender Radler höchstens ein Feld auf oder ab, während er seitlich fährt? Dann bleibt
 * sein Blick zur Seite (Straße mit Kachelstufen, Landstraße), statt für ein Feld umzuschwenken.
 */
export function spurwechsel(v: Mitrad, b: Pick<Bewegung, "richtung" | "ziel" | "y">): boolean {
  if (v.rad !== "faehrt" || !b.ziel || !laengs(v, b)) return false;
  return Math.abs(b.ziel.y - b.y) <= 1;
}

/**
 * Was der Held für einen fahrenden Radler auf seiner Bahn bedeutet (Befund V1, 28.12.2026: Auf der
 * Landstraße stand er 24 s genau unter dem Helden, drehte um und wieder zurück):
 * - „vorbei“: Beide überlappen schon (Held dort geladen) → weiterfahren, sonst löst es sich nie.
 * - „halten“: Held vor dem Rad, Weg nur in einer Richtung („durch“, Straße) → stehen bleiben wie ein
 *   Auto, nicht wenden; ist der Weg frei, geht es weiter.
 * - „sonst“: wie Fußgänger (kurz warten, dann umkehren).
 */
export type Heldlage = "vorbei" | "halten" | "sonst";

/** `ueberlappt`: Körper liegen übereinander; `imWeg`: Held vor dem Vorderrad. */
export function heldlage(
  v: Mitrad & { readonly weg?: { readonly art: string } },
  ueberlappt: boolean,
  imWeg: boolean,
): Heldlage {
  if (v.rad !== "faehrt") return "sonst";
  if (ueberlappt) return "vorbei";
  return imWeg && v.weg?.art === "durch" ? "halten" : "sonst";
}
