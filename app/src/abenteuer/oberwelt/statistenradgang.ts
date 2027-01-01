/**
 * Regeln für Statisten mit Fahrrad (Wunsch des Autors, 28.12.2026): was sie tun, wie schnell sie
 * fahren, wann sie anhalten und wie viel Platz das längs liegende Rad braucht.
 * Rolle im Gesamtbild: reine Logik ohne Phaser (getestet in statistenradgang.test.ts) für belebung.ts,
 * belebungsbewegung.ts und belebungsschicht.ts; das Zeichnen steht in statistenrad.ts.
 * Abhängigkeiten: heldkoerper.ts, belebungsbewegung.ts (nur Typ).
 */
import type { Feld } from "./belebung";
import type { Bewegung } from "./belebungsbewegung";
import { KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";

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
 * Beispiel: Fußstreifen x −6, 12 breit → mit Rad nach rechts x −14, 28 breit.
 */
export function radflaeche<F extends { readonly x: number; readonly breite: number }>(
  v: Mitrad,
  b: Pick<Bewegung, "richtung">,
  f: F,
): F {
  if (!laengs(v, b) || f.breite >= 2 * HALBE_LAENGE) return f;
  return { ...f, x: -HALBE_LAENGE, breite: 2 * HALBE_LAENGE };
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

/** So viele Kacheln vor dem Vorderrad muss frei sein. */
const FREI_VORN = 1.3;
/**
 * So weit neben der Bahn (Kacheln) zählt jemand vor dem Rad noch als im Weg. Warum: Ohne diesen
 * Streifen hielt er nur vor dem, der genau auf seiner Linie stand, und streifte den Helden, der ein
 * paar Pixel daneben stand (Landstraße, Kachel (6, 17), 1.1.2027).
 */
const FREI_SEITLICH = 6 / KACHELPIXEL;
/** Bloßes Anstoßen ist kein Überlappen (Kacheln). */
const ANSTOSS = 1 / KACHELPIXEL;

interface Spanne {
  readonly links: number;
  readonly rechts: number;
  readonly oben: number;
  readonly unten: number;
}

/** Der Fußstreifen einer Person (heldkoerper.ts) in Kacheln, seitlich auf `halb` gestreckt. */
function streifen(p: Feld, halb = KOERPER_HALB / KACHELPIXEL): Spanne {
  return {
    links: p.x - halb,
    rechts: p.x + halb,
    oben: p.y + KOERPER_OBEN / KACHELPIXEL,
    unten: p.y + KOERPER_UNTEN / KACHELPIXEL,
  };
}

function schneidet(a: Spanne, b: Spanne): boolean {
  const quer = Math.min(a.rechts, b.rechts) - Math.max(a.links, b.links);
  const laengsweg = Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben);
  return quer > ANSTOSS && laengsweg > ANSTOSS;
}

/** Die Fläche, die vor dem Rad frei sein muss: ein breiter Streifen ab dem Vorderrad. */
function freiraum(b: Pick<Bewegung, "richtung">, rad: Spanne): Spanne {
  const s = FREI_SEITLICH;
  switch (b.richtung) {
    case "rechts":
      return {
        links: rad.rechts,
        rechts: rad.rechts + FREI_VORN,
        oben: rad.oben - s,
        unten: rad.unten + s,
      };
    case "links":
      return {
        links: rad.links - FREI_VORN,
        rechts: rad.links,
        oben: rad.oben - s,
        unten: rad.unten + s,
      };
    case "unten":
      return {
        links: rad.links - s,
        rechts: rad.rechts + s,
        oben: rad.unten,
        unten: rad.unten + FREI_VORN,
      };
    case "oben":
      return {
        links: rad.links - s,
        rechts: rad.rechts + s,
        oben: rad.oben - FREI_VORN,
        unten: rad.oben,
      };
  }
}

/**
 * Was Held und Begleiter für einen Radler (fahrend oder schiebend) auf seiner Bahn bedeuten:
 * - „halten“: Jemand ist vor dem Rad, der Weg geht nur in eine Richtung („durch“, Straße) → stehen
 *   bleiben wie ein Auto, nicht wenden; ist der Weg frei, geht es weiter.
 * - „warten“: dasselbe auf einem Weg hin und zurück → kurz warten, dann umkehren wie Fußgänger.
 * - „vorbei“: Sie überlappen schon (Held dort geladen) → weiterfahren, sonst löst es sich nie (Befund
 *   V1, 28.12.2026: Er stand 24 s genau unter dem Helden).
 * - „frei“: niemand im Weg. null: kein Rad, es gelten die Regeln der Fußgänger.
 * Beispiel: Rad auf (4, 17) nach rechts, Held auf (6, 16.6) → „halten“; Held auf (6, 16) → „frei“.
 */
export type Radlage = "halten" | "warten" | "vorbei" | "frei";

/** Steht der Radler, weil jemand im Weg ist? */
export function haeltAn(lage: Radlage): boolean {
  return lage === "halten" || lage === "warten";
}

/** Eingaben: Statist, seine Bewegung, Held und Begleiter (Kacheln). */
export function radlage(
  v: Mitrad & { readonly weg?: { readonly art: string } },
  b: Pick<Bewegung, "richtung" | "x" | "y">,
  personen: readonly Feld[],
): Radlage | null {
  if (v.rad === undefined) return null;
  const rad = streifen(b, laengs(v, b) ? HALBE_LAENGE / KACHELPIXEL : undefined);
  const vorn = freiraum(b, rad);
  const ueberlappt = (p: Feld) => schneidet(rad, streifen(p));
  if (personen.some((p) => !ueberlappt(p) && schneidet(vorn, streifen(p))))
    return v.weg?.art === "durch" ? "halten" : "warten";
  return personen.some(ueberlappt) ? "vorbei" : "frei";
}
