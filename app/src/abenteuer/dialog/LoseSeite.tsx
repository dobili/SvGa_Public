/**
 * Lose Buchseite frei über der Welt (dialog/loseseite.ts, Wunsch des Autors 19.12.2026): Papier mit
 * ausgerissener Bindungskante, darauf das Brett im Papierstil und der Bleistiftvermerk.
 *
 * Rolle im Gesamtbild: Teil des Dialogs (dialog/Dialog.tsx) an der Stelle des Brettbeispiels; das
 * Fenster mit Satz und „Weiter“ bleibt darunter. Hoch steht die Seite oben über der Welt, quer in
 * der freien Fläche neben der Textspalte (dialog/loseseite.css), wie ein Großbild.
 * Abhängigkeiten: dialog/Brettbeispiel.tsx, dialog/loseseite.ts.
 */
import { Brettbeispiel } from "./Brettbeispiel";
import type { Brettmarke } from "./brettmarke";
import { teileVermerk } from "./loseseite";

/**
 * Zeigt die Seite. Eingaben: Marke `fund.seiteNN` und der Text der Zeile (für den Vermerk).
 * Beispiel: seite07 mit „Mit Bleistift darunter: „Ein Springer, zwei Ziele.““ → Brett, darunter
 * grau „„Ein Springer, zwei Ziele.““.
 */
export function LoseSeite({ marke, text }: { readonly marke: Brettmarke; readonly text: string }) {
  const { vermerk } = teileVermerk(text);
  return (
    <figure className="abenteuer-loseseite" data-testid="abenteuer-loseseite">
      <Brettbeispiel marke={marke} />
      {vermerk && (
        <figcaption className="abenteuer-dialog-bleistift" data-testid="abenteuer-bleistift">
          {vermerk}
        </figcaption>
      )}
    </figure>
  );
}
