/**
 * Typ und Lesen der Kapiteltests aus Rohdaten (Feld `fortschritt.kapiteltests`, 6.12.2026).
 *
 * Rolle im Gesamtbild: Eigene Datei ohne weitere Abhängigkeiten, damit format.ts sie lesen kann,
 * ohne die Rechnungen des Tests (speicher/kapiteltests.ts) zu laden, die selbst format.ts brauchen.
 * Abhängigkeiten: keine.
 */
/** Ergebnis der Tests eines Kapitels. */
export interface Kapiteltestergebnis {
  readonly versuche: number;
  /** Bestes Ergebnis: richtige Antworten von so vielen Aufgaben. */
  readonly besteRichtig: number;
  readonly besteGesamt: number;
  /** Datum (ISO 8601) des ersten bestandenen Versuchs, sonst null. */
  readonly bestanden: string | null;
  /** Datum des letzten Versuchs. */
  readonly zuletzt: string;
}

export type Kapiteltests = Readonly<Record<string, Kapiteltestergebnis>>;

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function ganzeZahl(wert: unknown): number {
  return typeof wert === "number" && Number.isInteger(wert) && wert >= 0 ? wert : 0;
}

/** Ein Ergebnis aus Rohdaten; Unpassendes wird null, „richtig“ höchstens „gesamt“. */
function ergebnisAus(roh: unknown): Kapiteltestergebnis | null {
  if (!istObjekt(roh)) return null;
  const besteGesamt = ganzeZahl(roh.besteGesamt);
  return {
    versuche: ganzeZahl(roh.versuche),
    besteRichtig: Math.min(ganzeZahl(roh.besteRichtig), besteGesamt),
    besteGesamt,
    bestanden: typeof roh.bestanden === "string" ? roh.bestanden : null,
    zuletzt: typeof roh.zuletzt === "string" ? roh.zuletzt : "",
  };
}

/**
 * Die Kapiteltests aus Rohdaten (Feld fehlt in älteren Ständen → leer).
 * Beispiel: { "7": { versuche: 2, besteRichtig: 8, besteGesamt: 10, … } } → dasselbe;
 * { "x": {…}, "7": "kaputt" } → {} (nur Kapitelnummern mit gültigem Ergebnis).
 */
export function kapiteltestsAus(roh: unknown): Kapiteltests {
  if (!istObjekt(roh)) return {};
  const ergebnis: Record<string, Kapiteltestergebnis> = {};
  for (const [kapitel, wert] of Object.entries(roh)) {
    const gelesen = ergebnisAus(wert);
    if (gelesen && /^\d{1,2}$/.test(kapitel)) ergebnis[kapitel] = gelesen;
  }
  return ergebnis;
}
