/**
 * Bausteine des Spielmenüs (Wunsch des Autors, 28.12.2026, Richtung B: „vielleicht mehr mit Symbolen,
 * da die Zielgruppe wenig liest“): Kachel mit Symbol und ein bis zwei Wörtern, Einstellungszeile mit
 * Symbol, Name, ⓘ und Bedienteil rechts, und das ⓘ, das eine Erklärung auf- und zuklappt.
 *
 * Rolle im Gesamtbild: Spielmenue.tsx und Menueeinstellungen.tsx; Aussehen in spielmenue.css. Vorbild für
 * die Ordnung sind die Einstellungen der App (ui/komponenten/einstellungen/Einstellungszeile.tsx).
 * Abhängigkeiten: i18n, ui/Symbol.tsx.
 */
import { useId, useState, type ReactElement, type ReactNode } from "react";
import { t } from "../../i18n/sprache";
import { Symbol, type Symbolname } from "../ui/Symbol";

/** Ein großer Knopf mit Symbol und kurzem Namen. */
export function Menuekachel({
  symbol,
  text,
  testid,
  gesperrt = false,
  beiKlick,
}: {
  /** Name eines Symbols oder ein fertiges Bild (Ortszeichen im Reisefenster). */
  readonly symbol: Symbolname | ReactElement;
  readonly text: string;
  readonly testid?: string;
  readonly gesperrt?: boolean;
  readonly beiKlick: () => void;
}) {
  return (
    <button
      type="button"
      className="knopf-zweit abenteuer-kachel"
      data-testid={testid}
      disabled={gesperrt}
      onClick={beiKlick}
    >
      <span className="abenteuer-kachel-inhalt">
        {typeof symbol === "string" ? <Symbol name={symbol} /> : symbol}
        <span>{text}</span>
      </span>
    </button>
  );
}

/** Der Knopf ⓘ zu einer Erklärung; `name` sagt Vorleseprogrammen, wozu. */
export function Infoknopf({
  name,
  offen,
  steuert,
  beiKlick,
}: {
  readonly name: string;
  readonly offen: boolean;
  readonly steuert: string;
  readonly beiKlick: () => void;
}) {
  return (
    <button
      type="button"
      className="abenteuer-infoknopf"
      aria-label={t("abenteuer.menue.info", { name })}
      aria-expanded={offen}
      aria-controls={steuert}
      onClick={beiKlick}
    >
      <Symbol name="info" />
    </button>
  );
}

/**
 * Eine Zeile: Symbol, Name, auf Wunsch ⓘ mit Erklärung (anfangs zu), rechts das Bedienteil.
 * Beispiel: 🔔 „Geräusche als Text“ ⓘ … Schalter.
 */
export function Menuezeile({
  symbol,
  name,
  erklaerung,
  children,
}: {
  readonly symbol: Symbolname;
  readonly name: ReactNode;
  readonly erklaerung?: string;
  readonly children: ReactNode;
}) {
  const [offen, setzeOffen] = useState(false);
  const id = useId();
  return (
    <div className="abenteuer-menuezeile">
      <Symbol name={symbol} />
      <span className="abenteuer-menuezeile-name">{name}</span>
      {erklaerung && (
        <Infoknopf
          name={typeof name === "string" ? name : ""}
          offen={offen}
          steuert={id}
          beiKlick={() => setzeOffen(!offen)}
        />
      )}
      {children}
      {erklaerung && (
        <p id={id} className="abenteuer-menuezeile-info" hidden={!offen}>
          {erklaerung}
        </p>
      )}
    </div>
  );
}

/** Ein Schalter an/aus (Kontrollkästchen als Pixelschalter); der Name steht in der Zeile daneben. */
export function Schalter({
  name,
  an,
  testid,
  beiWechsel,
}: {
  readonly name: string;
  readonly an: boolean;
  readonly testid: string;
  readonly beiWechsel: (an: boolean) => void;
}) {
  return (
    <input
      type="checkbox"
      role="switch"
      className="abenteuer-schalter"
      aria-label={name}
      checked={an}
      data-testid={testid}
      onChange={(e) => beiWechsel(e.target.checked)}
    />
  );
}
