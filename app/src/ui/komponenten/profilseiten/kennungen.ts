/**
 * Kennungen der Unterseiten des Profils in der Ansicht „zusatz“ und die Wege dorthin.
 *
 * Rolle im Gesamtbild: Eigene Datei ohne Bildschirme, damit andere Stellen (Einstellungen, „Los
 * geht's“ an Orden) eine Unterseite öffnen können, ohne sie zu laden (kein Ringimport).
 * Abhängigkeiten: app/stapel.ts (Typ).
 */
import type { Ansicht } from "../../../app/stapel";

/** Die Unterseiten; die Touren heißen gleich (tour/profiltouren.ts). */
export type Profilseite =
  | "profil-wertung"
  | "profil-erfolge"
  | "profil-rekorde"
  | "profil-weg"
  | "profil-aussehen"
  | "profil-partien";

/** Die Ansicht einer Unterseite. Beispiel: profilansicht("profil-wertung", "blitz"). */
export function profilansicht(kennung: Profilseite, wert?: string): Ansicht {
  return { bildschirm: "zusatz", kennung, ...(wert === undefined ? {} : { wert }) };
}
