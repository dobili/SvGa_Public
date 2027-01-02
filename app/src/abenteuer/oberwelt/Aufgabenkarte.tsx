/**
 * Eine Aufgabe im Clubtagebuch als Karte: links Symbol oder Zielpfeil, daneben der Titel und darunter
 * der ganze Questtext, rechts auf Wunsch ein Knopf.
 *
 * Warum (Wunsch des Autors, 28.12.2026): „Da ist auch seeehr viel Text“, aber „bei den Questtexten würde
 * ich definitiv auch nicht kürzen“. Der Text bleibt, nur die Gliederung ändert sich: Titel, Text und Knopf
 * sind getrennt; vorher hing „Lösen“ mitten im Satz. Das Hauptziel (`ziel`) hat einen goldenen Rand.
 * Rolle im Gesamtbild: TagebuchSeiten.tsx, Tagesraetsel.tsx, Tagesgegnerzeile.tsx; Aussehen in
 * tagebuchkarten.css.
 * Abhängigkeiten: ui/Symbol.tsx, texte/wortfugen.ts.
 */
import type { ReactNode } from "react";
import { mitFugen } from "../texte/wortfugen";
import { Symbol, type Symbolname } from "../ui/Symbol";

/** Die Karte als Listeneintrag. */
export function Aufgabenkarte({
  symbol,
  pfeil,
  titel,
  text,
  knopf,
  ziel = false,
  testid,
}: {
  readonly symbol: Symbolname;
  /** Zielpfeilknopf statt des Symbols, wenn die Aufgabe ein Ziel in der Welt hat. */
  readonly pfeil?: ReactNode;
  readonly titel: string;
  readonly text?: ReactNode;
  readonly knopf?: ReactNode;
  /** Das Hauptziel: hervorgehoben. */
  readonly ziel?: boolean;
  readonly testid?: string;
}) {
  return (
    <li className="abenteuer-aufgabe" data-ziel={ziel ? "ja" : undefined} data-testid={testid}>
      {pfeil || <Symbol name={symbol} />}
      <div className="abenteuer-aufgabe-text">
        <strong>{mitFugen(titel)}</strong>
        {text && <p>{typeof text === "string" ? mitFugen(text) : text}</p>}
      </div>
      {knopf}
    </li>
  );
}
