/**
 * Ereignisse in ruhiger, freier Welt: Blickpunkte (useBlickpunkte.ts, Ambroses Satz an einer
 * Stelle), Zeitbrücken (useZeitbruecken.ts, ein Ereignis nach einer Minute freiem Spiel) und
 * Lebendschach (useLebendschach.tsx, Aufführung auf einem Rasenbrett; solange sie läuft, ruhen
 * Blickpunkte und Zeitbrücken).
 *
 * Warum ein gemeinsamer Hook: Beide hängen an denselben Bedingungen (frei, kein Hinweis, kein
 * Warten), und Oberwelt.tsx bleibt so kurz.
 * Rolle im Gesamtbild: aufgerufen von oberwelt/Oberwelt.tsx. Abhängigkeiten: die beiden Hooks.
 */
import type { Oberweltkern } from "./kern";
import { useBlickpunkte } from "./useBlickpunkte";
import { useLebendschach, type Lebendschach } from "./useLebendschach";
import { useZeitbruecken } from "./useZeitbruecken";

/**
 * Blickpunkte, Zeitbrücken und Lebendschach. Eingaben: Kern, `frei` (ungestörte Welt), `haelt`
 * (ein Aktionsknopf ist da: kein Blickpunkt), `oeffneDialog` aus useDialogende.ts. Ausgabe: das
 * Lebendschach (Ansage als Element).
 * Beispiel: Held läuft in Ironwood nach den Studientagen herum → nach einer Minute Big Joes Anruf.
 */
export function useRuheereignisse(
  k: Oberweltkern,
  frei: boolean,
  haelt: boolean,
  oeffneDialog: (verweis: string) => void,
): Lebendschach {
  const lebendschach = useLebendschach(k, frei, oeffneDialog);
  useBlickpunkte(k, frei && !lebendschach.laeuft, haelt, oeffneDialog);
  useZeitbruecken(k, frei && !lebendschach.laeuft, oeffneDialog);
  return lebendschach;
}
