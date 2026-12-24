/**
 * Bank an einem Tisch (Katalog `sitzbank`): Bildschirmtisch und Picknicktisch von Riverton zeigen Tisch und
 * Bank in einem Bild. Der Katalog führt sie als Tisch, deshalb fand die App dort keinen Sitz.
 *
 * Warum: Eli saß auf der unteren Bank mit den Füßen am Kachelrand; Beine und Schuhe waren unter der
 * Bankkante zu sehen, und er wirkte, als stünde er davor (Hauptchat, 24.12.2026). Jetzt ist die Bankfläche
 * ein eigenes Sitzmöbel: Die Füße stehen an ihrer Unterkante, und die Vorderkante liegt darüber (Katalog
 * `vordergrund.ab` am Tisch, vordergrund.ts).
 *
 * Rolle im Gesamtbild: ergänzt sitzmoebelAus (sitzplatz.ts); dieselbe Regel in pipeline/abenteuer/tischbank.py.
 * Abhängigkeiten: vordergrund.ts (Schlüssel), zeichentiefe.ts. Ohne Phaser.
 */
import type { Moebel } from "./moebel";
import type { Sitzmoebel, Umriss } from "./sitzplatz";
import { moebelschluessel } from "./vordergrund";
import { moebeltiefe } from "./zeichentiefe";

/**
 * Bankfläche eines Tischs in Kartenpixeln: Rechteck aus dem Katalog, mit Maßstab und Spiegelung.
 * `m.x`, `m.y` und die Größe in `m.angabe` gelten schon für das verkleinerte Bild (moebelform.ts, geformt),
 * das Rechteck `sitzbank` für das Bild in voller Größe.
 * Beispiel: Picknicktisch 26 × 26 bei (803, 758), Maßstab 0,8, Bank [0, 21, 32, 8] → 803 | 774,8 |
 * 25,6 × 6,4. Sonderfall: ohne `sitzbank` oder gedreht → null.
 */
export function bankflaeche(m: Moebel): Umriss | null {
  const bank = m.angabe.sitzbank;
  if (!bank || (m.form?.drehung ?? 0) !== 0) return null;
  const [x, y, breite, hoehe] = bank;
  const massstab = m.form?.massstab ?? 1;
  const links = m.form?.spiegeln ? m.angabe.breite - (x + breite) * massstab : x * massstab;
  return {
    x: m.x + links,
    y: m.y + y * massstab,
    breite: breite * massstab,
    hoehe: hoehe * massstab,
  };
}

/**
 * Die Bänke an den Tischen einer Karte als Sitzmöbel, in der Tiefe ihres Tischs.
 * Beispiel: Riverton mit sechs Bildschirmtischen → sechs Bänke.
 */
export function tischbaenke(moebel: readonly Moebel[], kachel: number): Sitzmoebel[] {
  return moebel.flatMap((m) => {
    const flaeche = bankflaeche(m);
    if (!flaeche) return [];
    const schluessel = moebelschluessel(m.name, m.x, m.y);
    return [{ name: m.name, schluessel, ...flaeche, tiefe: moebeltiefe(m, kachel) }];
  });
}
