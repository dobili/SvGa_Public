/**
 * Großansicht eines Bildes über der Dialogzeile (Atmosphäre T7): Zeitung, Foto, Sternenhimmel.
 *
 * Rolle im Gesamtbild: Teil des Dialogfensters (dialog/Dialog.tsx). Den Pfad bildet
 * dialog/grossbild.ts aus dem Tag `#bild:kennung`. Fehlt das Bild im Paket, zeigt die Ansicht
 * nichts, und die Zeile erscheint wie sonst.
 * Abhängigkeiten: dialog/usePaketbild.ts (Laden aus dem Paket).
 */
import { usePaketbild } from "./usePaketbild";

/**
 * Zeigt das Bild zum Pfad groß an, solange die Zeile steht. Eingabe: Pfad im Paket.
 * Ausgabe: das Bild oder nichts (noch nicht geladen oder fehlt).
 */
export function Grossansicht({ pfad }: { readonly pfad: string }) {
  const adresse = usePaketbild(pfad);
  if (!adresse) return null;
  // Das Bild erzählt mit der Zeile darunter; die Zeile trägt den Sinn, deshalb kein Alternativtext.
  return (
    <figure className="abenteuer-grossansicht" data-testid="abenteuer-grossansicht">
      <img src={adresse} alt="" />
    </figure>
  );
}
