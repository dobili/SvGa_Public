/**
 * Titel im Tagebuch und im Reisefenster mit ⓘ: Die Erklärung dazu ist anfangs zu und klappt darunter auf.
 *
 * Warum: Wunsch des Autors (28.12.2026): weniger Bedientext in den Fenstern des Spiels, mehr Symbole,
 * damit auch Kinder ab 10 sich zurechtfinden. Die Sätze gehen dabei nicht verloren.
 * Rolle im Gesamtbild: Teil der Seiten von oberwelt/TagebuchSeiten.tsx und von oberwelt/Reisen.tsx.
 * Abhängigkeiten: anbindung/Menuekachel.tsx (Infoknopf), ui/Symbol.tsx, tagebuchkarten.css.
 * Beispiel: „Meine Hilfskarten“ ⓘ → „Münzen gibt es für …“.
 */
import { useId, useState } from "react";
import { Infoknopf } from "../anbindung/Menuekachel";
import { Symbol, type Symbolname } from "../ui/Symbol";

/**
 * Eingaben: Titel und Erklärung als fertige Texte. Mit `symbol` ist es der Titel des ganzen Fensters
 * („Mit der Monatskarte reisen“ mit Fahrkarte), sonst ein Zwischentitel.
 */
export function Buchtitel({
  titel,
  erklaerung,
  symbol,
}: {
  readonly titel: string;
  readonly erklaerung: string;
  readonly symbol?: Symbolname;
}) {
  const id = useId();
  const [offen, setzeOffen] = useState(false);
  return (
    <>
      <div className="abenteuer-buch-infotitel">
        {symbol && <Symbol name={symbol} />}
        {symbol ? <h2>{titel}</h2> : <h3>{titel}</h3>}
        <Infoknopf name={titel} offen={offen} steuert={id} beiKlick={() => setzeOffen(!offen)} />
      </div>
      <p id={id} className="abenteuer-menuezeile-info" hidden={!offen}>
        {erklaerung}
      </p>
    </>
  );
}
