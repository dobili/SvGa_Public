/**
 * Kleines Foto der Leinwand für „Problem melden“ (Auftrag 25.12.2026).
 *
 * Rolle im Gesamtbild: oberweltspiel.ts meldet diese Funktion als Quelle an (bildwunsch.ts). Das
 * Foto zeigt nur die Spielwelt, keine Knöpfe, keinen Text der Dialoge und nichts anderes vom
 * Bildschirm. Es bleibt im Gerät, bis der Spieler das Häkchen setzt und die Meldung abschickt.
 * Abhängigkeiten: Phaser, app/melden.ts (Grenze der Länge).
 */
import type Phaser from "phaser";
import { FOTO_ZEICHEN } from "../../app/melden";

/** Längste Seite des Fotos in Pixeln: Figuren und Möbel bleiben erkennbar, die Datei klein. */
const LAENGSTE_SEITE = 720;
/** Güten des JPEG, der Reihe nach, bis das Foto unter die Grenze passt. */
const GUETEN = [0.75, 0.55, 0.35] as const;
/** So lange wartet das Fenster höchstens auf das nächste gezeichnete Bild. */
const WARTEZEIT_MS = 1500;

/** Verkleinert das Bild auf die längste Seite und gibt es als JPEG; null, wenn es nicht passt. */
function verkleinere(bild: HTMLImageElement): string | null {
  const faktor = Math.min(1, LAENGSTE_SEITE / Math.max(bild.width, bild.height));
  const flaeche = document.createElement("canvas");
  flaeche.width = Math.max(1, Math.round(bild.width * faktor));
  flaeche.height = Math.max(1, Math.round(bild.height * faktor));
  const stift = flaeche.getContext("2d");
  if (!stift) return null;
  stift.drawImage(bild, 0, 0, flaeche.width, flaeche.height);
  for (const guete of GUETEN) {
    const daten = flaeche.toDataURL("image/jpeg", guete);
    if (daten.length <= FOTO_ZEICHEN) return daten;
  }
  return null;
}

/**
 * Fotografiert das nächste Bild des Spiels.
 * Beispiel: Handy 390 × 844 → JPEG mit 333 × 720 Pixeln, etwa 40 KB.
 * Sonderfall: Zeichnet das Spiel gerade nicht (angehalten), kommt nach WARTEZEIT_MS null.
 */
export function fotografiere(spiel: Phaser.Game): Promise<string | null> {
  return new Promise((fertig) => {
    const frist = setTimeout(() => fertig(null), WARTEZEIT_MS);
    spiel.renderer.snapshot((bild) => {
      clearTimeout(frist);
      fertig(bild instanceof HTMLImageElement ? verkleinere(bild) : null);
    });
  });
}
