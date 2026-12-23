/**
 * Dinge, deren Szene eine Person braucht (S2, 23.12.2026): Ist sie gerade nicht auf der Karte, sagt
 * das Ding nur, dass hier niemand ist, und wie man wartet.
 *
 * Warum: Seit nachts alle zu Hause sind, liefen Szenen an Dingen weiter. Um drei Uhr sprach
 * Mrs. Albescu am Fahrrad im Schuppen, stand aber nicht da (Simulation mit SIM_ANKUNFT=3).
 * Rolle im Gesamtbild: reine Regel für oberwelt/weltdaten.ts (ladeWelt); dieselbe rechnet die
 * Gesamtsimulation (pipeline/abenteuer/gesamtsimulation-nacht.cjs, mitBraucht).
 * Abhängigkeiten: regeln/bedingung.ts.
 */
import { erfuellt } from "./bedingung";

/** Der Knoten, der statt der Szene läuft. */
export const NIEMAND_DA = "ansehen-dinge.niemand_da";

/** Ein Auslöser, soweit die Regel ihn liest (orte.json). */
interface Ding {
  readonly karte?: string;
  readonly dialog?: string;
  /** Objektname der Person, ohne die der Dialog nicht spielen kann. */
  readonly braucht?: string;
  /** Nur solange diese Bedingung gilt; ohne sie immer. */
  readonly braucht_wenn?: string;
}

/**
 * Der Ort mit den Auslösern, wie sie auf dieser Karte gerade gelten. Eingaben: Ort, Kennung der
 * Karte, Namen der anwesenden Figuren (mit Begleitern), Dialogvariablen.
 * Beispiel: Schuppen in Riverton, 3 Uhr, ohne albescuSchuppen → `fahrrad` zeigt „niemand_da“; hat
 * {held} das Rad schon, bleibt der eigene Text.
 */
export function mitBraucht<D extends Ding, O extends { readonly ausloeser: readonly D[] }>(
  ort: O,
  karte: string,
  anwesend: readonly string[],
  variablen: Readonly<Record<string, unknown>>,
): O {
  const fehlt = (a: D): boolean =>
    a.braucht !== undefined &&
    (a.karte === undefined || a.karte === karte) &&
    !anwesend.includes(a.braucht) &&
    (a.braucht_wenn === undefined || erfuellt(a.braucht_wenn, variablen));
  if (!ort.ausloeser.some(fehlt)) return ort;
  const ausloeser = ort.ausloeser.map((a) => (fehlt(a) ? { ...a, dialog: NIEMAND_DA } : a));
  return { ...ort, ausloeser };
}
