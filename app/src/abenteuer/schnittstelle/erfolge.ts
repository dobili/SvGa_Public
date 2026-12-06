/**
 * Erfolge des Schach-Abenteuers (Wunsch des Autors, 6.12.2026): was der Leser über alle
 * Spielstände hinweg erreicht hat, als eigenes Feld `abenteuererfolge` der Nutzerdaten.
 *
 * Warum ein eigener Speicherbereich und nicht im Spielstand: Erfolge sollen ein Neues Spiel+, das
 * Löschen eines Spielstands und das Laden einer älteren Sicherung überstehen; ein Erfolg, der einmal
 * erreicht ist, bleibt. Weil es ein Feld der Nutzerdaten ist, kommen Sicherung, Import und „Alle
 * Daten löschen“ der App von selbst mit (speicher/format.ts). Kein Konto, kein Netz, kein Dienst
 * eines Plattformbetreibers.
 * Rolle im Gesamtbild: Vertrag zwischen Speicher (speicher/abenteuererfolgeLesen.ts) und Spiel
 * (regeln/erfolge.ts erkennt, oberwelt/Erfolgsmelder.tsx schreibt und meldet). Hier nur Typen und
 * der leere Stand, damit der Speicher ohne Spielcode auskommt (bau/startpfad.ts).
 * Abhängigkeiten: keine.
 */

/** Ein erreichter Erfolg: Kennung aus regeln/erfolgsliste.ts und Zeitpunkt (ISO). */
export interface Erfolgseintrag {
  readonly kennung: string;
  readonly erreicht: string;
}

/** Was der Speicher über die Erfolge hält. */
export interface Erfolgsstand {
  /** Erreichte Erfolge in der Reihenfolge des Erreichens. */
  readonly erreicht: readonly Erfolgseintrag[];
  /**
   * Kartensorten, die der Leser in irgendeinem Spielstand schon einmal besessen hat. Warum hier:
   * Verbrauchskarten verschwinden nach dem Spielen aus dem Spielstand; der Erfolg „alle
   * Kartenarten besessen“ braucht deshalb ein Gedächtnis über den Stand hinaus.
   */
  readonly kartenGesehen: readonly string[];
}

/** Noch nichts erreicht. */
export const LEERER_ERFOLGSSTAND: Erfolgsstand = { erreicht: [], kartenGesehen: [] };
