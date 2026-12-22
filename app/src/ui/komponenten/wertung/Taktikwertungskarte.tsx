/**
 * Karte „Deine Taktikwertung“ auf der Seite Profil › Wertung und die kurze Zeile auf der Startkarte
 * des Taktiktrainers.
 *
 * Rolle im Gesamtbild: Zeigt die Zahl aus training/taktikwertung.ts mit Verlauf je Übungstag. Die
 * Kurve ist dieselbe wie bei der Wertung aus Partien (Wertungskurvenbild.tsx), aber ohne Sieg und
 * Niederlage, weil ein Punkt für einen ganzen Tag steht.
 * Abhängigkeiten: Speicher, training/taktikwertung.ts, Wertungskurvenbild.tsx, Infoblase, i18n.
 */
import { useNavigation } from "../../../app/navigationsKontext";
import { t, tZahl } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import type { Taktikwertung } from "../../../speicher/taktikwertungLesen";
import { OHNE_PHASEN, type Wertungspunkt } from "../../../spiel/wertung";
import { bisFest } from "../../../training/taktikwertung";
import { MitInfoblase } from "../bausteine/Infoblase";
import { Titelsymbol } from "../bausteine/Titelsymbol";
import { Kurve } from "../fortschritt/Wertungskurvenbild";

/** So viele Übungstage zeigt die Kurve. */
const TAGE_IN_KURVE = 30;
/** Ab so vielen Tagen lohnt sich eine Linie. */
const TAGE_FUER_KURVE = 2;

/** Ein Übungstag als neutraler Punkt der gemeinsamen Kurve. */
function alsPunkte(stand: Taktikwertung): Wertungspunkt[] {
  return stand.verlauf.slice(-TAGE_IN_KURVE).map(({ tag, zahl }) => ({
    partieId: tag,
    zeit: `${tag}T12:00:00`,
    gegner: zahl,
    ergebnis: 0.5,
    wertung: zahl,
    phasen: OHNE_PHASEN,
  }));
}

/** „vorläufig, noch 7 Aufgaben“ oder „48 gewertete Aufgaben“. */
function standtext(stand: Taktikwertung): string {
  const fehlt = bisFest(stand);
  return fehlt > 0
    ? tZahl("taktikwertung.vorlaeufig", fehlt, { anzahl: fehlt })
    : tZahl("taktikwertung.aufgaben", stand.aufgaben, { anzahl: stand.aufgaben });
}

/** Zahl, Stand, Höchstwert und Kurve. */
function Inhalt({ stand, zahl }: { stand: Taktikwertung; zahl: number }) {
  const punkte = alsPunkte(stand);
  return (
    <>
      <p className="wertungszeile">
        <strong className="taktikwertung-zahl" data-testid="taktikwertung-zahl">
          {Math.round(zahl)}
        </strong>{" "}
        <span className="hinweis">{standtext(stand)}</span>
      </p>
      {punkte.length >= TAGE_FUER_KURVE && (
        <Kurve
          punkte={punkte}
          bereich={{ art: "partien", anzahl: TAGE_IN_KURVE }}
          jetzt={new Date()}
        />
      )}
      <p className="hinweis">
        {t("taktikwertung.hoechste", { zahl: Math.round(stand.hoechste ?? zahl) })}
      </p>
    </>
  );
}

/** Die Karte. Beispiel: 1284, „48 gewertete Aufgaben“, Kurve, „Höchster Stand 1310“. */
export function Taktikwertungskarte() {
  const { navigiere } = useNavigation();
  const stand = useSpeicher((z) => z.daten.fortschritt.taktikwertung);
  return (
    <section className="karte" data-testid="taktikwertung" data-tour="profil-taktikwertung">
      <MitInfoblase
        zeile={
          <h2 className="karte-titel">
            <Titelsymbol art="training" />
            {t("taktikwertung.titel")}
          </h2>
        }
        thema={t("taktikwertung.titel")}
        erklaerung={<p>{t("taktikwertung.erklaerung")}</p>}
      />
      {stand.zahl === null ? (
        <p className="hinweis">{t("taktikwertung.leer")}</p>
      ) : (
        <Inhalt stand={stand} zahl={stand.zahl} />
      )}
      <button
        type="button"
        className="knopf-zweit"
        onClick={() => navigiere({ bildschirm: "trainer", kennung: "taktik" })}
      >
        {t("taktikwertung.zumTrainer")}
      </button>
    </section>
  );
}

/** Auf der Startkarte des Trainers: „Taktikwertung 1284 · vorläufig, noch 7 Aufgaben“. */
export function Taktikwertungszeile() {
  const stand = useSpeicher((z) => z.daten.fortschritt.taktikwertung);
  if (stand.zahl === null) return null;
  const zahl = Math.round(stand.zahl);
  return (
    <p className="hinweis" data-testid="taktikwertung-zeile">
      {`${t("taktikwertung.zeile", { zahl })} · ${standtext(stand)}`}
    </p>
  );
}
