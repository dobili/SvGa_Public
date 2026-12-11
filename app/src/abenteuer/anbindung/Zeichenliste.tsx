/**
 * Eine Zeichenerklärung zum Zeigen: farbige Zeichen mit Stichwort, darunter die Kennungen
 * („W1 ungedeckte Figur“), auf Wunsch mit ganzem Satz.
 *
 * Rolle im Gesamtbild: gemeinsame Anzeige für die Kartenlehre (Zeichen der Seite und alle Zeichen
 * der Karte, anbindung/Kartenlehre.tsx) und die Partie (was gerade am Brett steht,
 * anbindung/Brettzeichen.tsx); Befund und Wunsch des Autors, 10.12.2026. Die Zeichen sind
 * dieselben wie auf den Werkzeugkarten der App (ui/werkzeuge/Pfeillegende.tsx).
 * Abhängigkeiten: ui/werkzeuge/Pfeillegende.tsx, anbindung/zeichenerklaerung.ts (Typen).
 */
import { Legendensymbol } from "../../ui/werkzeuge/Pfeillegende";
import type { Zeichenerklaerung } from "./zeichenerklaerung";

/**
 * Zeichen und Kennungen einer Erklärung; nichts, wenn beide leer sind.
 * Eingaben: die Erklärung; `lang` zeigt den ganzen Satz zu jeder Kennung; `kennungTestid`
 * benennt die Kennungsliste für die Oberflächentests.
 * Beispiel: <Zeichenliste erklaerung={…} lang /> → „[rote Kennung] Signal bei dir … W4 doppelte
 * Aufgabe: Eine Figur bewacht zwei Dinge zugleich …“.
 */
export function Zeichenliste({
  erklaerung,
  lang = false,
  kennungTestid,
}: {
  readonly erklaerung: Zeichenerklaerung;
  readonly lang?: boolean;
  readonly kennungTestid?: string;
}) {
  if (erklaerung.zeichen.length === 0 && erklaerung.kennungen.length === 0) return null;
  return (
    <>
      {erklaerung.zeichen.length > 0 && (
        <ul className="pfeillegende">
          {erklaerung.zeichen.map((z) => (
            <li key={`${z.zeichen}-${z.farbe}`}>
              <Legendensymbol zeichen={z.zeichen} farbe={z.farbe} />
              <span>{z.text}</span>
            </li>
          ))}
        </ul>
      )}
      {erklaerung.kennungen.length > 0 && (
        <ul className="abenteuer-kartenlehre-kennungen" data-testid={kennungTestid}>
          {erklaerung.kennungen.map((k) => (
            <li key={k.kennung}>
              <strong>{k.kennung}</strong> {k.text}
              {lang && k.lang ? `: ${k.lang}` : ""}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
