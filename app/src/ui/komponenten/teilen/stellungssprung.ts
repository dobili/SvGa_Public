/**
 * Sprung „#stellung-<FEN>“ für app/spruenge.ts (Auftrag 25.12.2026): öffnet eine geschickte Stellung.
 *
 * Rolle im Gesamtbild: „Zurück“ führt zu „Spielen“. Ein unlesbarer Link öffnet den Bildschirm ohne
 * Wert; er sagt dann, dass der Link ungültig ist, statt still auf „Buch“ zu starten.
 * Abhängigkeiten: stellungslink.ts, app/spruenge.ts (Typ).
 */
import type { Sprung } from "../../../app/spruenge";
import { leseStellung } from "./stellungslink";

/** Kennung der Zusatzansicht (app/zusatzansichten.ts); der Wert ist die FEN. */
export const ANSICHT_STELLUNG = "stellungsherausforderung";

export const STELLUNGSSPRUNG: Sprung = {
  muster: /^#stellung-.*$/,
  bereich: "spielen",
  ansicht: (treffer) => {
    const fen = leseStellung(treffer[0]);
    return { bildschirm: "zusatz", kennung: ANSICHT_STELLUNG, ...(fen ? { wert: fen } : {}) };
  },
};
