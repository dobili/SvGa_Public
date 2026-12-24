/**
 * „Willst du wirklich aufgeben?“ im Fuß der Partie (PartieHuelle.tsx).
 *
 * Eigene Komponente, damit ihre Knöpfe mit dem Erscheinen kurz gesperrt sind: Sie stehen an der Stelle
 * von „Aufgeben“, und ein Doppeltipp verlor die Partie, ohne dass man die Frage sah (24.12.2026).
 * Abhängigkeiten: texte/texte.ts, useKurzsperre.ts.
 */
import { tSpiel } from "../texte/texte";
import { useKurzsperre } from "./useKurzsperre";

export function Aufgabefrage({ beiJa, beiNein }: { beiJa: () => void; beiNein: () => void }) {
  const bereit = useKurzsperre();
  return (
    <section className="abenteuer-huelle-fuss">
      <p>{tSpiel("huelle.aufgebenFrage")}</p>
      <div className="knopfreihe">
        <button type="button" className="knopf-gefahr" disabled={!bereit} onClick={beiJa}>
          {tSpiel("huelle.aufgebenJa")}
        </button>
        <button type="button" className="knopf-zweit" disabled={!bereit} onClick={beiNein}>
          {tSpiel("huelle.aufgebenNein")}
        </button>
      </div>
    </section>
  );
}
