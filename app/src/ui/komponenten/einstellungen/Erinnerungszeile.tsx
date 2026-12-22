/**
 * Einstellung „Erinnerung“: Uhrzeit und Tage wählen, dann in den eigenen Kalender übernehmen.
 *
 * Rolle im Gesamtbild: Reiter „Bedienung“ der Einstellungen. Die App schickt selbst keine
 * Benachrichtigungen (kein Server, kein Konto, app/kalendererinnerung.ts); der Termin gehört dem
 * Leser und lässt sich im Kalender ändern oder löschen.
 * Abhängigkeiten: app/kalendererinnerung.ts, bausteine/dateiAnbieten.ts, i18n.
 */
import { BellRing } from "lucide-react";
import { useId, useState } from "react";
import {
  ERINNERUNGSTAGE,
  erinnerungsdatei,
  type Erinnerungstage,
} from "../../../app/kalendererinnerung";
import { t } from "../../../i18n/sprache";
import { bieteDateiAn } from "../bausteine/dateiAnbieten";
import { Segmentwahl } from "../bausteine/Segmentwahl";
import { APP_ADRESSE } from "../teilen/teilbild";
import { Einstellungszeile } from "./Einstellungszeile";

const VORGABE_UHRZEIT = "18:00";
const DATEINAME = "schach-erinnerung.ics";
const KALENDERTYP = "text/calendar";

/** Die Zeile mit Uhrzeit, Tagen und Knopf „In den Kalender“. */
export function Erinnerungszeile() {
  const [uhrzeit, setzeUhrzeit] = useState(VORGABE_UHRZEIT);
  const [tage, setzeTage] = useState<Erinnerungstage>("taeglich");
  const [angelegt, setzeAngelegt] = useState(false);
  const feld = useId();
  const uebernimm = () => {
    const angabe = {
      uhrzeit,
      tage,
      titel: t("erinnerung.titel"),
      text: t("erinnerung.text"),
      adresse: `${APP_ADRESSE}#tagesaufgabe`,
    };
    const datei = erinnerungsdatei(angabe, new Date());
    if (datei === null) return;
    bieteDateiAn(datei, DATEINAME, KALENDERTYP);
    setzeAngelegt(true);
  };
  return (
    <Einstellungszeile
      symbol={BellRing}
      name={t("erinnerung.name")}
      erklaerung={t("erinnerung.hinweis")}
      unten={
        <div className="erinnerung" data-testid="erinnerung">
          <Segmentwahl
            name={t("erinnerung.tage")}
            werte={ERINNERUNGSTAGE}
            gewaehlt={tage}
            text={(wert) => t(`erinnerung.tage.${wert}`)}
            beiWahl={setzeTage}
          />
          <div className="erinnerung-zeile">
            <label htmlFor={feld}>{t("erinnerung.uhrzeit")}</label>
            <input
              id={feld}
              type="time"
              required
              value={uhrzeit}
              onChange={(e) => setzeUhrzeit(e.target.value)}
            />
            <button
              type="button"
              className="knopf-zweit einstellungszeile-knopf"
              disabled={uhrzeit === ""}
              onClick={uebernimm}
            >
              {t("erinnerung.knopf")}
            </button>
          </div>
          {angelegt && (
            <p className="hinweis" role="status">
              {t("erinnerung.angelegt")}
            </p>
          )}
        </div>
      }
    />
  );
}
