/**
 * Vorschlag „Erste Schritte“ für die Karte „Heute“.
 *
 * Rolle im Gesamtbild: Eine Zeile in VORSCHLAGSARTEN (training/vorschlagsarten.ts). Wer in der
 * Startwahl „Ich lerne Schach gerade erst“ gewählt hat, bekommt die nächste Lektion als ersten
 * Vorschlag; wer den Kurs sonst begonnen hat, als spätere Möglichkeit. Wer ihn nie geöffnet hat
 * (Buchleser), sieht ihn hier nicht.
 * Abhängigkeiten: Typen aus training/naechsterSchritt.ts, lektionen.ts.
 */
import type { Textschluessel } from "../../i18n/sprache";
import type { Lage, Vorschlag } from "../naechsterSchritt";
import { LEKTIONSKENNUNGEN } from "./lektionen";

/** Kennung der Ansicht (app/zusatzansichten.ts), Wert: Lektion oder leer für die Übersicht. */
export const ERSTESCHRITTE = "ersteschritte";

/** Sind alle Lektionen geschafft? Dann passen Aufgaben am Brett (bereitFuerAufgaben). */
export function kursFertig({ lektionen }: Pick<Lage, "lektionen">): boolean {
  return lektionen !== undefined && lektionen.length === LEKTIONSKENNUNGEN.length;
}

/**
 * Die nächste offene Lektion. Beispiel: Startweg „lernen“, nichts geschafft → „Der Turm“,
 * Lektion 1 von 11. Sonderfall: Buchweg ohne begonnenen Kurs → kein Vorschlag.
 */
export function kursvorschlag(lage: Lage): Vorschlag | null {
  const geschafft = lage.lektionen ?? [];
  const naechste = LEKTIONSKENNUNGEN.find((k) => !geschafft.includes(k));
  if (!naechste || (lage.weg !== "lernen" && geschafft.length === 0)) return null;
  return {
    art: ERSTESCHRITTE,
    text: "naechster.ersteschritte",
    werte: { nummer: LEKTIONSKENNUNGEN.indexOf(naechste) + 1, gesamt: LEKTIONSKENNUNGEN.length },
    namen: { lektion: `ersteschritte.${naechste}` as Textschluessel },
    knopf: "naechster.knopf.anfangen",
    ziel: { bildschirm: "zusatz", kennung: ERSTESCHRITTE, wert: naechste },
  };
}
