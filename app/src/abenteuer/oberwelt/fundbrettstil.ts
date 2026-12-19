/**
 * Spielstil der Stellungen auf losen Seiten (Fundbrett.tsx): Sepia wie Tinte auf Papier.
 *
 * Rolle im Gesamtbild: Die Ansicht, die ein oder mehrere Fundbretter zeigt (Tagebuch-Sammlung,
 * Fund-Fenster, Fensterbank), ruft den Hook einmal; der gemeinsame Brettstil (ui/brett/brettstil.ts)
 * gilt dann für alle Bretter darin. Ist schon ein Stil gesetzt (etwa eine Partie im Hintergrund),
 * bleibt er unangetastet.
 * Abhängigkeiten: brett/useAbenteuerBrettstil.ts, ui/brett/brettstil.ts.
 */
import { useState } from "react";
import { useAbenteuerBrettstil } from "../brett/useAbenteuerBrettstil";
import { aktuellerBrettstil } from "../../ui/brett/brettstil";

/** Quelle „papier“ (stilwahl.ts → sepia). */
const PAPIER = { art: "papier" } as const;

/**
 * Setzt den Papierstil, solange `an` gilt und beim ersten Zeichnen noch kein Stil gesetzt war.
 * Beispiel: Sammlung mit zwei losen Seiten → beide Bretter in Sepia.
 */
export function usePapierbrett(an: boolean): void {
  const [frei] = useState(() => aktuellerBrettstil() === null);
  useAbenteuerBrettstil(an && frei ? PAPIER : null);
}
