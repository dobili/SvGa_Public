/**
 * Bereich „Profil“ (intern „ich“) als Übersicht: Name und Porträt des Lesers (ProfilKarte.tsx),
 * „Einstellungen“ und „App weitergeben“, die Wertung je Zeitklasse, Stufe und Erfahrung, darunter
 * Zeilen zu den Unterseiten (Erfolge, Rekorde und Rückblicke, Weg durchs Buch, Aussehen, Bot-Album,
 * Partien).
 *
 * Rolle im Gesamtbild: Wunsch des Autors (25.10.2026): Die Leiste zeigt ein Profil statt des
 * Zahnrads; wer auf „Spielen“ tippt, will spielen und keine alten Partien sehen, deshalb gehören
 * die gespielten Partien hierher. Umbau am 22.12.2026 (App-Prüfung, vom Autor freigegeben): Mit
 * allen Karten untereinander war die Seite über acht Bildschirme lang; die Karten stehen seitdem
 * vollständig auf Unterseiten (profilseiten/profilseiten.tsx).
 * Abhängigkeiten: Navigation, ProfilKarte, Wertungsuebersicht, Profilzeilen, i18n.
 */
import { useNavigation } from "../../app/navigationsKontext";
import { t } from "../../i18n/sprache";
import { TourKnopf } from "../../tour/TourKnopf";
import { Knopfsymbol } from "../komponenten/bausteine/Knopfsymbol";
import { Profilzeilen } from "../komponenten/profilseiten/Profilzeilen";
import {
  Stufenuebersicht,
  Wertungsuebersicht,
} from "../komponenten/profilseiten/Wertungsuebersicht";
import { AppWeitergebenKnopf } from "../komponenten/teilen/AppWeitergeben";
import { ProfilKarte } from "../profil/ProfilKarte";

/** Die Profilseite. */
export function Ich() {
  const { navigiere } = useNavigation();
  return (
    <div className="bildschirm">
      <header className="seitenkopf">
        <h1>{t("profil.titel")}</h1>
        <TourKnopf />
      </header>
      {/* Seit 0.2.140 ganz oben: Name und Porträt des Lesers (Wunsch des Autors). */}
      <ProfilKarte />
      <div className="profil-knoepfe">
        <button
          type="button"
          className="knopf-zweit profil-einstellungen"
          data-tour="profil-einstellungen"
          onClick={() => navigiere({ bildschirm: "einstellungen" })}
        >
          <Knopfsymbol art="einstellungen" />
          {t("ich.titel")}
        </button>
        {/* Wunsch des Autors (8.11.2026): die App per Klick an Freunde weitergeben. */}
        <AppWeitergebenKnopf klasse="profil-weitergeben" />
      </div>
      <Wertungsuebersicht />
      <Stufenuebersicht />
      <Profilzeilen />
    </div>
  );
}
