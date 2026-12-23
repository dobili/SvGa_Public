/**
 * „Erste Schritte“: der kurze Kurs am Brett für alle, die Schach gerade erst lernen.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (22.12.2026): Einstieg für Menschen ohne Buch. Ohne Wert
 * zeigt der Bildschirm alle Lektionen mit Häkchen, mit einer Kennung („turm“) die Lektion. Man
 * erreicht ihn über die Startwahl, die Karte „Heute“ und den Bereich Training. Keine Lektion ist
 * gesperrt: Wer die Gangarten kennt, springt gleich zu Schach und Matt.
 * Abhängigkeiten: training/ersteschritte, komponenten/ersteschritte, Navigation, i18n.
 */
import { Check, ChevronRight } from "lucide-react";
import { useNavigation } from "../../app/navigationsKontext";
import { t } from "../../i18n/sprache";
import { geschaffteLektionen, naechsteLektion } from "../../training/ersteschritte/kursstand";
import { LEKTIONEN, type Lektionskennung } from "../../training/ersteschritte/lektionen";
import { ERSTESCHRITTE } from "../../training/ersteschritte/kursvorschlag";
import { Fortschrittsbalken } from "../komponenten/bausteine/Fortschrittsbalken";
import { ErstePartieKnopf, Lektion } from "../komponenten/ersteschritte/Lektion";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import "../stil/ersteschritte.css";

const SYMBOLGROESSE = 20;

/** Eine Zeile der Übersicht: Nummer oder Häkchen, Name, was man lernt. */
function Lektionszeile({
  kennung,
  nummer,
  geschafft,
  naechste,
}: {
  kennung: Lektionskennung;
  nummer: number;
  geschafft: boolean;
  naechste: boolean;
}) {
  const { navigiere } = useNavigation();
  return (
    <li>
      <button
        type="button"
        className={`lektionszeile${geschafft ? " geschafft" : ""}${naechste ? " naechste" : ""}`}
        data-testid={`lektion-${kennung}`}
        onClick={() => navigiere({ bildschirm: "zusatz", kennung: ERSTESCHRITTE, wert: kennung })}
      >
        <span className="lektionszeile-nummer" aria-hidden="true">
          {geschafft ? <Check size={SYMBOLGROESSE} /> : nummer}
        </span>
        <span className="lektionszeile-name">{t(`ersteschritte.${kennung}`)}</span>
        {geschafft && <span className="nur-vorlesen">{t("ersteschritte.erledigt")}</span>}
        <ChevronRight size={SYMBOLGROESSE} aria-hidden="true" />
      </button>
    </li>
  );
}

/** Die Übersicht mit Fortschritt und Hauptknopf. */
function Uebersicht() {
  const { navigiere } = useNavigation();
  const geschafft = geschaffteLektionen();
  const naechste = naechsteLektion(geschafft);
  const anteil = { erreicht: geschafft.length, gesamt: LEKTIONEN.length };
  const stand = t("ersteschritte.fortschritt", {
    anzahl: anteil.erreicht,
    gesamt: anteil.gesamt,
  });
  return (
    <div className="bildschirm erstschritt" data-testid="ersteschritte">
      <Kopfzeile titel={t("ersteschritte.titel")} zurueckText={t("ersteschritte.zurueckHeute")} />
      <p>{t("ersteschritte.einleitung")}</p>
      <div className="erstschritt-stand">
        <Fortschrittsbalken anteil={anteil} beschriftung={stand} />
        <span className="hinweis">{stand}</span>
      </div>
      {naechste ? (
        <button
          type="button"
          className="knopf-haupt"
          onClick={() =>
            navigiere({ bildschirm: "zusatz", kennung: ERSTESCHRITTE, wert: naechste })
          }
        >
          {t(anteil.erreicht === 0 ? "ersteschritte.los" : "ersteschritte.naechste", {
            name: t(`ersteschritte.${naechste}`),
          })}
        </button>
      ) : (
        <ErstePartieKnopf />
      )}
      <ol className="lektionsliste">
        {LEKTIONEN.map(({ kennung }, i) => (
          <Lektionszeile
            key={kennung}
            kennung={kennung}
            nummer={i + 1}
            geschafft={geschafft.includes(kennung)}
            naechste={kennung === naechste}
          />
        ))}
      </ol>
    </div>
  );
}

/** Der Bildschirm; ein unbekannter Wert zeigt die Übersicht. */
export function ErsteSchritte({ wert }: { readonly wert: string | null }) {
  const lektion = LEKTIONEN.find((l) => l.kennung === wert);
  return lektion ? <Lektion key={lektion.kennung} lektion={lektion} /> : <Uebersicht />;
}
