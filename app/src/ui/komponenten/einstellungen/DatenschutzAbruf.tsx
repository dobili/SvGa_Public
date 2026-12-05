/**
 * Datenschutzabsatz zu „Von Lichess oder Chess.com holen“ auf der Seite „Deine Daten“ der
 * Einstellungen (Bedingung des Autors bei der Freigabe von Funktion E, 5.12.2026).
 *
 * Rolle im Gesamtbild: Die App schickt sonst nichts an fremde Server; das Holen eigener Partien
 * (app/partienabruf.ts) ist die einzige Ausnahme. Hier steht sachlich, was wohin geht, was die
 * Plattformen dabei sehen und wo ihre Datenschutzbestimmungen stehen. Derselbe Absatz steht auf
 * der Datenschutzseite der Website (datenschutz/index.html, Abschnitt „partien-holen“).
 * Abhängigkeiten: i18n.
 */
import { t } from "../../../i18n/sprache";

/** Die Datenschutzerklärungen der beiden Plattformen. */
const DATENSCHUTZ_LICHESS = "https://lichess.org/privacy";
const DATENSCHUTZ_CHESSCOM = "https://www.chess.com/legal/privacy";

/** Überschrift, Absatz und die beiden Links; Links öffnen in einem neuen Tab ohne Herkunft. */
export function DatenschutzAbruf() {
  return (
    <div className="datenschutz-abruf" data-testid="datenschutz-abruf">
      <h3 className="einstellung-name">{t("daten.abruf.titel")}</h3>
      <p className="hinweis">{t("daten.abruf.text")}</p>
      <p className="rechtliche-links">
        <a href={DATENSCHUTZ_LICHESS} target="_blank" rel="noopener noreferrer">
          {t("daten.abruf.lichess")}
        </a>
        <a href={DATENSCHUTZ_CHESSCOM} target="_blank" rel="noopener noreferrer">
          {t("daten.abruf.chesscom")}
        </a>
      </p>
    </div>
  );
}
