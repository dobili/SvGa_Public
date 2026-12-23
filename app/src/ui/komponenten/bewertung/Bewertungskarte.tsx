/**
 * Startkarte „Gefällt dir die App?“ mit Link in den Play Store, nur in der App aus dem Store.
 *
 * Rolle im Gesamtbild: Ein Eintrag in STARTKARTEN; wann sie kommt, rechnet app/bewertungsbitte.ts
 * (einmal, nach fünf Lerntagen, an einem Tag mit Erfolg). Beide Knöpfe beenden die Bitte für immer.
 * Abhängigkeiten: app/bewertungsbitte.ts, i18n.
 */
import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { erledigeBewertung, merkeBewertungGezeigt, STORESEITE } from "../../../app/bewertungsbitte";
import { t } from "../../../i18n/sprache";

const SYMBOLGROESSE = 20;

/** Die Karte; nach einer Antwort nichts mehr. */
export function Bewertungskarte() {
  const [beantwortet, setzeBeantwortet] = useState(false);
  useEffect(() => {
    merkeBewertungGezeigt(new Date());
  }, []);
  if (beantwortet) return null;
  const antworte = () => {
    erledigeBewertung();
    setzeBeantwortet(true);
  };
  return (
    <article className="karte" data-testid="bewertungskarte">
      <h2>{t("bewertung.titel")}</h2>
      <p>{t("bewertung.text")}</p>
      <div className="knopfzeile">
        <a
          className="knopf-zweit"
          href={STORESEITE}
          target="_blank"
          rel="noopener noreferrer"
          onClick={antworte}
        >
          <Star size={SYMBOLGROESSE} aria-hidden="true" />
          {t("bewertung.knopf")}
        </a>
        <button type="button" className="knopf-link" onClick={antworte}>
          {t("bewertung.nein")}
        </button>
      </div>
    </article>
  );
}
