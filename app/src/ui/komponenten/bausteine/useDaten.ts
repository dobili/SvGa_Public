/**
 * Hilfsfunktion für Bildschirme: lädt Daten und liefert Ladezustand, Ergebnis oder Fehler.
 *
 * Warum: Jeder Bildschirm, der Buchdaten braucht, soll Fehler gleich behandeln: sichtbar für den
 * Leser, nie verschluckt (Konzept 12).
 * Wird die Seite gerade verlassen (Neuladen), endet ein abgebrochener Abruf still: Das ist kein
 * Ladefehler, sondern das Ende der Seite (seitenende.ts, CI-Wackler in WebKit, 18.11.2026).
 * Schon geladene Werte stehen beim nächsten Einhängen sofort bereit (Zwischenspeicher je Schlüssel)
 * und werden im Hintergrund trotzdem neu geladen. Vorher begann jeder Bildschirm mit „lädt“, auch
 * wenn die Daten längst da waren: Die Heute-Karte erschien einen Moment nach der Kapitelliste und
 * schob sie um eine Kartenhöhe nach unten (Layoutverschiebung 0,12, Messung 4.12.2026).
 * Abhängigkeiten: React, app/seitenende.ts.
 */
import { useEffect, useState } from "react";
import { beobachteSeitenende, seiteWirdVerlassen } from "../../../app/seitenende";

export type Ladezustand<T> =
  | { readonly art: "laedt" }
  | { readonly art: "fertig"; readonly wert: T }
  | { readonly art: "fehler"; readonly meldung: string };

/** Zuletzt geladene Werte je Schlüssel; ein Schlüssel steht immer für dieselbe Art Daten. */
const geladen = new Map<string, unknown>();

/** Merkt den geladenen Wert eines Schlüssels für das nächste Einhängen. */
export function merkeGeladen(schluessel: string, wert: unknown): void {
  geladen.set(schluessel, wert);
}

/** Der Anfangszustand: der schon geladene Wert des Schlüssels oder „lädt“. */
export function anfang<T>(schluessel: string): Ladezustand<T> {
  return geladen.has(schluessel)
    ? { art: "fertig", wert: geladen.get(schluessel) as T }
    : { art: "laedt" };
}

/**
 * Lädt mit `lade`, sobald sich `schluessel` ändert.
 * Sonderfall: Ein Schlüssel, der in dieser Sitzung schon geladen wurde, liefert sofort den
 * letzten Wert; der neue Abruf ersetzt ihn, sobald er da ist.
 */
export function useDaten<T>(lade: () => Promise<T>, schluessel: string): Ladezustand<T> {
  const [zustand, setzeZustand] = useState<{ schluessel: string; wert: Ladezustand<T> }>(() => ({
    schluessel,
    wert: anfang<T>(schluessel),
  }));
  useEffect(() => {
    beobachteSeitenende();
    let aktiv = true;
    lade()
      .then((wert) => {
        merkeGeladen(schluessel, wert);
        if (aktiv) setzeZustand({ schluessel, wert: { art: "fertig", wert } });
      })
      .catch((fehler: unknown) => {
        // Abgebrochen, weil die Seite geht: kein Fehler für den Leser, nichts mehr zu zeigen.
        if (seiteWirdVerlassen()) return;
        console.error("Laden fehlgeschlagen:", fehler);
        const meldung = fehler instanceof Error ? fehler.message : String(fehler);
        if (aktiv) setzeZustand({ schluessel, wert: { art: "fehler", meldung } });
      });
    return () => {
      aktiv = false;
    };
    // `lade` darf bei jedem Aufruf neu sein; maßgeblich ist der Schlüssel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel]);
  return zustand.schluessel === schluessel ? zustand.wert : anfang<T>(schluessel);
}
