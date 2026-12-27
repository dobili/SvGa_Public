/**
 * „Blick zum Coach“ (Idee des Autors, 27.12.2026; docs/spiel/29_Tischgespraech.md, Abschnitt 10):
 * Sieht der Held zu Ambrose hinüber, zeigt dessen Gesicht, wie er die Partie empfindet.
 *
 * Rolle im Gesamtbild: reine Regeln ohne React. anbindung/Coachblick.tsx zeichnet den kleinen
 * Ambrose im Fuß und zeigt das Gesicht im Kopf der Partie.
 * Warum so träge: Ein Gesicht, das sofort reagiert, verriete den Zug, der gerade kippte. Mit drei
 * eigenen Zügen Fenster geschah das in 36 nachgespielten Seiten fast nie (einmal). Und es sagt nur, was der Leser
 * selbst zählen kann: ohne sichtbaren Materialunterschied bleibt es ruhig, sonst wäre es eine
 * kostenlose Karte „Waage“.
 * Buchbezug: Kapitel 1, Faustwerte der Figuren.
 * Abhängigkeiten: schnittstelle/spielstand.ts (Typ).
 */
import type { Partiekarten } from "../schnittstelle/spielstand";

/** Schwellen: Gewinnchance des Helden in Prozent, Material in Bauerneinheiten. */
export const COACHREGELN = {
  /** So viele Stellungen in Folge, in denen der Held am Zug war, zählen. */
  fenster: 3,
  zufriedenAb: 75,
  besorgtBis: 25,
  /** Zurück zu ruhig, wenn alle drei darunter (oder darüber) liegen. */
  nichtMehrZufrieden: 67,
  nichtMehrBesorgt: 33,
  ausgeglichen: 50,
  material: 1,
  /** Vorher bleibt er ruhig: nach so vielen eigenen Zügen des Helden. */
  abZug: 6,
} as const;

/** Gesicht als Stimmung des Porträts; null ist das ruhige Gesicht. Andere zeigt er nie. */
export type Coachgesicht = "laechelt" | "nachdenklich" | null;

/** Eine Stellung, in der der Held am Zug war. */
export interface Coachstellung {
  /** Gewinnchance des Helden in Prozent; null, solange sie nicht gerechnet ist. */
  readonly chance: number | null;
  /** Materialbilanz des Helden in Bauerneinheiten. */
  readonly bilanz: number;
}

/** Das Gesicht nach einem vollständigen Fenster. */
function naechstes(
  bisher: Coachgesicht,
  fenster: readonly { chance: number; bilanz: number }[],
): Coachgesicht {
  const r = COACHREGELN;
  const alle = (pruefe: (s: { chance: number; bilanz: number }) => boolean) =>
    fenster.every(pruefe);
  if (alle((s) => s.chance >= r.zufriedenAb && s.bilanz >= r.material)) return "laechelt";
  if (alle((s) => s.chance <= r.besorgtBis && s.bilanz <= -r.material)) return "nachdenklich";
  const beideSeiten =
    fenster.some((s) => s.chance > r.ausgeglichen) &&
    fenster.some((s) => s.chance < r.ausgeglichen);
  if (bisher === null || beideSeiten) return null;
  // Ist der Unterschied am Brett nicht mehr zu sehen, verriete das Gesicht mehr als das Material.
  if (bisher === "laechelt")
    return alle((s) => s.chance < r.nichtMehrZufrieden) || alle((s) => s.bilanz < r.material)
      ? null
      : bisher;
  return alle((s) => s.chance > r.nichtMehrBesorgt) || alle((s) => s.bilanz > -r.material)
    ? null
    : bisher;
}

/**
 * Ambroses Gesicht nach dem bisherigen Verlauf.
 *
 * Eingabe: alle Stellungen mit dem Helden am Zug, seit Beginn der Partie. Damit wechselt es nur, wenn
 * der Gegner geantwortet hat.
 * Beispiel: drei Stellungen mit 80, 78 und 90 % und einem Springer mehr → „laechelt“; danach einmal
 * 60 % → es bleibt; dreimal unter 67 % → ruhig.
 * Sonderfälle: Fehlt im Fenster ein Wert, bleibt das Gesicht stehen; nach dem Neuladen ist es ruhig,
 * bis drei Werte da sind.
 */
export function coachgesicht(stellungen: readonly Coachstellung[]): Coachgesicht {
  const { fenster, abZug } = COACHREGELN;
  let gesicht: Coachgesicht = null;
  // Vor der Stellung mit Index i hat der Held i Züge gemacht.
  for (let i = Math.max(abZug, fenster - 1); i < stellungen.length; i++) {
    const sicht = stellungen
      .slice(i - fenster + 1, i + 1)
      .flatMap(({ chance, bilanz }) => (chance === null ? [] : [{ chance, bilanz }]));
    if (sicht.length === fenster) gesicht = naechstes(gesicht, sicht);
  }
  return gesicht;
}

const WAAGE = "waage";

/**
 * Hat der Held in dieser Stellung die Waage befragt? Dann bleibt Ambrose ruhig, damit sein träges
 * Gesicht der Karte nicht widerspricht.
 * Beispiel: Waage bei Halbzug 20 eingesetzt, der Held hat seitdem nicht gezogen → ja.
 */
export function waageBefragt(karten: Partiekarten | null, vomHelden: readonly boolean[]): boolean {
  const seitdemKeinZug = (halbzug: number) => !vomHelden.slice(halbzug).includes(true);
  return (karten?.gespielt ?? []).some(
    (k) =>
      k.kennung === WAAGE &&
      [k.halbzug, ...(k.einsaetze ?? []).map((e) => e.halbzug)].some(seitdemKeinZug),
  );
}
