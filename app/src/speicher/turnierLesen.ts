/**
 * Liest den Stand des Monatsturniers (Feld `turnier`, 6.12.2026) aus gespeicherten Rohdaten.
 *
 * Rolle im Gesamtbild: Teil der Umwandlung in speicher/format.ts (aktuellesFormatAus). Das Feld
 * kam ohne neue Formatversion dazu wie `profil`: Ältere Stände haben es nicht und lesen sich als
 * leerer Stand. Was nicht passt, fällt weg: ein Turnier ohne fünf Bots mit Zahl, eine Partie mit
 * unbekanntem Bot oder ungültigen Punkten, eine Ehrung ohne Monat.
 * Abhängigkeiten: training/monatsturnier.ts (Typen, leerer Stand), spiel/elomodell.ts.
 */
import { WERTUNGSTEMPI, type Wertungstempo } from "../spiel/elomodell";
import type { Punktwert } from "../spiel/wertung";
import {
  LEERER_TURNIERSTAND,
  TURNIERBOTS,
  type Monatsturnier,
  type Turnierehrung,
  type Turnierpartie,
  type Turnierstand,
} from "../training/monatsturnier";

type Roh = Readonly<Record<string, unknown>>;

/** Monat „JJJJ-MM“. */
const MONATSMUSTER = /^\d{4}-(0[1-9]|1[0-2])$/;

function istObjekt(wert: unknown): wert is Roh {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function zahl(wert: unknown): number | null {
  return typeof wert === "number" && Number.isFinite(wert) ? wert : null;
}

function tempoAus(wert: unknown): Wertungstempo | null {
  return WERTUNGSTEMPI.find((t) => t === wert) ?? null;
}

function punktwertAus(wert: unknown): Punktwert | null {
  return wert === 0 || wert === 0.5 || wert === 1 ? wert : null;
}

/** Eine eigene Partie; null, wenn Bot oder Punkte nicht passen. */
function partieAus(roh: unknown, bots: readonly string[]): Turnierpartie | null {
  if (!istObjekt(roh) || typeof roh.bot !== "string" || !bots.includes(roh.bot)) return null;
  const punkte = punktwertAus(roh.punkte);
  if (punkte === null) return null;
  const partieId = typeof roh.partieId === "string" ? roh.partieId : null;
  return { bot: roh.bot, punkte, partieId, datum: typeof roh.datum === "string" ? roh.datum : "" };
}

/** Die eigenen Partien: je Bot höchstens eine (die erste gilt). */
function partienAus(roh: unknown, bots: readonly string[]): Turnierpartie[] {
  if (!Array.isArray(roh)) return [];
  const liste: Turnierpartie[] = [];
  for (const eintrag of roh) {
    const partie = partieAus(eintrag, bots);
    if (partie && !liste.some((p) => p.bot === partie.bot)) liste.push(partie);
  }
  return liste;
}

function laeuftAus(roh: unknown, bots: readonly string[]): Monatsturnier["laeuft"] {
  if (!istObjekt(roh) || typeof roh.bot !== "string" || typeof roh.partieId !== "string")
    return null;
  return bots.includes(roh.bot) ? { bot: roh.bot, partieId: roh.partieId } : null;
}

/** Fünf verschiedene Bots mit je einer Zahl; sonst null. */
function feldAus(roh: Roh): { bots: string[]; staerken: number[] } | null {
  const bots = Array.isArray(roh.bots)
    ? roh.bots.filter((b): b is string => typeof b === "string")
    : [];
  const staerken = Array.isArray(roh.staerken) ? roh.staerken.flatMap((s) => zahl(s) ?? []) : [];
  if (bots.length !== TURNIERBOTS || new Set(bots).size !== TURNIERBOTS) return null;
  return staerken.length === TURNIERBOTS ? { bots, staerken } : null;
}

/** Ein Turnier aus Rohdaten; null, wenn Monat, Zeitklasse oder Feld fehlen. */
export function monatsturnierAus(roh: unknown): Monatsturnier | null {
  if (!istObjekt(roh) || typeof roh.monat !== "string" || !MONATSMUSTER.test(roh.monat))
    return null;
  const tempo = tempoAus(roh.tempo);
  const feld = feldAus(roh);
  const wertung = zahl(roh.wertung);
  if (!tempo || !feld || wertung === null) return null;
  return {
    monat: roh.monat,
    tempo,
    wertung: Math.round(wertung),
    ...feld,
    partien: partienAus(roh.partien, feld.bots),
    laeuft: laeuftAus(roh.laeuft, feld.bots),
    angemeldet: typeof roh.angemeldet === "string" ? roh.angemeldet : "",
  };
}

function ehrungAus(roh: unknown): Turnierehrung | null {
  if (!istObjekt(roh) || typeof roh.monat !== "string" || !MONATSMUSTER.test(roh.monat))
    return null;
  const tempo = tempoAus(roh.tempo);
  const platz = zahl(roh.platz);
  const punkte = zahl(roh.punkte);
  const partien = zahl(roh.partien);
  if (!tempo || platz === null || platz < 1 || punkte === null || partien === null) return null;
  return {
    monat: roh.monat,
    tempo,
    platz: Math.round(platz),
    punkte,
    partien: Math.round(partien),
  };
}

/**
 * Der Turnierstand aus Rohdaten.
 * Beispiel: { aktuell: { monat: "2026-12", … }, historie: [{ monat: "2026-11", platz: 2, … }] }
 * → derselbe Stand; fehlend oder kaputt → leerer Stand. Je Monat bleibt eine Ehrung (die erste).
 */
export function turnierstandAus(roh: unknown): Turnierstand {
  if (!istObjekt(roh)) return LEERER_TURNIERSTAND;
  const historie: Turnierehrung[] = [];
  for (const eintrag of Array.isArray(roh.historie) ? roh.historie : []) {
    const ehrung = ehrungAus(eintrag);
    if (ehrung && !historie.some((e) => e.monat === ehrung.monat)) historie.push(ehrung);
  }
  historie.sort((a, b) => a.monat.localeCompare(b.monat));
  return { aktuell: monatsturnierAus(roh.aktuell), historie };
}
