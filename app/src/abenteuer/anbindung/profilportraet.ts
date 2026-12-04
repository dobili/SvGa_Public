/**
 * Lädt ein Porträt aus dem Schach-Abenteuer für das Profil der App (Extraart „portraet“, seit
 * 4.12.2026): das neutrale Gesicht einer Figur aus ihrem Porträtblatt im privaten Paket.
 *
 * Rolle im Gesamtbild: Das Spielerbild (ui/profil/extraportraet.ts) lädt diese Datei nur bei
 * Bedarf (dynamischer Import), damit die Buch-Fassung den Paketlader nicht mitbringt. Ohne
 * geladenes Paket fragt sie nichts beim Server an und gibt null: Dann zeigt das Profil das
 * eigene Grundporträt.
 * Porträtblätter (abenteuer/dialog/portraetblatt.ts): 3 × 2 Felder, Feld (0,0) ist neutral. Große
 * Einzelporträts gibt es nur für Sonderfassungen (Auskunft des Spiel-Chats, 4.12.2026), deshalb
 * schneidet diese Datei das erste Feld des Blatts aus.
 * Rivale: Der Pfad enthält „{rivale}“; eingesetzt wird „victor“ oder „victoria“ nach der
 * Dialogvariablen „rivale“ des Spielstands (Story-Bibel 5.2a), ohne Angabe „victor“.
 * Abhängigkeiten: paket/paketlader.ts, speicher/speicher.ts.
 */
import { paketDa, paketdateiAlsAdresseOderNull } from "../paket/paketlader";
import { speicherzustand } from "../../speicher/speicher";

/** Spalten und Zeilen eines Porträtblatts. */
const BLATT_SPALTEN = 3;
const BLATT_ZEILEN = 2;
/** Platzhalter des Rivalen im Pfad. */
const RIVALE = "{rivale}";

/** Der Rivale des Spielstands in Kleinbuchstaben: „victor“ oder „victoria“. */
function rivalenname(): string {
  const wert = speicherzustand().daten.abenteuer?.dialogvariablen?.["rivale"];
  return typeof wert === "string" && wert.toLowerCase() === "victoria" ? "victoria" : "victor";
}

/** Lädt ein Bild aus einer Adresse; null, wenn es nicht lädt. */
function ladeBild(adresse: string): Promise<HTMLImageElement | null> {
  return new Promise((fertig) => {
    const bild = new Image();
    bild.onload = () => fertig(bild);
    bild.onerror = () => fertig(null);
    bild.src = adresse;
  });
}

/** Schneidet das erste Feld (neutral) aus dem Blatt; null ohne Zeichenfläche. */
function erstesFeld(blatt: HTMLImageElement): string | null {
  const breite = Math.floor(blatt.naturalWidth / BLATT_SPALTEN);
  const hoehe = Math.floor(blatt.naturalHeight / BLATT_ZEILEN);
  const flaeche = document.createElement("canvas");
  flaeche.width = breite;
  flaeche.height = hoehe;
  const stift = flaeche.getContext("2d");
  if (!stift || breite === 0 || hoehe === 0) return null;
  stift.imageSmoothingEnabled = false;
  stift.drawImage(blatt, 0, 0, breite, hoehe, 0, 0, breite, hoehe);
  return flaeche.toDataURL("image/png");
}

/**
 * Bildadresse des Porträts oder null (kein Paket, Bild fehlt im Paket).
 * Beispiel: „portraets/blatt/juno.png“ mit geladenem Paket → data:… (Feld neutral); ohne Paket
 * → null.
 */
export async function ladeProfilportraet(pfad: string): Promise<string | null> {
  if (!(await paketDa())) return null;
  const adresse = await paketdateiAlsAdresseOderNull(pfad.replace(RIVALE, rivalenname()));
  if (!adresse) return null;
  const blatt = await ladeBild(adresse);
  return blatt ? erstesFeld(blatt) : null;
}
