/**
 * Scheue Tierarten: Arten, die auch im Sitzen oder Stehen vor dem Helden weichen.
 *
 * Rolle im Gesamtbild: belebungsbewegung.ts (gangartVon) fragt hier nach, ob ein ruhendes Tier
 * (sitzen, stehen, grasen) trotzdem flieht. Die Liste steht in tierarten.json unter `scheu`, damit
 * sie für die Art überall gilt, unabhängig vom Verhalten, das eine Szene einträgt.
 * Warum: Befund des Autors (10.12.2026, Kai im Regen): Pelikane ließen den Helden ganz nah heran,
 * anders als Reh, Hase oder Taube, die in den Szenen „ausweichen“ tragen. Die Pelikane sitzen in
 * allen Szenen (Bild im Sitzen); sie sollen sitzen bleiben, bis der Held kommt, dann ein Stück
 * weichen und sich dort wieder setzen.
 * Beispiel: „pelikane“ auf dem Kai von Port Delacroix (sitzen) → scheu; „katze“ (sitzen) → nicht.
 */
import type { Belebung, Tierverhalten } from "./belebung";
import tierarten from "./tierarten.json";
import { tierartVon } from "./tiere";

/** Was Gangart und Scheu von einer Belebung brauchen (Name und Bild bestimmen die Art). */
export type Tierangabe = Pick<Belebung, "typ" | "verhalten"> &
  Partial<Pick<Belebung, "name" | "bild" | "rad">>;

/** Arten, die auch in Ruhe fliehen (tierarten.json, `scheu`). */
const SCHEUE_ARTEN: ReadonlySet<string> = new Set(tierarten.scheu);

/** Ruhende Verhalten, bei denen die Scheu der Art greift; die übrigen haben ihre eigene Gangart. */
const RUHEND: readonly Tierverhalten[] = ["sitzen", "stehen", "grasen", "liegen"];

/**
 * Flucht eines ruhenden scheuen Tiers, wie bei „ausweichen“ (belebungsbewegung.ts): näher als
 * 3 Kacheln → 2 Kacheln weg mit 2,5 Kacheln je Sekunde. Danach ruht es wieder (Tempo 0).
 */
export const RUHENDE_SCHEU = { scheu: 3, flucht: 2, fluchttempo: 2.5 } as const;

/**
 * Flieht dieses ruhende Tier vor dem Helden, weil seine Art scheu ist?
 * Eingabe: Typ, Verhalten, Name und Bild der Belebung (Name und Bild bestimmen die Art).
 * Sonderfälle: Statisten, schlafende, schwimmende, folgende und laufende Tiere → false (Schlaf
 * bleibt Schlaf; die übrigen haben ihre eigene Gangart).
 */
export function fliehtInRuhe(b: Tierangabe): boolean {
  if (b.typ !== "tier" || !b.name || !RUHEND.includes(b.verhalten)) return false;
  const art = tierartVon(b.name, b.bild ?? null);
  return art !== null && SCHEUE_ARTEN.has(art);
}
