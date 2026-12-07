/**
 * Porträt eines eigenen Bots als Profilbild lesen und zurückschreiben (Wunsch des Autors: für
 * eigene Bots dieselbe Porträtwahl wie im Profil, seit 6.12.2026 die Sammlung).
 *
 * Rolle im Gesamtbild: Der Bot speichert `portraet` (Kennung der Sammlung, engine/gegner.ts); die
 * Porträtwahl (Portraetwahl.tsx) rechnet mit Profilbildern.
 * Abhängigkeiten: engine/gegner.ts, speicher/profil.ts.
 */
import type { EigenerGegner } from "../../engine/gegner";
import type { Profilbild } from "../../speicher/profil";

/** Das Porträt des Bots als Profilbild; ohne Porträt null. */
export function bildVon(g: EigenerGegner): Profilbild | null {
  return g.portraet ? { art: "wahl", kennung: g.portraet } : null;
}

/**
 * Der Bot mit diesem Porträt (null: kein Bild). Beispiel: bild-025 → `portraet: "bild-025"`;
 * null → `portraet` entfernt.
 */
export function mitBild(g: EigenerGegner, bild: Profilbild | null): EigenerGegner {
  const ohne: EigenerGegner = { ...g };
  delete (ohne as { portraet?: unknown }).portraet;
  // Eigene Bilder gibt es nur fürs Profil des Lesers; ein Bot behält dann kein Porträt.
  return bild?.art === "wahl" ? { ...ohne, portraet: bild.kennung } : ohne;
}
