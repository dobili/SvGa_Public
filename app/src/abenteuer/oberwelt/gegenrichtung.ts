/**
 * Die Gegenrichtung einer Blickrichtung: Wer den Helden anschaut, blickt ihm entgegen.
 *
 * Rolle im Gesamtbild: aus belebungsbewegung.ts gelöst (Größengrenze, Regel 4); reine Tabelle.
 * Beispiel: Der Held blickt nach oben → GEGEN.oben = "unten", der Statist schaut nach unten.
 */
import type { Richtung } from "./szene";

export const GEGEN: Readonly<Record<Richtung, Richtung>> = {
  oben: "unten",
  unten: "oben",
  links: "rechts",
  rechts: "links",
};
