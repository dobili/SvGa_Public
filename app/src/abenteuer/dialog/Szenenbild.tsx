/**
 * Szenenbild über der ganzen Karte (`#szenenbild:kennung` bis `#szenenbild:aus`, dialog/szenenbild.ts).
 *
 * Rolle im Gesamtbild: Teil des Dialogs (dialog/Dialog.tsx), liegt als Geschwister vor dem
 * Dialogfenster über der Welt; Fenster, Menü und Untertitel bleiben darüber lesbar. Es blendet
 * sanft ein und, wenn eine Zeile es beendet, sanft aus. Endet der Dialog, geht es mit ihm (der
 * Kartenwechsel einer Reise hat seine eigene Blende). Quer steht das Bild in der freien Fläche
 * neben der Textspalte (szenenbild.css). Der dunkle Grund deckt die Karte auch dann, wenn das Bild
 * noch lädt oder im Paket fehlt: Eine stehende Karte unter einer erzählten Fahrt war der Befund.
 * Hochkant sagt dialog/szenenbild.ts (bildmitte), welcher Teil des Bilds zu sehen ist.
 * Abhängigkeiten: dialog/usePaketbild.ts (Laden aus dem Paket), szenenbild.css.
 */
import { type CSSProperties, useEffect, useState } from "react";
import { bildmitte } from "./szenenbild";
import { usePaketbild } from "./usePaketbild";
import "./szenenbild.css";

/** Dauer der Blende beim Beenden (wie die Animation in szenenbild.css). */
const AUSBLENDEN_MS = 700;

/**
 * Zeigt das Szenenbild zum Pfad; null blendet ein stehendes Bild aus. Eingabe: Pfad im Paket
 * oder null. Ausgabe: die deckende Fläche mit Bild, oder nichts.
 * Beispiel: „bilder/busfahrt.webp“ über der Haltestelle von Cedar Creek.
 */
export function Szenenbild({ pfad }: { readonly pfad: string | null }) {
  // Der zuletzt gezeigte Pfad bleibt während der Blende stehen; ein neuer Pfad gilt sofort
  // (Anpassen beim Zeichnen statt im Effekt, wie React es für abgeleiteten Zustand empfiehlt).
  const [gezeigt, setzeGezeigt] = useState<string | null>(pfad);
  if (pfad !== null && pfad !== gezeigt) setzeGezeigt(pfad);
  const blendetAus = pfad === null && gezeigt !== null;
  useEffect(() => {
    if (!blendetAus) return;
    const uhr = window.setTimeout(() => setzeGezeigt(null), AUSBLENDEN_MS);
    return () => window.clearTimeout(uhr);
  }, [blendetAus]);
  const adresse = usePaketbild(gezeigt);
  if (gezeigt === null) return null;
  // Schmuck zur Zeile: Der Text trägt den Sinn, deshalb kein Alternativtext und aria-hidden.
  return (
    <div
      className="abenteuer-szenenbild"
      data-testid="abenteuer-szenenbild"
      data-szenenbild={gezeigt}
      data-zustand={blendetAus ? "aus" : "an"}
      aria-hidden="true"
      style={{ "--bildmitte": bildmitte(gezeigt) } as CSSProperties}
    >
      {adresse && <img key={gezeigt} src={adresse} alt="" />}
    </div>
  );
}
