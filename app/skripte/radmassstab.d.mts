// Typen zu skripte/radmassstab.mjs, damit der Komponententest sie ohne any nutzen kann.

/** Faktoren aus figurhoehen.json: Figur → Zustand → Richtung → Faktor. */
export type Radfaktoren = Readonly<
  Record<string, Readonly<Record<string, Readonly<Record<string, number>>>>>
>;

/** Feld `rad` aus figurhoehen.json (fehlt: leer). */
export function radfaktoren(): Radfaktoren;

/** Faktor einer Figur, eines Zustands und einer Richtung (fehlt: 1). */
export function radfaktor(
  tabelle: Radfaktoren | undefined,
  figur: string,
  zustand: string,
  richtung: string,
): number;

/** Ein verkleinertes RGBA-Rohbild. */
export interface Rohbild {
  readonly daten: Buffer;
  readonly breite: number;
  readonly hoehe: number;
}

/** Verkleinert ein RGBA-Rohbild um `faktor` (unter 1; ab 1 unverändert). */
export function verkleinere(daten: Buffer, breite: number, hoehe: number, faktor: number): Rohbild;
