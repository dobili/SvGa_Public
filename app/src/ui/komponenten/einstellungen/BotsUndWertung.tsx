/**
 * Seite „Bots und Wertung“: das Maia-Zusatzpaket und der Maßstab der eigenen Wertung.
 *
 * Rolle im Gesamtbild: Bis 0.3.31 hatten die Bots einen eigenen Reiter und der Maßstab stand im
 * Reiter „Anzeige“. Seit dem Entwurf K2 (Wahl des Autors, 31.10.2026) stehen beide auf einer Seite
 * hinter der Zeile „Bots und Wertung“ (einstellungsseiten.ts), wie im Entwurf zusammengefasst.
 * Darunter seit 0.3 der Schalter „Zeitklasse nach genutzter Zeit“ (Wunsch des Autors, 8.12.2026,
 * spiel/genutztezeit.ts): an (Vorgabe) wertet eine Partie in der Klasse, die die genutzte
 * Bedenkzeit zeigt, aus nur nach der eingestellten Uhr. Gespeichert in den Spielvorlieben.
 * Abhängigkeiten: MaiaWahl, fortschritt/Massstabwahl, fortschritt/wertungsmassstab, speicher,
 * Einstellungszeile, i18n.
 */
import { Timer } from "lucide-react";
import { t } from "../../../i18n/sprache";
import { mitVorlieben } from "../../../speicher/partien";
import { aendere, useSpeicher } from "../../../speicher/speicher";
import { Massstabwahl } from "../fortschritt/Massstabwahl";
import { useWertungsmassstab } from "../fortschritt/wertungsmassstab";
import { Einstellungszeile, Schalter } from "./Einstellungszeile";
import { MaiaWahl } from "./MaiaWahl";

/**
 * Schalter „Zeitklasse nach genutzter Zeit“: an, solange `zeitklasseNachUhr` nicht gesetzt ist.
 * Beispiel: aus → eine Klassisch-Partie in 3 Minuten zählt trotzdem für Klassisch.
 */
function GenutzteZeitZeile() {
  const nachUhr = useSpeicher((z) => z.daten.spiel.vorlieben.zeitklasseNachUhr === true);
  const name = t("wertung.genutzteZeit.name");
  const schalte = (an: boolean) =>
    void aendere((d) => ({
      ...d,
      spiel: mitVorlieben(d.spiel, { ...d.spiel.vorlieben, zeitklasseNachUhr: !an }),
    }));
  return (
    <Einstellungszeile
      symbol={Timer}
      name={name}
      erklaerung={t("wertung.genutzteZeit.erklaerung")}
      rechts={<Schalter name={name} an={!nachUhr} beiWechsel={schalte} />}
    />
  );
}

/** Maia laden, schalten, löschen; darunter der Maßstab der Wertung (Profil neu, 31.10.2026). */
export function BotsUndWertung() {
  const [massstab, setzeMassstab] = useWertungsmassstab();
  return (
    <>
      <section className="karte">
        <MaiaWahl />
      </section>
      <section className="karte">
        <h2 className="einstellung-name">{t("wertung.massstab.name")}</h2>
        <Massstabwahl massstab={massstab} beiWahl={setzeMassstab} />
        <p className="hinweis">{t("profil.wertung.massstabHinweis")}</p>
      </section>
      <section className="karte">
        <GenutzteZeitZeile />
      </section>
    </>
  );
}
