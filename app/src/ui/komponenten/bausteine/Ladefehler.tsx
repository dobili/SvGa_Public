/**
 * Ladefehler: einheitliche Meldung, wenn Buch- oder Trainerdaten nicht ankommen, mit dem nächsten
 * Schritt („Neu laden“) statt einer nackten technischen Meldung.
 *
 * Rolle im Gesamtbild: Politur 12/2026, Aufgabe „leere Zustände und Fehlermeldungen“. Vorher stand
 * an 25 Stellen „Die Buchdaten konnten nicht geladen werden: TypeError: Failed to fetch“. Der
 * häufigste Grund ist der erste Start ohne Netz (die Daten liegen erst nach dem ersten Laden auf
 * dem Gerät); deshalb nennt der Satz die Verbindung, und der Knopf lädt die Seite neu. Die
 * technische Angabe bleibt klein darunter, damit ein Fehlerbericht sie enthält.
 * Abhängigkeiten: i18n, Stil .fehlertext und .hinweis aus basis.css.
 */
import { t } from "../../../i18n/sprache";

/**
 * Die Meldung mit Knopf „Neu laden“.
 * Eingaben: `meldung`, die technische Fehlermeldung des Ladens (etwa „Failed to fetch“).
 * Beispiel: <Ladefehler meldung={kapitel.meldung} /> in Abbildung.tsx, wenn Kapitel 1 fehlt.
 * Sonderfall: leere Meldung → ohne die Zeile „Technische Angabe“.
 */
export function Ladefehler({ meldung }: { meldung: string }) {
  return (
    <div className="ladefehler" role="alert" data-testid="ladefehler">
      <p className="fehlertext">{t("buch.ladefehler")}</p>
      <button type="button" className="knopf-zweit" onClick={() => window.location.reload()}>
        {t("fehler.neuLaden")}
      </button>
      {meldung && <p className="hinweis">{t("fehler.technisch", { meldung })}</p>}
    </div>
  );
}
