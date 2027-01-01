/**
 * Der kleine Schalter am Textkasten über einem Erzählbild: klappt den Text weg und wieder her.
 *
 * Nur hochkant zu sehen (szenenbild.css): Quer steht das Bild neben der Textspalte und ist ganz frei.
 * „Weiter“ bleibt auch eingeklappt stehen; Antworten erscheinen wieder mit dem Text.
 * Rolle im Gesamtbild: Teil von dialog/Dialog.tsx, Ablauf in useErzaehlbild.ts.
 * Abhängigkeiten: texte/texte.ts, szenenbild.css.
 */
import { tSpiel } from "../texte/texte";

export function Bildschalter({
  zu,
  beiKlick,
}: {
  readonly zu: boolean;
  readonly beiKlick: () => void;
}) {
  return (
    <button
      type="button"
      className="abenteuer-bildschalter"
      aria-label={tSpiel(zu ? "dialog.textZeigen" : "dialog.bildAnsehen")}
      aria-expanded={!zu}
      data-testid="abenteuer-bildschalter"
      onClick={beiKlick}
    >
      <svg
        viewBox="0 0 12 12"
        width="24"
        height="24"
        aria-hidden="true"
        shapeRendering="crispEdges"
      >
        <path
          d={
            zu
              ? "M1 8h2v-2h2v-2h2v2h2v2h2v2h-2v-2h-2v-2h-2v2h-2v2h-2z"
              : "M1 2h2v2h2v2h2v-2h2v-2h2v2h-2v2h-2v2h-2v-2h-2v-2h-2z"
          }
        />
      </svg>
    </button>
  );
}
