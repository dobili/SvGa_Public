/**
 * Lädt die Spieltexte der App-Sprache schon für Startbild, Hauptmenü und Erfolge.
 *
 * Warum: Bis zur Prüfung vom 25.12.2026 kamen sie erst mit der Welt (oberwelt/weltdaten.ts). Wer auf
 * Englisch spielte, las im Hauptmenü nach jedem Start „Act 1 · Landstraße nach Cedar Creek“, und
 * das Fenster „Erfolge“ war dort ganz deutsch.
 * Rolle im Gesamtbild: Hook für anbindung/AbenteuerAnsicht.tsx; zeichnet sie neu, sobald die Texte da sind.
 * Abhängigkeiten: React, i18n (Sprache der App), texte/texte.ts (Laden, Rückfall auf Deutsch).
 */
import { useEffect, useState } from "react";
import { sprache } from "../../i18n/sprache";
import { ladeSpieltexte } from "./texte";

/**
 * Eingabe: ob das Spielpaket da ist (vorher gibt es keine Textdatei). Ausgabe: keine.
 * Beispiel: App auf Englisch, Paket geladen → im Hauptmenü steht „Country road to Cedar Creek“.
 * Sonderfall: Deutsch ist eingebaut, dann geschieht nichts.
 */
export function useSpieltexte(paketDa: boolean): void {
  const gewuenscht = sprache();
  const [, setzeGeladen] = useState("");
  useEffect(() => {
    if (!paketDa) return undefined;
    let gilt = true;
    void ladeSpieltexte(gewuenscht).then((geladen) => {
      if (gilt) setzeGeladen(geladen);
    });
    return () => {
      gilt = false;
    };
  }, [paketDa, gewuenscht]);
}
