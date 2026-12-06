/**
 * Was das Tagebuch in der Oberwelt auslöst: Zielpfeil umschalten, eine alte Partie zeigen oder
 * besprechen, eine Revanche aus der Gegnergalerie beginnen (6.12.2026).
 *
 * Rolle im Gesamtbild: ausgelagert aus oberwelt/Oberwelt.tsx (Größengrenze 400 Zeilen, Regel 4);
 * die Oberwelt reicht das Ergebnis an oberwelt/Tagebuch.tsx weiter.
 * Abhängigkeiten: kern.ts, usePartiestart.ts, revanchestart.ts, regeln/verfolgung.ts.
 */
import { schalteVerfolgung } from "../regeln/verfolgung";
import type { Oberweltkern } from "./kern";
import { auftragDerRevanche } from "./revanchestart";
import type { Partien } from "./usePartiestart";

/** Die Rückrufe des Tagebuchs. */
export interface Tagebuchwege {
  readonly beiZielpfeil: (kennung: string) => void;
  readonly beiPartie: (id: string, besprechen: boolean) => void;
  readonly beiRevanche: (gegner: string) => void;
}

/**
 * Die Wege; `schliesse` schließt das Tagebuch (vor der Deckwahl der Revanche).
 * Beispiel: „Revanche“ bei Big Joe → Tagebuch zu, Deckwahl mit Bedenkzeit, dann die Partie.
 */
export function tagebuchwege(
  k: Oberweltkern,
  partie: Partien,
  schliesse: () => void,
): Tagebuchwege {
  const aktuell = () => k.standRef.current ?? k.stand;
  return {
    beiZielpfeil: (kennung) => {
      const stand = aktuell();
      if (stand) k.schreibe(schalteVerfolgung(stand, kennung));
    },
    // Position sichern wie vor einer Partie, dann die alte Partie zeigen oder besprechen.
    beiPartie: (id, besprechen) => {
      const stand = aktuell();
      if (!stand) return;
      const mitPosition = { ...stand, position: k.position(stand) };
      k.merke(mitPosition);
      const zeige = besprechen ? k.dienste.zeigeBesprechung : k.dienste.zeigeBeendetePartie;
      void k.dienste.schreibeStand(mitPosition).then(() => zeige(id));
    },
    beiRevanche: (gegner) => {
      const stand = aktuell();
      const welt = k.weltRef.current ?? k.welt;
      if (!stand || !welt) return;
      schliesse();
      const auftrag = auftragDerRevanche(gegner, welt.daten, stand, new Date());
      if (auftrag) partie.waehleOderStarte(auftrag);
    },
  };
}
