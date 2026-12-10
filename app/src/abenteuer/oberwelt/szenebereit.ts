/**
 * Wartet auf die Szene der neuen Karte (ausgelagert aus oberweltspiel.ts, damit es ohne Phaser
 * prüfbar ist): oberweltspiel.ts setzt SZENE_BEREIT in der Registry beim Zeigen einer Karte auf
 * false und bei create der Szene auf true; useBuehne.ts lässt jede Dialogzeile so lange
 * warten (seit 9.12.2026 alle Anweisungen, vorher nur `#stelle` und `#gehe`).
 * Abhängigkeiten: keine (nur die Form der Phaser-Registry).
 */

/** Was von Phaser.Game gebraucht wird: die Registry mit get und changedata-Ereignissen. */
export interface Spielregistry {
  readonly registry: {
    get(schluessel: string): unknown;
    readonly events: {
      on(ereignis: string, hoer: (eltern: unknown, wert: unknown) => void): unknown;
      off(ereignis: string, hoer: (eltern: unknown, wert: unknown) => void): unknown;
    };
  };
}

/** Schlüssel in der Registry: Steht die Szene der zuletzt gezeigten Karte schon (create gelaufen)? */
export const SZENE_BEREIT = "szeneBereit";
/**
 * So lange wartet eine Dialogzeile höchstens auf die neue Szene (ms). 8 statt 3 Sekunden seit dem
 * Durchlauf vom 9.12.2026: Auf langsamen Geräten lädt eine Karte mit vielen Bildern länger.
 */
const BEREIT_FRIST_MS = 8000;

/**
 * Führt `tu` aus, sobald die Szene der zuletzt gezeigten Karte steht; steht sie schon, sofort.
 * Warum (Spieltest 0.3.181, Glasbrücke): Der Ankunftsdialog öffnet, sobald die Kartendaten da
 * sind; die neue Szene startet erst danach (außerhalb des Takts, Bilder laden). `#stelle` der ersten
 * Zeile traf so die alte Szene oder keine, und der Held blieb an der Ankunft stehen.
 * Ausgabe: true, wenn `tu` sofort lief.
 */
export function wennSzeneBereit(spiel: Spielregistry | null, tu: () => void): boolean {
  if (!spiel || spiel.registry.get(SZENE_BEREIT) !== false) {
    tu();
    return true;
  }
  let erledigt = false;
  const einmal = () => {
    if (erledigt) return;
    erledigt = true;
    clearTimeout(frist);
    spiel.registry.events.off(`changedata-${SZENE_BEREIT}`, hoer);
    tu();
  };
  const hoer = (_: unknown, wert: unknown) => {
    if (wert === true) einmal();
  };
  // Kommt die Szene nicht (Aufbau abgebrochen), geht es nach der Frist trotzdem weiter.
  const frist = setTimeout(einmal, BEREIT_FRIST_MS);
  spiel.registry.events.on(`changedata-${SZENE_BEREIT}`, hoer);
  return false;
}
