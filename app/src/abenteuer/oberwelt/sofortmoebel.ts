/**
 * Dinge, die mitten im Gespräch erscheinen: Ink-Tag `#moebel:NAME` zeigt mit seiner Zeile ein Möbel,
 * das in der Szene mit `sofort: true` und einer Bedingung `wenn` steht.
 *
 * Warum (Urteil Teil 203, 28.12.2026): „Er stellt sie auf den Schalter“, aber Mr. Okoros Tresen blieb
 * bis zum Ende des Gesprächs leer, weil die Karte bedingte Möbel erst danach neu aufbaut.
 *
 * Rolle im Gesamtbild: regeln/figurbedingung.ts lässt ein solches Möbel mit `verborgen` auf der Karte,
 * solange `wenn` nicht gilt; hier wird sein Bild versteckt und auf den Tag gezeigt. Den Stand danach
 * trägt wie immer die Variable, die der Dialog setzt. Nur für Dinge auf einem Tisch oder Tresen, der
 * selbst sperrt: Die eigene Sperre des Dings gilt schon, während es verborgen ist.
 * Abhängigkeiten: Phaser (nur Typen); gerufen von sitzumriss.ts und useBuehne.ts.
 */
import type Phaser from "phaser";

/** Datenfeld am Bild mit dem Namen des Möbels, solange es verborgen ist. */
const MARKE = "sofortmoebel";

/** Versteckt das Bild eines Möbels, das erst sein Tag zeigt; andere Möbel bleiben unberührt. */
export function versteckeSofortmoebel(
  m: { readonly name: string; readonly verborgen?: boolean },
  bild: Phaser.GameObjects.Image,
): void {
  if (m.verborgen) bild.setVisible(false).setData(MARKE, m.name);
}

/**
 * Zeigt alle verborgenen Möbel mit diesem Namen (`#moebel:ds28Kellerkiste`), mehrere mit Komma getrennt.
 * Beispiel: „Ein Schachbrett.“ zeigt das alte Brett und zugleich die Decke daneben am Boden.
 * Sonderfall: ohne Tag, unbekannt oder schon sichtbar → nichts geschieht.
 */
export function zeigeSofortmoebel(szene: Phaser.Scene, name: string | undefined): void {
  if (!name) return;
  const namen = name.split(",");
  for (const kind of szene.children.list)
    if (namen.includes(kind.getData(MARKE) as string))
      (kind as Phaser.GameObjects.Image).setVisible(true);
}
