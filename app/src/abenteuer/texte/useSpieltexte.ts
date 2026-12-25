/**
 * Lädt die Spieltexte der App-Sprache schon vor der Welt: für Hauptmenü, Erfolge, Partie und Runde.
 *
 * Warum: Bis zur Prüfung vom 25.12.2026 kamen sie erst mit der Welt (oberwelt/weltdaten.ts). Wer auf
 * Englisch spielte, las im Hauptmenü nach jedem Start „Act 1 · Landstraße nach Cedar Creek“, und
 * das Fenster „Erfolge“ war dort ganz deutsch.
 * Rolle im Gesamtbild: Hook für anbindung/AbenteuerAnsicht.tsx (Menü und Welt) und
 * anbindung/Spielbereit.tsx (Partie, Runde, Besprechung); beide warten auf die Texte.
 * Abhängigkeiten: React, i18n (Sprache der App), texte/texte.ts (Laden, Rückfall auf Deutsch).
 */
import { useEffect, useState } from "react";
import { sprache } from "../../i18n/sprache";
import { ladeSpieltexte, spielsprache } from "./texte";

/**
 * Eingabe: ob das Spielpaket da ist (vorher gibt es keine Textdatei). Ausgabe: ob die Texte
 * feststehen; einmal wahr, bleibt es so.
 * Beispiel: App auf Englisch, Paket geladen → erst false, dann true, und im Hauptmenü steht
 * „Country road to Cedar Creek“.
 * Sonderfälle: Deutsch ist eingebaut, dann sofort true. Fehlt die Datei der Sprache, wird es auch
 * true, und die Texte sind deutsch.
 */
export function useSpieltexte(paketDa: boolean): boolean {
  const gewuenscht = sprache();
  const [bereit, setzeBereit] = useState(() => spielsprache() === gewuenscht);
  useEffect(() => {
    if (!paketDa) return undefined;
    let gilt = true;
    void ladeSpieltexte(gewuenscht).then(() => {
      if (gilt) setzeBereit(true);
    });
    return () => {
      gilt = false;
    };
  }, [paketDa, gewuenscht]);
  return bereit;
}
