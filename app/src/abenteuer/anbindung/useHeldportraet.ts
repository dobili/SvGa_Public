/**
 * Das Porträt des Helden (Gemini-Stil, Wunsch des Autors, 29.11.2026): Im Hauptmenü („Fortsetzen“,
 * Ladeliste) und bei der Wahl der Figur steht statt der kleinen Spielfigur ein Porträt, sobald das
 * Paket eines hat. Auch für die Wahl der Rivalenfigur (gleiche Ablage, etwa gross/victor.png).
 *
 * Rolle im Gesamtbild: Hilfe für anbindung/Hauptmenue.tsx und anbindung/Heldwahl.tsx. Das Porträt liegt im privaten Paket unter
 * `portraets/gross/<figur>.png` (64 × 64, neutral), wie die großen Porträts der Statisten
 * (dialog/Portraet.tsx, Stufe 1). Fehlt es, zeichnet der Aufrufer die Spielfigur wie bisher.
 * Abhängigkeiten: paket/paketlader.ts.
 */
import { useEffect, useState } from "react";
import { paketdateiAlsAdresseOderNull } from "../paket/paketlader";

/** Pfad des großen Porträts einer Heldenfigur im Paket. Beispiel: "heldin-0" → gross/heldin-0.png. */
export function heldportraetpfad(figur: string): string {
  return `portraets/gross/${figur}.png`;
}

/**
 * Lädt das Porträt, sobald `bereit` gilt (Paket da). Ausgabe: Bildadresse oder null (lädt noch,
 * fehlt, kein Paket). Beispiel: ("held-0", true) → Adresse von portraets/gross/held-0.png.
 */
export function useHeldportraet(figur: string, bereit: boolean): string | null {
  const [bild, setzeBild] = useState<{ figur: string; adresse: string | null } | null>(null);
  useEffect(() => {
    if (!bereit) return;
    let aktiv = true;
    void paketdateiAlsAdresseOderNull(heldportraetpfad(figur)).then((adresse) => {
      if (aktiv) setzeBild({ figur, adresse });
    });
    return () => {
      aktiv = false;
    };
  }, [figur, bereit]);
  return bild?.figur === figur ? bild.adresse : null;
}
