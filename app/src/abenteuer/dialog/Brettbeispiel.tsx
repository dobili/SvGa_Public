/**
 * Kleines Brett über der Dialogzeile (Wunsch des Autors, 22.11.2026): Die Figur zeigt das Konzept,
 * von dem sie spricht, an einem Beispiel mit Pfeilen und Feldern.
 *
 * Rolle im Gesamtbild: Teil des Dialogfensters (dialog/Dialog.tsx), wie das Großbild
 * (dialog/Grossansicht.tsx) und mit dessen Lage: hochkant über dem Text, quer groß in der freien
 * Fläche neben der Textspalte (querformat.css). Das Brett ist nur zum Ansehen. Die Daten lädt es
 * einmal aus dem Paket (dialog/brettbeispieldaten.ts); fehlen sie, zeigt es nichts, und die Zeile
 * erscheint wie sonst.
 * Abhängigkeiten: dialog/brettmarke.ts, dialog/brettbeispieldaten.ts, ui/brett/Brett.tsx.
 */
import { Brett } from "../../ui/brett/Brett";
import { spielsprache, tSpiel } from "../texte/texte";
import { useBrettbeispiel } from "./brettbeispieldaten";
import { brettbild, type Brettmarke } from "./brettmarke";

/** Zeigt das Bild zur Marke; nichts, solange es lädt oder wenn es fehlt. */
export function Brettbeispiel({ marke }: { readonly marke: Brettmarke }) {
  const beispiel = useBrettbeispiel(marke.kennung);
  const bild = beispiel ? brettbild(beispiel, marke.bild) : null;
  if (!beispiel || !bild) return null;
  return (
    <figure
      className="abenteuer-grossansicht abenteuer-brettbeispiel"
      data-testid="abenteuer-brettbeispiel"
      data-beispiel={`${marke.kennung}.${marke.bild}`}
    >
      <Brett
        fen={bild.fen}
        markierungen={bild.markierungen}
        letzterZug={bild.letzterZug}
        beschriftung={tSpiel("dialog.brettbeispiel", {
          konzept: spielsprache() === "en" ? beispiel.konzeptEn : beispiel.konzept,
        })}
        koordinaten={false}
      />
    </figure>
  );
}
