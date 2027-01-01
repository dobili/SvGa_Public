/**
 * Warum eine Datei des Pakets nicht kam, so grob, wie der Spieler es braucht (N59, 25.12.2026).
 *
 * Rolle im Gesamtbild: paketlader.ts unterscheidet damit eine neuere Fassung auf dem Server von einem
 * Netzfehler; texte/ortsfehler.ts macht daraus einen Satz mit dem nächsten Schritt.
 * Abhängigkeiten: app/datenfluss.ts, schnittstelle/spielfehler.ts.
 */
import { netzAus } from "../../app/datenfluss";
import { Spielfehler } from "../schnittstelle/spielfehler";

export type Ladegrund = "ohneNetz" | "neueFassung" | "unbekannt";

/** Kam 20 s lang nirgends ein Byte an (app/datenfluss.ts)? */
export function istStillstand(fehler: unknown): boolean {
  return fehler instanceof Spielfehler && fehler.schluessel === "fehler.paket.stillstand";
}

/**
 * Der Grund eines Fehlers beim Laden. Beispiele: fetch ohne Verbindung (TypeError) → „ohneNetz“;
 * andere Prüfsumme als im Verzeichnis → „neueFassung“ (nach einer Veröffentlichung liegt auf dem
 * Server schon der neue Inhalt); Status 500 → „unbekannt“.
 */
export function ladegrund(fehler: unknown): Ladegrund {
  if (netzAus()) return "ohneNetz";
  if (fehler instanceof Spielfehler) {
    if (fehler.schluessel === "fehler.paket.pruefsumme") return "neueFassung";
    return istStillstand(fehler) ? "ohneNetz" : "unbekannt";
  }
  return fehler instanceof TypeError ? "ohneNetz" : "unbekannt";
}
