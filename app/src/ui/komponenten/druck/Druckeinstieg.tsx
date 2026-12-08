/**
 * Einstiege in die Druckansicht: die Karte „Arbeitsblatt drucken“ im Kapitel und ein Link für
 * andere Stellen (Startkarte des Taktiktrainers).
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“. Die Einstiege öffnen die Zusatzansicht „druck“
 * mit passender Vorwahl (druck/druckwahl.ts); der Bildschirm selbst wird erst dann nachgeladen.
 * Abhängigkeiten: app/navigationsKontext.ts, druck/druckwahl.ts, i18n, Lucide-Symbole.
 */
import { Printer } from "lucide-react";
import { useNavigation } from "../../../app/navigationsKontext";
import { ANSICHT_DRUCK } from "../../../druck/druckwahl";
import type { Kapitel } from "../../../daten/laden";
import { t } from "../../../i18n/sprache";

/** Größe des Druckersymbols. */
const SYMBOL = 18;

/** Öffnet die Druckansicht mit einem Wert wie „abbildungen:5“. */
function useOeffneDruck(): (wert: string) => void {
  const { navigiere } = useNavigation();
  return (wert) => navigiere({ bildschirm: "zusatz", kennung: ANSICHT_DRUCK, wert });
}

/**
 * Karte am Ende eines Kapitels: Abbildungen drucken, Übungen drucken.
 *
 * Beispiel: Kapitel 5 → zwei Knöpfe; Kapitel ohne Übungen → nur „Abbildungen drucken“.
 */
export function KapitelDruck({ kapitel }: { kapitel: Kapitel }) {
  const oeffne = useOeffneDruck();
  return (
    <section className="karte kapitel-druck" data-testid="kapitel-druck" data-tour="kapitel-druck">
      <h2 className="karte-titel">
        <Printer size={SYMBOL} aria-hidden="true" />
        {t("druck.einstieg.titel")}
      </h2>
      <div className="knopfreihe">
        <button
          type="button"
          className="knopf-zweit"
          onClick={() => oeffne(`abbildungen:${kapitel.kapitel}`)}
        >
          {t("druck.einstieg.abbildungen")}
        </button>
        {kapitel.uebungen.length > 0 && (
          <button
            type="button"
            className="knopf-zweit"
            onClick={() => oeffne(`uebungen:${kapitel.kapitel}`)}
          >
            {t("druck.einstieg.uebungen")}
          </button>
        )}
      </div>
    </section>
  );
}

/**
 * Schlichter Link zur Druckansicht, etwa unter der Startkarte des Taktiktrainers.
 *
 * Eingaben: Wert der Druckansicht („taktik:spiess“), Beschriftung.
 */
export function Drucklink({ wert, text }: { wert: string; text: string }) {
  const oeffne = useOeffneDruck();
  return (
    <button
      type="button"
      className="knopf-link links drucklink"
      onClick={() => oeffne(wert)}
      data-testid="drucklink"
      data-tour="trainer-drucken"
    >
      <Printer size={SYMBOL} aria-hidden="true" />
      {text}
    </button>
  );
}
