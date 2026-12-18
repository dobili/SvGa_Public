/**
 * Der Wertungsverlauf aus gespeicherten Rohdaten (Spielstand, Feld `wertung`).
 *
 * Rolle im Gesamtbild: speicher/partienLesen.ts liest den Spielstand und holt sich hier den
 * Verlauf. Beim Lesen wird er nach der geltenden Regel neu gerechnet (spiel/wertung.ts,
 * nachgerechnet): Seit 18.12.2026 entsteht die Wertung in den ersten zehn Partien einer
 * Zeitklasse anders (spiel/wertungsanfang.ts), und ältere Verläufe sollen sich sofort einpendeln
 * (Befund des Autors, glückliche erste Blitzpartie mit 2800).
 * Abhängigkeiten: spiel/wertung.ts, spiel/elomodell.ts, speicher/partieeintrag.ts.
 */
import { WERTUNGSTEMPI } from "../spiel/elomodell";
import {
  MAX_WERTUNGSPUNKTE,
  nachgerechnet,
  OHNE_PHASEN,
  type Punktwert,
  type Wertungspunkt,
} from "../spiel/wertung";
import type { Partieeintrag } from "./partieeintrag";

type Roh = Record<string, unknown>;

const ERGEBNISSE: readonly Punktwert[] = [0, 0.5, 1];

function istObjekt(wert: unknown): wert is Roh {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function istZahl(wert: unknown): wert is number {
  return typeof wert === "number" && Number.isFinite(wert);
}

/** Ein Wertungspunkt aus Rohdaten; null, wenn ein Feld fehlt oder nicht passt. */
function wertungspunktAus(roh: unknown): Wertungspunkt | null {
  if (!istObjekt(roh) || typeof roh.partieId !== "string" || typeof roh.zeit !== "string") {
    return null;
  }
  if (!istZahl(roh.gegner) || !istZahl(roh.wertung)) return null;
  const ergebnis = ERGEBNISSE.find((e) => e === roh.ergebnis);
  if (ergebnis === undefined) return null;
  const ph = istObjekt(roh.phasen) ? roh.phasen : {};
  const zahlOderNull = (w: unknown) => (istZahl(w) ? w : null);
  // Zeitklasse seit 0.2.125; ältere Punkte ohne Angabe zählen als Schnellschach (tempoDesPunkts).
  const tempo = WERTUNGSTEMPI.find((t) => t === roh.tempo);
  return {
    partieId: roh.partieId,
    zeit: roh.zeit,
    gegner: roh.gegner,
    ergebnis,
    wertung: roh.wertung,
    ...(tempo ? { tempo } : {}),
    phasen: {
      eroeffnung: zahlOderNull(ph.eroeffnung) ?? OHNE_PHASEN.eroeffnung,
      mittelspiel: zahlOderNull(ph.mittelspiel) ?? OHNE_PHASEN.mittelspiel,
      endspiel: zahlOderNull(ph.endspiel) ?? OHNE_PHASEN.endspiel,
    },
  };
}

/**
 * Der Verlauf aus Rohdaten, höchstens MAX_WERTUNGSPUNKTE, nach der geltenden Regel neu gerechnet
 * mit den Zügen der gelesenen Partien. Ungültige Punkte fallen weg; ohne Liste leer.
 * Beispiel: drei Blitzpunkte 2800, 2790, 2770, Züge der Partien etwa 1350 → etwa 1350 bis 1360.
 */
export function wertungAus(
  roh: unknown,
  partien: readonly Partieeintrag[],
): readonly Wertungspunkt[] {
  if (!Array.isArray(roh)) return [];
  const punkte = roh.map(wertungspunktAus).filter((w): w is Wertungspunkt => w !== null);
  return nachgerechnet(punkte.slice(-MAX_WERTUNGSPUNKTE), partien);
}
