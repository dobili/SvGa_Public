/**
 * Der Knopf „Überspringen“ im Gespräch, während es läuft „Anhalten“ (Ablauf in ueberspringen.ts).
 * Rolle im Gesamtbild: Teil von dialog/Dialog.tsx, neben „Weiter“. Abhängigkeiten: texte/texte.ts.
 */
import { tSpiel } from "../texte/texte";
import "./ueberspringen.css";

export function Sprungknopf({
  springt,
  setze,
}: {
  readonly springt: boolean;
  readonly setze: (springt: boolean) => void;
}) {
  return (
    <button
      type="button"
      className="abenteuer-dialog-ueberspringen"
      data-testid="abenteuer-dialog-ueberspringen"
      onClick={() => setze(!springt)}
    >
      {tSpiel(springt ? "dialog.anhalten" : "dialog.ueberspringen")}
    </button>
  );
}
