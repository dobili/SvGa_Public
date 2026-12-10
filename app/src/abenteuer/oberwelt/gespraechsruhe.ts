/**
 * Gesprächsruhe: Läuft auf der Karte ein Gespräch, steigen die Begleiter vom Rad (Spieltest Akt 3
 * und 4, 10.12.2026: Juno klebte auf dem Rad sitzend ins Tagebuch und stand mit dem Rad am
 * Lagerfeuer). Der Held bleibt, wie er ist; nach dem Gespräch steigen sie wieder auf, wenn er
 * fährt (radbild.ts spielt dazu die Aufsteigebilder).
 *
 * Rolle im Gesamtbild: useBuehne.ts setzt die Ruhe mit jeder Zeile und hebt sie am Ende auf;
 * szene.ts fragt sie ab, bevor es den Begleitern sagt, dass der Held fährt (gefolgeschicht.ts).
 * Abhängigkeiten: keine (nur der Typ der Phaser-Szene).
 */

const imGespraechSzenen = new WeakSet<object>();

/** Merkt, ob auf der Karte dieser Szene gerade ein Gespräch läuft. */
export function setzeImGespraech(szene: object, an: boolean): void {
  if (an) imGespraechSzenen.add(szene);
  else imGespraechSzenen.delete(szene);
}

/** Läuft auf der Karte dieser Szene gerade ein Gespräch? */
export function imGespraech(szene: object): boolean {
  return imGespraechSzenen.has(szene);
}
