/**
 * Typ und Lesen der Taktikwertung (Feld `fortschritt.taktikwertung`, 22.12.2026).
 *
 * Rolle im Gesamtbild: Zusätzliches Feld ohne neue Formatversion wie „warum“ und „kapiteltests“:
 * Ältere Stände ohne Feld bekommen den leeren Stand, alles andere bleibt. Eigene Datei, damit
 * format.ts sie lesen kann, ohne die Rechnung (training/taktikwertung.ts) zu laden.
 * Abhängigkeiten: keine.
 */

/** Der Stand am Ende eines Tages, an dem Aufgaben zählten. */
export interface Taktiktag {
  /** „2026-12-22“ (Ortszeit). */
  readonly tag: string;
  readonly zahl: number;
}

export interface Taktikwertung {
  /** Die Zahl, ungerundet; null, solange keine Aufgabe zählte. */
  readonly zahl: number | null;
  readonly aufgaben: number;
  readonly hoechste: number | null;
  /** Kennungen der zuletzt gewerteten Aufgaben, damit keine zweimal zählt. */
  readonly gewertet: readonly string[];
  /** Je Übungstag ein Punkt, der älteste zuerst. */
  readonly verlauf: readonly Taktiktag[];
}

export const LEERE_TAKTIKWERTUNG: Taktikwertung = {
  zahl: null,
  aufgaben: 0,
  hoechste: null,
  gewertet: [],
  verlauf: [],
};

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function istZahl(wert: unknown): wert is number {
  return typeof wert === "number" && Number.isFinite(wert);
}

function tagAus(roh: unknown): Taktiktag[] {
  if (!istObjekt(roh) || typeof roh.tag !== "string" || !istZahl(roh.zahl)) return [];
  return /^\d{4}-\d{2}-\d{2}$/.test(roh.tag) ? [{ tag: roh.tag, zahl: roh.zahl }] : [];
}

/**
 * Die Taktikwertung aus Rohdaten. Beispiel: Feld fehlt → leerer Stand; einzelne kaputte Punkte des
 * Verlaufs fallen weg, der Rest bleibt.
 */
export function taktikwertungAus(roh: unknown): Taktikwertung {
  if (!istObjekt(roh) || !istZahl(roh.zahl)) return LEERE_TAKTIKWERTUNG;
  const liste = (wert: unknown): readonly unknown[] => (Array.isArray(wert) ? wert : []);
  return {
    zahl: roh.zahl,
    aufgaben: istZahl(roh.aufgaben) ? Math.max(0, Math.round(roh.aufgaben)) : 0,
    hoechste: istZahl(roh.hoechste) ? roh.hoechste : roh.zahl,
    gewertet: liste(roh.gewertet).filter((k): k is string => typeof k === "string"),
    verlauf: liste(roh.verlauf).flatMap(tagAus),
  };
}
