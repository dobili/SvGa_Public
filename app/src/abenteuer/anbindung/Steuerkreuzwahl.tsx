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
 * Seit 28.12.2026 zwei Handybilder je Lage statt vier Optionszeilen; den vollen Satz („Joystick rechts,
 * Aktionsknopf links“) hören Vorleseprogramme.
 * Abhängigkeiten: app/einstellungen.ts, i18n, ui/Symbol.tsx.
 */
import {
  aendereEinstellungen,
  useEinstellungen,
  type Steuerkreuzseite,
} from "../../app/einstellungen";
import { t } from "../../i18n/sprache";
import { Symbol } from "../ui/Symbol";

const SEITEN: readonly Steuerkreuzseite[] = ["links", "rechts"];

/** Die Einstellung je Lage des Handys und ihre Kennung in den Testnamen. */
const LAGEN = [
  { lage: "hoch", feld: "abenteuersteuerkreuz", kennung: "abenteuer-steuerkreuz" },
  { lage: "quer", feld: "abenteuersteuerkreuzquer", kennung: "abenteuer-steuerkreuz-quer" },
] as const;

/** Je Lage des Handys zwei Bilder: Joystick links oder rechts. */
export function Steuerkreuzwahl() {
  const einstellungen = useEinstellungen();
  return LAGEN.map(({ lage, feld, kennung }) => (
    <fieldset
      key={lage}
      className="abenteuer-menuezeile abenteuer-joystickwahl"
      data-testid={`${kennung}wahl`}
    >
      <legend>{t(`abenteuer.steuerkreuz.titel.${lage}`)}</legend>
      <span className="abenteuer-bildpaar">
        {SEITEN.map((seite) => (
          <label key={seite} className="abenteuer-bildwahl">
            <input
              type="radio"
              name={kennung}
              value={seite}
              checked={einstellungen[feld] === seite}
              aria-label={t(`abenteuer.steuerkreuz.${seite}`)}
              data-testid={`${kennung}-${seite}`}
              onChange={() => aendereEinstellungen({ [feld]: seite })}
            />
            <Symbol name={lage === "hoch" ? `joystick${seite}` : `joystick${seite}quer`} />
          </label>
        ))}
      </span>
    </fieldset>
  ));
}
