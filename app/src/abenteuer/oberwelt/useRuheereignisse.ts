/**
 * Ereignisse in ruhiger, freier Welt: Blickpunkte (useBlickpunkte.ts, Ambroses Satz an einer
 * Stelle) und Zeitbrücken (useZeitbruecken.ts, ein Ereignis nach einer Minute freiem Spiel).
 *
 * Warum ein gemeinsamer Hook: Beide hängen an denselben Bedingungen (frei, kein Hinweis, kein
 * Warten), und Oberwelt.tsx bleibt so kurz.
 * Rolle im Gesamtbild: aufgerufen von oberwelt/Oberwelt.tsx. Abhängigkeiten: die beiden Hooks.
 */
import type { Oberweltkern } from "./kern";
import { useBlickpunkte } from "./useBlickpunkte";
import { useZeitbruecken } from "./useZeitbruecken";

/**
 * Blickpunkte und Zeitbrücken. Eingaben: Kern, `frei` (ungestörte Welt), `haelt` (ein
 * Aktionsknopf ist da: kein Blickpunkt), `oeffneDialog` aus useDialogende.ts.
 * Beispiel: Held läuft in Ironwood nach den Studientagen herum → nach einer Minute Big Joes Anruf.
 */
export function useRuheereignisse(
  k: Oberweltkern,
  frei: boolean,
  haelt: boolean,
  oeffneDialog: (verweis: string) => void,
): void {
  useBlickpunkte(k, frei, haelt, oeffneDialog);
  useZeitbruecken(k, frei, oeffneDialog);
}
