/**
 * Lädt ein Porträt aus dem Schach-Abenteuer für das Profil der App (Extraart „portraet“, seit
 * 4.12.2026): das große Porträt einer Figur aus dem privaten Paket.
 *
 * Rolle im Gesamtbild: Das Spielerbild (ui/profil/extraportraet.ts) lädt diese Datei nur bei
 * Bedarf (dynamischer Import), damit die Buch-Fassung den Paketlader nicht mitbringt. Ohne
 * geladenes Paket fragt sie nichts beim Server an und gibt null: Dann zeigt das Profil das
 * eigene Grundporträt.
 * Abhängigkeiten: paket/paketlader.ts.
 */
import { paketDa, paketdateiAlsAdresseOderNull } from "../paket/paketlader";

/**
 * Bildadresse des Porträts oder null (kein Paket, Bild fehlt im Paket).
 * Beispiel: „portraets/gross/ambrose.png“ mit geladenem Paket → blob:…; ohne Paket → null.
 */
export async function ladeProfilportraet(pfad: string): Promise<string | null> {
  if (!(await paketDa())) return null;
  return paketdateiAlsAdresseOderNull(pfad);
}
