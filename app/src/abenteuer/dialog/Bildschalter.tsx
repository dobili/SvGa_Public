/**
 * Der kleine Schalter zu einem Erzählbild: klappt den Text weg und wieder her.
 *
 * Eingeklappt ist das ganze Feld fort (Wunsch des Autors, 1.1.2027); nur dieser Pfeil steht noch da,
 * immer an derselben Stelle unten rechts über dem Bild. Weiter geht es erst nach dem Aufklappen.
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
      className={zu ? "abenteuer-bildschalter abenteuer-bildschalter-zu" : "abenteuer-bildschalter"}
      // Der Pfeil im Feld ist mit ihm verschwunden: Der Fokus geht auf diesen über (Tastatur, Vorleser).
      autoFocus={zu}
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
