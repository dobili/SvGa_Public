/**
 * Abwesend nach Tagesablauf: Steht eine Figur zur Stunde der Spieluhr nach ihrem Tagesablauf auf
 * einer anderen Karte, ist ein fehlender Aktionsknopf an ihrem Szenenplatz kein Befund.
 * Warum: Der Durchlauf kennt die Figuren aus den Szenen (welt.ts), die App stellt sie aber nach der
 * Uhr auf (regeln/tagesablauf.ts). Dime abends am Kanalweg und Priya abends vor der Kantine wurden
 * an ihrem Szenenplatz gesucht und als „ohneAktion“ gemeldet (Durchlauf 29.11.2026).
 * Abhängigkeiten: src/abenteuer/regeln/tagesablauf.ts, src/abenteuer/regeln/spieluhr.ts.
 */
import { readFileSync } from "node:fs";
import { blockZur, type Tagesablaeufe } from "../../src/abenteuer/regeln/tagesablauf";
import { stundeJetzt } from "../../src/abenteuer/regeln/spieluhr";
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";

const DATEI = new URL("../../../inhalte/abenteuer/tagesablaeufe.json", import.meta.url);
let ablaeufe: Tagesablaeufe | null = null;

/**
 * Ist die Figur `name` auf der Karte `karte` zur Stunde des Stands nach ihrem Ablauf woanders?
 * Beispiel: ("priya", "ironwood.kantine", Stand um 18 Uhr) → true (sie steht vor der Kantine).
 * Ohne Ablauf oder ohne Block (Schlaf ohne Karte zählt als abwesend) wie die App.
 */
export function abwesendNachUhr(
  name: string,
  karte: string,
  stand: Abenteuerstand | null,
): boolean {
  if (!stand) return false;
  ablaeufe ??= JSON.parse(readFileSync(DATEI, "utf8")) as Tagesablaeufe;
  const ablauf = ablaeufe.figuren[name];
  if (!ablauf) return false;
  const block = blockZur(ablauf, stundeJetzt(stand));
  return block !== null && block.karte !== karte;
}
