/**
 * Macht Partie, Aufgabenrunde und Besprechung auch ohne die Welt spielbereit: Texte in der Sprache
 * der App, Rivale oder Rivalin, Held oder Heldin nach dem Spielstand.
 *
 * Warum: Diese Bildschirme öffnen sich nach dem Neuladen direkt, ohne den Weg über die Welt, die
 * sonst alles lädt. Auf Englisch standen dort bis zur Rückkehr deutsche Texte (Prüfung 25.12.2026).
 * Rolle im Gesamtbild: Hülle um die Bildschirme in app/zusatzansichten.ts.
 * Abhängigkeiten: texte/useSpieltexte.ts, anbindung/textquellen.ts, anbindung/dienste.ts.
 */
import type { ComponentType } from "react";
import { useSpieltexte } from "../texte/useSpieltexte";
import { standJetzt } from "./dienste";
import { verbindeTextquellen } from "./textquellen";

/**
 * Eingabe: ein Bildschirm des Spiels. Ausgabe: derselbe Bildschirm, der erscheint, sobald seine
 * Texte da sind (auf Deutsch sofort).
 * Beispiel: Aufgabenrunde bei Mae auf Englisch neu geladen → „Public library“, nicht „Stadtbibliothek“.
 * Sonderfall: Fehlt die Übersetzung im Paket, erscheint er auf Deutsch.
 */
export function mitSpieltexten<P extends object>(Bildschirm: ComponentType<P>): ComponentType<P> {
  verbindeTextquellen(standJetzt);
  function Spielbereit(eigenschaften: P) {
    return useSpieltexte(true) ? <Bildschirm {...eigenschaften} /> : null;
  }
  return Spielbereit;
}
