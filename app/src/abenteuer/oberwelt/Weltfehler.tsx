/**
 * Der Satz, wenn die Karte eines Spielstands nicht lädt, mit „Noch einmal versuchen“ (N59).
 *
 * Warum: Ohne Netz stand dort „Failed to fetch“, und weiter ging es nur mit einem Neuladen der App.
 * Kommt das Netz zurück, versucht es das Spiel von selbst.
 * Rolle im Gesamtbild: Teil von Oberwelt.tsx. Abhängigkeiten: texte/texte.ts.
 */
import { useEffect, useRef } from "react";
import { tSpiel } from "../texte/texte";

/** Eingaben: der fertige Satz (texte/ortsfehler.ts) und der neue Versuch (kern.ts, stelleNeuAuf). */
export function Weltfehler({
  fehler,
  beiNochmal,
}: {
  readonly fehler: string;
  readonly beiNochmal: () => void;
}) {
  const nochmal = useRef(beiNochmal);
  useEffect(() => {
    nochmal.current = beiNochmal;
  });
  useEffect(() => {
    const beiNetz = () => nochmal.current();
    window.addEventListener("online", beiNetz);
    return () => window.removeEventListener("online", beiNetz);
  }, []);
  return (
    <div className="abenteuer-ergebnis" role="alert" data-testid="abenteuer-weltfehler">
      <p className="fehlertext">{fehler}</p>
      <button type="button" className="knopf-haupt" onClick={beiNochmal}>
        {tSpiel("oberwelt.nochmal")}
      </button>
    </div>
  );
}
