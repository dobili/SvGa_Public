/**
 * Verbindung zwischen „Problem melden“ und der Leinwand der Oberwelt (Auftrag 25.12.2026), wie
 * sicherungswunsch.ts fürs Speichern.
 *
 * Warum: Das Meldefenster gehört zur Anbindung und lädt Phaser nicht mit. Die Oberwelt meldet
 * hier, wie sie ihr Bild liefert; das Fenster fragt beim Öffnen danach und zeigt es als Vorschau.
 * Rolle im Gesamtbild: Bindeglied ohne React-Kontext. Abhängigkeiten: keine.
 */

/** Liefert das Bild der Welt als Daten-Adresse (JPEG); null, wenn gerade keine Karte steht. */
type Bildquelle = () => Promise<string | null>;

let quelle: Bildquelle | null = null;

/** Die Oberwelt meldet ihre Quelle an (oberweltspiel.ts). */
export function meldeBildquelle(neu: Bildquelle): void {
  quelle = neu;
}

/** Das Bild der Welt von jetzt; null ohne Oberwelt (Hauptmenü, Partie) oder wenn es misslingt. */
export async function bildDerWelt(): Promise<string | null> {
  try {
    return (await quelle?.()) ?? null;
  } catch (fehler) {
    console.warn("Bild der Oberwelt nicht möglich:", fehler);
    return null;
  }
}
