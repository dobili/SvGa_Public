/**
 * Eine Aufgabe aus „Erste Schritte“: Auftrag, Brett mit Sternen, Rückmeldung.
 *
 * Rolle im Gesamtbild: Lektion.tsx reicht die Aufgaben der Reihe nach herein. Ein falscher Zug
 * bleibt stehen, bis der Leser „Noch einmal“ tippt; danach gibt es auf Wunsch einen Tipp (die
 * Figur, die zieht). Kein Zähler für Fehler: Hier soll niemand etwas falsch machen können.
 * Abhängigkeiten: useLektionsbrett.ts, ui/brett, training/ersteschritte, i18n.
 */
import { Lightbulb, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { Markierung } from "../../../analyse/werkzeug";
import { liesMerker } from "../../../app/merker";
import { t, type Textschluessel } from "../../../i18n/sprache";
import type { Lektionsaufgabe as Aufgabe } from "../../../training/ersteschritte/lektionen";
import { tippfelder } from "../../../training/ersteschritte/lektionszug";
import { Brett } from "../../brett/Brett";
import { useLektionsbrett, type Lektionsbrett } from "./useLektionsbrett";

const SYMBOLGROESSE = 18;
const STERN = "★";

/** Sterne in Gold, der Tipp in Blau. */
function markierungen(brett: Lektionsbrett, tipp: readonly string[]): Markierung[] {
  const { stand } = brett;
  return [
    ...stand.offen.map((feld): Markierung => ({ typ: "feld", farbe: "gold", feld, text: STERN })),
    ...tipp.map((feld): Markierung => ({ typ: "feld", farbe: "blau", feld })),
  ];
}

/** Rückmeldung nach dem Zug und die Knöpfe dazu. */
function Rueckmeldung({
  brett,
  text,
  mitTipp,
  beiTipp,
  weiter,
}: {
  brett: Lektionsbrett;
  text: Textschluessel;
  mitTipp: boolean;
  beiTipp: () => void;
  weiter: () => void;
}) {
  const { stand, letzterZug, vonVorn } = brett;
  if (stand.geloest)
    return (
      <>
        <p className="meldung gut" role="status">
          {t("ersteschritte.richtig")}
        </p>
        <button type="button" className="knopf-haupt" onClick={weiter}>
          {t("ersteschritte.weiter")}
        </button>
      </>
    );
  return (
    <>
      {stand.fehler && (
        <p className="meldung schlecht" role="status">
          {t(`ersteschritte.fehler.${stand.fehler}`)}
          {stand.fehler === "falsch" && ` ${t(`${text}.falsch` as Textschluessel)}`}
        </p>
      )}
      {brett.verboten && (
        <p className="meldung schlecht" role="status">
          {t("ersteschritte.fehler.verboten")}
        </p>
      )}
      <div className="knopfzeile">
        {letzterZug && (
          <button type="button" className="knopf-zweit" onClick={vonVorn}>
            <RotateCcw className="knopfzeichen" size={SYMBOLGROESSE} aria-hidden="true" />
            {t("ersteschritte.nochmal")}
          </button>
        )}
        {mitTipp && !stand.fehler && (
          <button type="button" className="knopf-zweit" onClick={beiTipp}>
            <Lightbulb className="knopfzeichen" size={SYMBOLGROESSE} aria-hidden="true" />
            {t("ersteschritte.tipp")}
          </button>
        )}
      </div>
    </>
  );
}

/** Die Aufgabe; `text` ist ihr Auftrag, `weiter` folgt nach der Lösung. */
export function Lektionsaufgabe({
  aufgabe,
  text,
  weiter,
}: {
  aufgabe: Aufgabe;
  text: Textschluessel;
  weiter: () => void;
}) {
  const brett = useLektionsbrett(aufgabe);
  const [tipp, setzeTipp] = useState(false);
  const [koordinaten] = useState(liesMerker("koordinaten") !== "aus");
  const { stand } = brett;
  const offen = !stand.geloest && !stand.fehler;
  return (
    <>
      <p className="trainer-auftrag" data-testid="lektion-auftrag">
        {t(text)}
      </p>
      <div className="brettbereich">
        <Brett
          fen={stand.fen}
          markierungen={markierungen(brett, tipp && offen ? tippfelder(aufgabe) : [])}
          koordinaten={koordinaten}
          letzterZug={brett.letzterZug}
          ausgewaehlt={brett.figur}
          ziele={brett.ziele}
          beiFeld={brett.beiFeld}
          ziehen={brett.ziehen}
          beschriftung={t("ersteschritte.brett")}
        />
      </div>
      <div className="erstschritt-rueckmeldung">
        <Rueckmeldung
          brett={brett}
          text={text}
          mitTipp={aufgabe.art === "zug" && !tipp}
          beiTipp={() => setzeTipp(true)}
          weiter={weiter}
        />
      </div>
    </>
  );
}
