/**
 * Kacheln einer Sitzfläche: Auf ihnen steht der Held nicht, wenn er jemanden anspricht.
 * Warum (Spieltest Akt 1, 8.12.2026 abends, Bündel K, Szene 128): Der Held lief zum Ansprechen von
 * Okafor und Dunmore auf die Stammbank und überdeckte die beiden. Wie beim Feld einer anderen Figur
 * (heldplatz.ts) tritt er jetzt von der Bank auf das nächste freie Feld daneben.
 * Rolle im Gesamtbild: reine Regel ohne Phaser für heldplatz.ts.
 * Abhängigkeiten: sitzplatz.ts (Umriss der Sitzmöbel in Kartenpixeln).
 */
import type { Umriss } from "./sitzplatz";

/**
 * Die Kacheln, deren Mitte im (sichtbaren) Umriss eines Sitzmöbels liegt, als „x,y“.
 * Eingaben: Umrisse in Kartenpixeln, Kachelgröße. Ausgabe: Menge der Kachelschlüssel.
 * Beispiel: Bank 32 × 16 px bei (48, 32), Kachel 16 → {"3,2", "4,2"}.
 * Sonderfall: kein Sitzmöbel → leere Menge.
 */
export function sitzflaechenKacheln(sitze: readonly Umriss[], kachel: number): Set<string> {
  const kacheln = new Set<string>();
  for (const s of sitze) {
    const links = Math.floor(s.x / kachel);
    const oben = Math.floor(s.y / kachel);
    const rechts = Math.ceil((s.x + s.breite) / kachel);
    const unten = Math.ceil((s.y + s.hoehe) / kachel);
    for (let y = oben; y < unten; y++) {
      for (let x = links; x < rechts; x++) {
        const mitteX = (x + 0.5) * kachel;
        const mitteY = (y + 0.5) * kachel;
        const drin =
          mitteX >= s.x && mitteX < s.x + s.breite && mitteY >= s.y && mitteY < s.y + s.hoehe;
        if (drin) kacheln.add(`${x},${y}`);
      }
    }
  }
  return kacheln;
}
