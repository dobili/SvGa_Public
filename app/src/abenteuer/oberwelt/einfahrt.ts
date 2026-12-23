/**
 * Einfahrt eines Story-Fahrzeugs, auf das ein Gespräch wartet: wo es einsetzt und wie schnell es kommt.
 *
 * Warum: „Weiter“ ist gesperrt, bis es hält. Vom Anfang der Route waren es beim Fernbus Crossroads
 * gut 100 Felder (Befund 8 des Autors, 14.12.2026); beim Morgenzug in Desert Springs noch 36, weil
 * er 26 Felder lang ist, das dauerte 9 Sekunden (Messung 23.12.2026). Jetzt beginnt jedes Fahrzeug mit der
 * Front gleich weit vor dem Halt, und ein langes fährt zügiger, bis es bremst.
 * Rolle im Gesamtbild: reine Rechnung für verkehr.ts (setzeZumHalt, neuesTempo).
 * Dauertest: fahrzeugankunft.karten.test.ts. Abhängigkeiten: keine.
 */

/**
 * So viele Felder liegt die Front beim Einsetzen vor der Mitte des Halts: außerhalb des Ausschnitts
 * (hoch 8, quer 17 Felder breit).
 */
export const ANFAHRT_FELDER = 14;
/** So lange soll die Einfahrt höchstens etwa dauern (Sekunden, ohne Bremsen). */
const EINFAHRT_S = 4.2;

/** Strecke, auf der ein Fahrzeug einsetzt. Bus (4 Felder) mit Halt bei 105 → 89; kurze Route → 0. */
export function einfahrtbeginn(haltBei: number, laenge: number): number {
  return Math.max(0, haltBei - ANFAHRT_FELDER - laenge / 2);
}

/** Tempo der Einfahrt: das der Route, für längere Wege mehr. 16 Felder → 4, Zug mit 27 → 6,4. */
export function einfahrttempo(routentempo: number, felder: number): number {
  return Math.max(routentempo, felder / EINFAHRT_S);
}

/** Was tempogrenze vom Fahrzeug braucht (verkehr.ts, Fahrzeug). */
interface Einfahrender {
  readonly route: { readonly tempo: number };
  readonly strecke: number;
  readonly haltBei: number | null;
  readonly einfahrt?: number;
}

/**
 * Das höchste Tempo jetzt: bei der Einfahrt das Einfahrttempo, vor dem Halt sanft hinunter auf das
 * der Route; sonst das der Route. `bremsen`: Felder je Sekunde je Sekunde.
 */
export function tempogrenze(f: Einfahrender, bremsen: number): number {
  const { tempo } = f.route;
  if (f.haltBei === null || f.einfahrt === undefined) return tempo;
  const rest = Math.max(0, f.haltBei - f.strecke);
  return Math.min(f.einfahrt, Math.sqrt(tempo * tempo + 2 * bremsen * rest));
}
