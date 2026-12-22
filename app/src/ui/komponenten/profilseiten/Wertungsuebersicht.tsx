/**
 * Kurze Karten im Profil: „Deine Wertung“ mit den drei Kacheln und „Dein Fortschritt“ mit Stufe
 * und Erfahrungspunkten.
 *
 * Rolle im Gesamtbild: Umbau des Profils (22.12.2026): das, was die meisten sehen wollen, ohne
 * Tipp. Eine Kachel öffnet die Seite „Wertung“ mit dieser Zeitklasse; Verlauf, Phasen, Ausschnitt,
 * Zurücksetzen und „Deine Spielstärke“ stehen dort, Ringe und Kapitel unter „Dein Weg durchs Buch“.
 * Abhängigkeiten: wertung/Wertungsbausteine.tsx, wertungskacheln.ts, Erfahrung.tsx, kennungen.ts,
 * Navigation, Speicher, i18n.
 */
import { useNavigation } from "../../../app/navigationsKontext";
import { t } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import "../../stil/profilseiten.css";
import { Titelsymbol } from "../bausteine/Titelsymbol";
import { Erfahrung } from "../fortschritt/Erfahrung";
import { useWertungsmassstab } from "../fortschritt/wertungsmassstab";
import { Wertungseinladung, Wertungskachelreihe, Wertungskopf } from "../wertung/Wertungsbausteine";
import { wertungskacheln } from "../wertung/wertungskacheln";
import { profilansicht } from "./kennungen";

/** Die Kacheln mit Weg zur Seite; ohne gewertete Partie die Einladung zur ersten. */
export function Wertungsuebersicht() {
  const { navigiere } = useNavigation();
  const punkte = useSpeicher((z) => z.daten.spiel.wertung);
  const [massstab] = useWertungsmassstab();
  if (punkte.length === 0) return <Wertungseinladung />;
  return (
    <section
      className="karte wertung"
      data-testid="wertung-uebersicht"
      data-tour="profil-wertung-kurz"
    >
      <Wertungskopf massstab={massstab} />
      <Wertungskachelreihe
        kacheln={wertungskacheln(punkte)}
        massstab={massstab}
        gewaehlt={null}
        beiWahl={(tempo) => navigiere(profilansicht("profil-wertung", tempo))}
      />
    </section>
  );
}

/** Stufe, Erfahrungspunkte und Balken; die Einzelheiten stehen unter „Dein Weg durchs Buch“. */
export function Stufenuebersicht() {
  return (
    <section className="karte" data-testid="profil-stufe" data-tour="profil-stufe">
      <h2 className="karte-titel">
        <Titelsymbol art="fortschritt" />
        {t("fortschritt.titel")}
      </h2>
      <Erfahrung />
    </section>
  );
}
