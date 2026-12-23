/**
 * Karte „Schach-Abenteuer“ auf der Aufgabenseite des Autors (Adminmenü: drei Sekunden auf
 * „Profil“): öffnet das Spiel, beim ersten Mal mit „Spiel herunterladen“.
 *
 * Warum (Wunsch des Autors, 18.11.2026): Auf der veröffentlichten Testfassung soll das Spiel
 * optional über das Adminmenü zu laden und von dort zu starten sein, ohne dass Leser darauf stoßen.
 * Nach dem Laden erscheint zusätzlich die Karte auf „Spielen“ (Abenteuerkarte.tsx); die
 * Leserfassung zeigt die Aufgabenseite gar nicht (__VEROEFFENTLICHUNG__ in app/App.tsx).
 * Dazu der Schalter „Testknöpfe im Spiel“ (Befund B1 des Autors, 18.12.2026): Gewinnen, Remis,
 * Verlieren und Bestehen, Verfehlen erscheinen im Spiel erst, wenn er hier eingeschaltet ist.
 * Darunter das Tonprotokoll für die Fehlersuche am iPhone (Tonprotokoll.tsx, 23.12.2026).
 * Rolle im Gesamtbild: Gehört zum Kern der App (klein), nutzt nur die Adresse der Zusatzansicht.
 * Abhängigkeiten: app/navigationsKontext.ts, schnittstelle/modul.ts, autor/autorgeraet.ts, i18n.
 */
import { useState } from "react";
import { setzeTestknoepfe, testknoepfeGewuenscht } from "../../autor/autorgeraet";
import { t } from "../../i18n/sprache";
import { useNavigation } from "../../app/navigationsKontext";
import { ANSICHT_ABENTEUER } from "../schnittstelle/modul";
import { Tonprotokoll } from "./Tonprotokoll";

/** Die Karte; „Spiel öffnen“ führt in die Ansicht des Spiels (Startkarte mit Laden und Spielen). */
export function AbenteuerAdmin() {
  const { navigiere } = useNavigation();
  return (
    <section className="karte" data-testid="abenteuer-admin">
      <h2 className="karte-titel">{t("abenteuer.admin.titel")}</h2>
      <p className="hinweis">{t("abenteuer.admin.erklaerung")}</p>
      <button
        type="button"
        className="knopf-haupt"
        data-testid="abenteuer-admin-knopf"
        onClick={() => navigiere({ bildschirm: "zusatz", kennung: ANSICHT_ABENTEUER })}
      >
        {t("abenteuer.admin.knopf")}
      </button>
      <TestknoepfeSchalter />
      <Tonprotokoll />
    </section>
  );
}

/** Schalter „Testknöpfe im Spiel“; merkt sich die Wahl im Gerätespeicher (Vorgabe aus). */
function TestknoepfeSchalter() {
  const [an, setzeAn] = useState(testknoepfeGewuenscht);
  return (
    <label className="schalterzeile">
      <input
        type="checkbox"
        data-testid="abenteuer-admin-testknoepfe"
        checked={an}
        onChange={(e) => {
          setzeTestknoepfe(e.target.checked);
          setzeAn(e.target.checked);
        }}
      />
      <span>{t("abenteuer.admin.testknoepfe")}</span>
    </label>
  );
}
