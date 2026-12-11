/**
 * Kartenwechsel nach einer Fahrt (Zug, Bus, Fähre, Boot, Schnellreise): erst vom Rad absteigen,
 * dann wechseln, damit die neue Karte den Helden zu Fuß aufbaut (radfahrt.ts, zuFussNachDerFahrt).
 *
 * Rolle im Gesamtbild: gemeinsamer Schritt für Dialogende (Übergang mit `fahrzeug`, reise()) und
 * Schnellreise (Oberwelt.tsx), damit beide gleich handeln.
 * Abhängigkeiten: kern.ts, radfahrt.ts.
 */
import type { Oberweltkern } from "./kern";
import { zuFussNachDerFahrt } from "./radfahrt";

/**
 * Schreibt den Stand mit „abgestiegen“ und wechselt die Karte. Sonderfall: ohne Stand (noch nicht
 * geladen) nur der Wechsel. Beispiel: fahreNach(k, "wegDelacroixDesert.canyonpfad", "zurueckDelacroix").
 */
export function fahreNach(
  k: Pick<Oberweltkern, "standRef" | "schreibe" | "wechsleKarte">,
  karte: string,
  ausloeser: string,
): void {
  const stand = k.standRef.current;
  if (stand) k.schreibe({ ...stand, dialogvariablen: zuFussNachDerFahrt(stand.dialogvariablen) });
  k.wechsleKarte(karte, ausloeser);
}
