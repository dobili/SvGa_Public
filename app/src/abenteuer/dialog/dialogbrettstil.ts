/**
 * Brettstil der kleinen Bretter im Dialog (`#brett`, Brettbeispiel.tsx; Auftrag 19.12.2026, Punkt 2:
 * im Fund-Dialog und in Chessfare allein im Spielstil, nicht im Buchstil der App).
 *
 * Warum: Den Pixelstil des Spiels setzten nur Partie, Runde, Besprechung, Vorführung und
 * Gedächtnisstellung. Ein Brett im Gespräch zeichnete sich deshalb im Stil, den der Leser in der App
 * gewählt hat; in Chessfare allein ist das der Buchstil. Jetzt nimmt es den Stil des Ortes, an dem
 * der Held steht (wie die Vorführung), eine lose Seite Sepia wie Papier (stilwahl.ts, „papier“).
 * Sonderfall: Ist schon ein Stil gesetzt (Kartenlehre in einer Partie), bleibt er; sonst stünde die
 * Partie nach dem Schließen ohne ihren Stil da.
 * Abhängigkeiten: brett/useAbenteuerBrettstil.ts, brett/stilwahl.ts, anbindung/dienste.ts,
 * ui/brett/brettstil.ts, fundbeispiel.ts.
 */
import { useState } from "react";
import { useAbenteuerstand } from "../anbindung/dienste";
import { ortBrettquelle, useAbenteuerBrettstil } from "../brett/useAbenteuerBrettstil";
import { ortAusKennung, type Brettquelle } from "../brett/stilwahl";
import { aktuellerBrettstil } from "../../ui/brett/brettstil";
import { istFundmarke } from "./fundbeispiel";

/** Die Quelle des Stils zur Marke: lose Seite → Papier, sonst der Ort des Helden. */
export function dialogbrettquelle(kennung: string, karte: string | null): Brettquelle | null {
  if (istFundmarke(kennung)) return { art: "papier" };
  return ortBrettquelle(karte ? ortAusKennung(karte) : null);
}

/**
 * Setzt den Stil, solange das Brett offen ist und beim Öffnen noch keiner galt.
 * Beispiel: Lily zeigt im Park von Maple Falls die Gabel → Stil von Maple Falls.
 */
export function useDialogbrettstil(kennung: string): void {
  const karte = useAbenteuerstand()?.position.karte ?? null;
  const [frei] = useState(() => aktuellerBrettstil() === null);
  useAbenteuerBrettstil(frei ? dialogbrettquelle(kennung, karte) : null);
}
