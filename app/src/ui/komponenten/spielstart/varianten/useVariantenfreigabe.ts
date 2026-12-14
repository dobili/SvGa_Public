/**
 * Freigabe der Varianten für die Seite „Varianten“: je Variante der Weg, auf dem sie frei ist
 * (immer, App-Ziel, Schach-Abenteuer) oder gesperrt.
 *
 * Rolle im Gesamtbild: Die Regeln stehen rein in training/variantenfreigabe.ts; dieser Hook holt
 * die Lage des Lesers (Extras, ui/komponenten/extras/extralage.ts) und den Spielstand des
 * Abenteuers aus dem Speicher. Ohne Spielstand (Buch-Fassung ohne Spiel) zählt nur das App-Ziel.
 * Abhängigkeiten: training/variantenfreigabe.ts, extras/extralage.ts, speicher.
 */
import { useMemo } from "react";
import { useSpeicher } from "../../../../speicher/speicher";
import {
  APPVARIANTEN,
  ausDemSpiel,
  freigabeweg,
  type Appvariantenangabe,
  type Freigabeweg,
  type Spielfreigabe,
} from "../../../../training/variantenfreigabe";
import { useExtralage } from "../../extras/extralage";

/** Eine Variante mit ihrem Freigabeweg. */
export interface Variantenfreigabe {
  readonly angabe: Appvariantenangabe;
  readonly weg: Freigabeweg;
}

/**
 * Alle Varianten der App mit ihrem Weg, in der Reihenfolge von APPVARIANTEN.
 * Beispiel: ohne Fortschritt → Blindschach und Schach960 „immer“, die anderen „gesperrt“.
 */
export function useVariantenfreigabe(): readonly Variantenfreigabe[] {
  const lage = useExtralage();
  // `freieVarianten` schreibt das Spiel nach einem Variantensieg (abenteuer/regeln/freievarianten.ts);
  // gelesen wird lose, damit die Freigabe nicht vom Spieltyp abhängt.
  const stand = useSpeicher((z) => z.daten.abenteuer) as Spielfreigabe | null;
  return useMemo(() => {
    const spiel = ausDemSpiel(stand);
    return APPVARIANTEN.map((angabe) => ({ angabe, weg: freigabeweg(angabe, lage, spiel) }));
  }, [lage, stand]);
}
