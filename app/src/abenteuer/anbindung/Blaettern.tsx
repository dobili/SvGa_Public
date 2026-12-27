/**
 * Nachspielen der beendeten Partie in der Spielhülle (PartieHuelle.tsx): ein Halbzug zurück oder vor.
 * Abhängigkeiten: texte/texte.ts.
 */
import { tSpiel } from "../texte/texte";

/** Blätterknöpfe der beendeten Partie: ein Halbzug zurück oder vor, dazwischen der Stand. */
export function Blaettern({
  stelle,
  anzahl,
  setze,
}: {
  stelle: number;
  anzahl: number;
  setze: (stelle: number) => void;
}) {
  return (
    <div className="abenteuer-huelle-blaettern" data-testid="abenteuer-partie-blaettern">
      <button
        type="button"
        className="chip"
        disabled={stelle === 0}
        aria-label={tSpiel("huelle.zugZurueck")}
        data-testid="abenteuer-partie-zurueck"
        onClick={() => setze(stelle - 1)}
      >
        ◀
      </button>
      <span role="status">{tSpiel("huelle.nachspielStand", { zug: stelle, anzahl })}</span>
      <button
        type="button"
        className="chip"
        disabled={stelle >= anzahl}
        aria-label={tSpiel("huelle.zugVor")}
        data-testid="abenteuer-partie-vor"
        onClick={() => setze(stelle + 1)}
      >
        ▶
      </button>
    </div>
  );
}
