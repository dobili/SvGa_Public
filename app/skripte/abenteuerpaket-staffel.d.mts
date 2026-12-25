/** Typen zu abenteuerpaket-staffel.mjs (was vor dem ersten Spielen lädt). */
interface Staffeldatei {
  readonly pfad: string;
  readonly akt?: number;
  readonly hintergrund?: boolean;
  readonly spaeter?: boolean;
}
export const ERSTE_ORTE: readonly string[];
export function ortDerDatei(pfad: string, orte: readonly string[]): string | null;
export function ersteSprecher(dialogtexte: readonly string[]): Set<string>;
export function herausfordererDialoge(
  orte: readonly { readonly kennung: string }[],
  inktexte: ReadonlyMap<string, string>,
): string[];
export function laedtSpaeter(
  pfad: string,
  orte: readonly string[],
  sprecher: ReadonlySet<string>,
): boolean;
export function mitStaffel<T extends Staffeldatei>(
  dateien: readonly T[],
  orte: readonly string[],
  dialogtexte: readonly string[],
): T[];
