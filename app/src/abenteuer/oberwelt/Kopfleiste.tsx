/**
 * Leiste über der Welt: Tagebuch, Reisebrett (Übungspartie), Monatskarte (Reisen) und der
 * Sonnenstand, dazu die Münzen.
 *
 * Rolle im Gesamtbild: Teil von oberwelt/Oberwelt.tsx, ausgelagert, damit der Bildschirm lesbar
 * bleibt. In Erinnerungen (Ambroses Zeit) zeigt die Oberwelt sie nicht (F3). Welche Knöpfe
 * erscheinen, entscheidet die Oberwelt; hier nur Anzeige. Seit docs/spiel/30 (Bedienung mit dem
 * Daumen) lagen die Knöpfe unten; seit 20.11.2026 (Wunsch des Autors) sind sie kleine
 * Symbolknöpfe in einer Reihe neben dem Menü ☰, seit 30.11.2026 (Wunsch des Autors: „alles immer
 * links oben“) oben links, mit dem Sonnenstand am Ende der Reihe; die Lage regelt bedienung.css.
 * Jeder Knopf zeigt nur sein Zeichen; der Name bleibt sein zugänglicher Name
 * (aria-label) und steht als verborgener Text im Knopf. Die Münzen stehen oben, aber nur,
 * wenn sich ihre Zahl ändert, und im Laden (Muenzanzeige.tsx, Wunsch des Autors, 20.11.2026).
 * Symbole statt Emojis seit dem 28.12.2026 (ui/Symbol.tsx): Die Fahrkarte war winzig, das Rad blass.
 * Abhängigkeiten: ui/Symbol.tsx, texte/texte.ts, oberwelt/Muenzanzeige.tsx, oberwelt/Sonnenstand.tsx.
 */
import { spielminuteJetzt } from "../regeln/spieluhr";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { Symbol, type Symbolname } from "../ui/Symbol";
import { Muenzanzeige } from "./Muenzanzeige";
import { Radknopf } from "./Radknopf";
import { Sonnenstand } from "./Sonnenstand";

/** Ein Knopf der Leiste: Symbol (sichtbar) und Name (zugänglicher Name). */
function Leistenknopf({
  symbol,
  text,
  testid,
  zusatz = "",
  beiKlick,
}: {
  readonly symbol: Symbolname;
  readonly text: string;
  readonly testid: string;
  readonly zusatz?: string;
  readonly beiKlick: () => void;
}) {
  return (
    <button
      type="button"
      className={`abenteuer-tagebuchknopf ${zusatz}`}
      aria-label={text}
      onClick={beiKlick}
      data-testid={testid}
    >
      <span className="abenteuer-leiste-zeichen">
        <Symbol name={symbol} />
      </span>
      <span className="abenteuer-leiste-text" aria-hidden="true">
        {text}
      </span>
    </button>
  );
}

export function Kopfleiste(props: {
  /** Münzen und Spieluhr (für den Sonnenstand). */
  readonly stand: Pick<Abenteuerstand, "muenzen" | "spieluhr">;
  /** Im Laden bleibt die Münzanzeige stehen (Wunsch des Autors, 20.11.2026). */
  readonly imLaden: boolean;
  readonly beiTagebuch: () => void;
  /** Der Sonnenstand öffnet das Zeitfenster mit „Warten …“ (useWarten.tsx). */
  readonly beiUhr: () => void;
  /** Der Tagebuchknopf pulsiert einmal (Hinweis zur Steuerung, Steuerhinweis.tsx). */
  readonly tagebuchPuls?: boolean;
  /** Rückruf fürs Reisebrett, oder null, wenn der Knopf fehlt. */
  readonly beiReisebrett: (() => void) | null;
  /** Rückruf für die Monatskarte, oder null, wenn der Knopf fehlt. */
  readonly beiReisen: (() => void) | null;
}) {
  return (
    <>
      <nav className="abenteuer-leiste" aria-label={tSpiel("oberwelt.leiste")}>
        <Leistenknopf
          symbol="tagebuch"
          text={tSpiel("tagebuch.knopf")}
          testid="abenteuer-tagebuchknopf"
          zusatz={props.tagebuchPuls ? "abenteuer-tagebuchknopf-puls" : ""}
          beiKlick={props.beiTagebuch}
        />
        {props.beiReisebrett && (
          <Leistenknopf
            symbol="springer"
            text={tSpiel("reisebrett.knopf")}
            testid="abenteuer-reisebrettknopf"
            zusatz="abenteuer-reisebrettknopf"
            beiKlick={props.beiReisebrett}
          />
        )}
        {props.beiReisen && (
          <Leistenknopf
            symbol="fahrkarte"
            text={tSpiel("reisen.knopf")}
            testid="abenteuer-reisenknopf"
            zusatz="abenteuer-reisenknopf"
            beiKlick={props.beiReisen}
          />
        )}
        <Radknopf />
        <Sonnenstand spielminute={spielminuteJetzt(props.stand)} beiKlick={props.beiUhr} />
      </nav>
      <Muenzanzeige muenzen={props.stand.muenzen} immer={props.imLaden} />
    </>
  );
}
