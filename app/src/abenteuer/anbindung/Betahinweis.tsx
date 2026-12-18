/**
 * Beta-Hinweis und „Problem melden“ im Schach-Abenteuer (Wunsch des Autors, 18.12.2026, B26).
 *
 * Warum: Das Spiel ist eine frühe Beta. Beim ersten Start jeder Version (also nach jedem Update
 * einmal) sagt ein Fenster das und führt mit einem Knopf direkt zur Meldung. Dazu steht im
 * Hauptmenü und im Spielmenü „Problem melden“: ein Fenster mit dem Meldeformular der App
 * (ui/komponenten/einstellungen/Meldeformular.tsx), in dem man einträgt und abschickt, ohne das
 * Spiel zu verlassen.
 * Gemerkt wird die zuletzt bestätigte Version im Gerätespeicher (app/merker.ts, „svga.betahinweis“),
 * nicht im Spielstand: Der Hinweis gilt dem Gerät, nicht dem Helden.
 * Automatische Tests (navigator.webdriver) sehen das Fenster nicht, damit die vielen Durchläufe,
 * die beim Start durchklicken, nicht hängen; ihr eigener Test schaltet es mit TESTSCHALTER ein.
 * Abhängigkeiten: betahinweisregel.ts (wann fällig), app/merker.ts, app/version.ts, app/blattstapel.ts,
 * Meldeformular.tsx, i18n.
 */
import { useState } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { schreibeMerker } from "../../app/merker";
import { APP_VERSION } from "../../app/version";
import { t } from "../../i18n/sprache";
import { Meldeformular } from "../../ui/komponenten/einstellungen/Meldeformular";
import { betahinweisFaellig, MERKER_BETAHINWEIS } from "./betahinweisregel";

/**
 * Das Fenster „Frühe Beta“. Eingaben: bereit (erst nach dem Startbild), wie es zur Meldung führt.
 * Sonderfall: Einmal bestätigt (Verstanden oder Problem melden), erscheint es erst in der nächsten
 * Version wieder, auch nicht nach Neuladen.
 */
export function Betahinweis({
  bereit,
  beiMelden,
}: {
  readonly bereit: boolean;
  readonly beiMelden: () => void;
}) {
  const [offen, setzeOffen] = useState(betahinweisFaellig);
  const schliesse = () => {
    schreibeMerker(MERKER_BETAHINWEIS, APP_VERSION);
    setzeOffen(false);
  };
  useZurueckSchliesst(offen && bereit, schliesse);
  if (!offen || !bereit) return null;
  return (
    <section
      className="abenteuer-menue"
      role="dialog"
      aria-labelledby="abenteuer-beta-titel"
      data-testid="abenteuer-betahinweis"
    >
      <h2 id="abenteuer-beta-titel">{t("abenteuer.beta.titel")}</h2>
      <p>{t("abenteuer.beta.text")}</p>
      <button
        type="button"
        className="knopf-zweit"
        data-testid="abenteuer-beta-melden"
        onClick={() => {
          schliesse();
          beiMelden();
        }}
      >
        {t("abenteuer.beta.melden")}
      </button>
      <button
        type="button"
        className="knopf-haupt"
        data-testid="abenteuer-beta-verstanden"
        onClick={schliesse}
      >
        {t("abenteuer.beta.verstanden")}
      </button>
    </section>
  );
}

/** Das Fenster „Problem melden“ mit dem Meldeformular der App. */
export function Meldefenster({ beiSchliessen }: { readonly beiSchliessen: () => void }) {
  useZurueckSchliesst(true, beiSchliessen);
  return (
    <section
      className="abenteuer-menue"
      role="dialog"
      aria-label={t("abenteuer.beta.melden")}
      data-testid="abenteuer-meldefenster"
    >
      <h2>{t("abenteuer.beta.melden")}</h2>
      <Meldeformular angaben={`Chessfare ${APP_VERSION}`} beiSchliessen={beiSchliessen} />
    </section>
  );
}
