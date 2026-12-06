/**
 * Schalter „Ambroses Stimme“ im Spielmenü: Vorlesen an oder aus (Vorgabe aus), Wahl der Stimme aus
 * der Liste des Geräts, Probe.
 *
 * Rolle im Gesamtbild: Teil von anbindung/Menueeinstellungen.tsx, unter den Tonreglern. Der Wert
 * steht in den Einstellungen der App (Feld abenteuerstimme) und geht mit der Datensicherung mit.
 * Hat das Gerät keine Stimme in der Spielsprache (oder der Browser keine Sprachausgabe), ist der
 * Schalter grau und ein Satz sagt warum, mit dem Weg auf Android. Einschalten und Probe laufen im
 * Tippen und geben dabei die Sprachausgabe frei (iOS spricht sonst nicht).
 * Abhängigkeiten: app/einstellungen.ts, i18n, ton/useVorlesen.ts, ton/stimmwahl.ts, texte/texte.ts.
 */
import { aendereEinstellungen, useEinstellungen } from "../../app/einstellungen";
import { t } from "../../i18n/sprache";
import { spielsprache } from "../texte/texte";
import { stimmenFuer, waehleStimme } from "../ton/stimmwahl";
import { derVorleser, useStimmlage } from "../ton/useVorlesen";

/** Der Satz unter dem grauen Schalter, oder null, wenn alles geht. */
function hinweis(moeglich: boolean, sucht: boolean, hatStimme: boolean): string | null {
  if (!moeglich) return t("abenteuer.stimme.keinGeraet");
  if (sucht) return t("abenteuer.stimme.sucht");
  return hatStimme ? null : t("abenteuer.stimme.keine");
}

/** Schalter, Stimmenwahl und Probe für Ambroses Stimme (Ablauf im Dateikopf). */
export function Stimmregler() {
  const { abenteuerstimme, abenteuerton } = useEinstellungen();
  const lage = useStimmlage();
  const sprache = spielsprache();
  const stimmen = stimmenFuer(lage.stimmen, sprache);
  const nutzbar = lage.moeglich && stimmen.length > 0;
  const setze = (teil: Partial<typeof abenteuerstimme>) =>
    aendereEinstellungen({ abenteuerstimme: { ...abenteuerstimme, ...teil } });
  const satz = hinweis(lage.moeglich, lage.sucht, stimmen.length > 0);
  const automatisch = waehleStimme(lage.stimmen, sprache);
  return (
    <fieldset className="abenteuer-ton" data-testid="abenteuer-stimme">
      <legend>{t("abenteuer.stimme.titel")}</legend>
      <label className="abenteuer-tonregler">
        <input
          type="checkbox"
          checked={abenteuerstimme.an && nutzbar}
          disabled={!nutzbar}
          data-testid="abenteuer-stimme-an"
          onChange={(e) => {
            if (e.target.checked) derVorleser().entsperre();
            else derVorleser().brichAb();
            setze({ an: e.target.checked });
          }}
        />
        {t("abenteuer.stimme.schalter")}
      </label>
      {satz && <p className="abenteuer-hinweistext">{satz}</p>}
      {nutzbar && abenteuerstimme.an && (
        <>
          <label className="abenteuer-tonregler">
            {t("abenteuer.stimme.wahl")}
            <select
              value={
                stimmen.some((s) => s.voiceURI === abenteuerstimme.stimme)
                  ? abenteuerstimme.stimme
                  : ""
              }
              data-testid="abenteuer-stimme-wahl"
              onChange={(e) => setze({ stimme: e.target.value })}
            >
              <option value="">
                {t("abenteuer.stimme.selbst")}
                {automatisch ? ` (${automatisch.name})` : ""}
              </option>
              {stimmen.map((s) => (
                <option key={s.voiceURI} value={s.voiceURI}>
                  {s.localService ? s.name : t("abenteuer.stimme.netz", { name: s.name })}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="knopf-zweit"
            data-testid="abenteuer-stimme-probe"
            onClick={() =>
              derVorleser().probe(t("abenteuer.stimme.probesatz"), sprache, abenteuerstimme.stimme)
            }
          >
            {t("abenteuer.stimme.probe")}
          </button>
          {abenteuerton.stumm && (
            <p className="abenteuer-hinweistext">{t("abenteuer.stimme.stumm")}</p>
          )}
        </>
      )}
    </fieldset>
  );
}
