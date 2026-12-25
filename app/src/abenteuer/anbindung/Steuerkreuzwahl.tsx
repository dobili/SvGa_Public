/**
 * Wahl im Spielmenü: Steuerkreuz rechts (Vorgabe, Einhand mit rechts) oder links; der
 * Aktionsknopf und „Weiter“ im Dialog liegen dann auf der anderen Seite
 * (docs/spiel/30_Bedienung_und_Brettstile.md, Abschnitt 2).
 *
 * Rolle im Gesamtbild: Teil von anbindung/AbenteuerAnsicht.tsx (Spielmenü), neben den Tonreglern.
 * Seit 25.12.2026 auch fürs Querformat, mit eigener Wahl (Vorgabe links wie bisher).
 * Die Werte stehen wie der Ton in den Einstellungen der App (abenteuersteuerkreuz,
 * abenteuersteuerkreuzquer) und gehen mit der Datensicherung mit; AbenteuerAnsicht schreibt sie als
 * data-steuerkreuz und data-steuerkreuz-quer an die Ansicht, die Lage der Knöpfe regelt
 * bedienung.css, die Ränder der Kamera oberwelt/joystickseite.ts.
 * Abhängigkeiten: app/einstellungen.ts, i18n.
 */
import {
  aendereEinstellungen,
  useEinstellungen,
  type Steuerkreuzseite,
} from "../../app/einstellungen";
import { t } from "../../i18n/sprache";

const SEITEN: readonly Steuerkreuzseite[] = ["rechts", "links"];

/** Die Einstellung je Lage des Handys und ihre Kennung in den Testnamen. */
const LAGEN = [
  { lage: "hoch", feld: "abenteuersteuerkreuz", kennung: "abenteuer-steuerkreuz" },
  { lage: "quer", feld: "abenteuersteuerkreuzquer", kennung: "abenteuer-steuerkreuz-quer" },
] as const;

/** Je zwei Wahlknöpfe „Joystick rechts“ und „Joystick links“ für Hoch- und Querformat. */
export function Steuerkreuzwahl() {
  const einstellungen = useEinstellungen();
  return LAGEN.map(({ lage, feld, kennung }) => (
    <fieldset key={lage} className="abenteuer-ton" data-testid={`${kennung}wahl`}>
      <legend>{t(`abenteuer.steuerkreuz.titel.${lage}`)}</legend>
      {SEITEN.map((seite) => (
        <label key={seite} className="abenteuer-tonregler">
          <input
            type="radio"
            name={kennung}
            value={seite}
            checked={einstellungen[feld] === seite}
            data-testid={`${kennung}-${seite}`}
            onChange={() => aendereEinstellungen({ [feld]: seite })}
          />
          {t(`abenteuer.steuerkreuz.${seite}`)}
        </label>
      ))}
    </fieldset>
  ));
}
