/**
 * Liest die Erfolge des Schach-Abenteuers (Feld `abenteuererfolge` der Nutzerdaten, seit
 * 6.12.2026) aus Rohdaten.
 *
 * Rolle im Gesamtbild: wie abenteuerplaetzeLesen.ts ein reines Lesen ohne Spielcode im Startpfad
 * (bau/startpfad.ts); der Speicher liest jede Nutzerdaten, auch in der Buch-Fassung. Unlesbares
 * fällt weg, doppelte Erfolge zählen einmal (der früheste Zeitpunkt bleibt).
 * Abhängigkeiten: abenteuer/schnittstelle/erfolge.ts.
 */
import {
  LEERER_ERFOLGSSTAND,
  type Erfolgseintrag,
  type Erfolgsstand,
} from "../abenteuer/schnittstelle/erfolge";

type Roh = Record<string, unknown>;

function istObjekt(wert: unknown): wert is Roh {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

/** Ein Eintrag mit Kennung und Zeitpunkt, sonst null. */
function eintragAus(roh: unknown): Erfolgseintrag | null {
  if (!istObjekt(roh) || typeof roh.kennung !== "string" || typeof roh.erreicht !== "string") {
    return null;
  }
  return { kennung: roh.kennung, erreicht: roh.erreicht };
}

/**
 * Der Erfolgsstand aus Rohdaten; fehlt das Feld (ältere Daten), ist er leer.
 * Beispiel: { erreicht: [{ kennung: "ersterSieg", erreicht: "2026-12-06T10:00:00Z" }, 3] } →
 * ein Erfolg, keine gesehenen Karten.
 */
export function erfolgsstandAus(roh: unknown): Erfolgsstand {
  if (!istObjekt(roh)) return LEERER_ERFOLGSSTAND;
  const gesehen = new Set<string>();
  const erreicht: Erfolgseintrag[] = [];
  for (const e of Array.isArray(roh.erreicht) ? roh.erreicht : []) {
    const eintrag = eintragAus(e);
    if (!eintrag || gesehen.has(eintrag.kennung)) continue;
    gesehen.add(eintrag.kennung);
    erreicht.push(eintrag);
  }
  const karten = Array.isArray(roh.kartenGesehen) ? roh.kartenGesehen : [];
  return {
    erreicht,
    kartenGesehen: [...new Set(karten.filter((k): k is string => typeof k === "string"))],
  };
}
