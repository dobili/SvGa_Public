/**
 * Startpunkt der App: Schriften und Stil laden, Service Worker anmelden, Speicher laden, React
 * starten.
 *
 * Rolle im Gesamtbild: Wird von index.html geladen. Alles Weitere beginnt in app/App.tsx.
 * Abhängigkeiten: React, app/.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { wendeSchriftgroesseAn } from "./app/schriftgroesse";
import { markiereFassung } from "./pwa/fassung";
import "@fontsource/source-sans-3/latin-400.css";
import "@fontsource/source-sans-3/latin-400-italic.css";
import "@fontsource/source-sans-3/latin-600.css";
import "@fontsource/source-sans-3/latin-700.css";
import "@fontsource/source-serif-4/latin-600.css";
import "./ui/stil/basis.css";
import "./ui/stil/ergaenzungen.css";
import "./ui/stil/zugleiste.css";
import "./ui/stil/kapitel.css";
import "./ui/stil/nachschlagen.css";
import "./ui/stil/nachschlagebilder.css";
import "./ui/stil/nachschlagenneu.css";
import "./ui/stil/speicher.css";
import "./ui/stil/vorbereitet.css";
import "./ui/stil/spiel.css";
import "./ui/stil/uebung.css";
import "./ui/stil/kapiteltest.css";
import "./ui/stil/bausteine.css";
import "./ui/stil/gegnerbild.css";
import "./ui/stil/feuerwerk.css";
import "./ui/stil/kombo.css";
import "./ui/stil/fundstuecke.css";
import "./ui/stil/symbole.css";
import "./ui/stil/abstimmung.css";
import "./ui/stil/fehlerprofil.css";
import "./ui/stil/profilnetz.css";
import "./ui/stil/profil.css";
import "./ui/stil/klappkarte.css";
import "./ui/stil/partienliste.css";
import "./ui/stil/spielwahl.css";
import "./ui/stil/breit.css";
import "./ui/stil/brett.css";
import "./ui/stil/tour.css";
import "./ui/stil/auswertung.css";
import "./ui/stil/zugmarken.css";
import "./ui/stil/symbolringe.css";
import "./ui/stil/abzeichen.css";
import "./ui/stil/teilen.css";
import "./ui/stil/trainerfeinschliff.css";
import "./ui/stil/ordenkunst.css";
import "./ui/stil/wochenkarte.css";
import "./ui/stil/heute.css";
import "./ui/stil/neuigkeiten.css";
import "./ui/stil/buchkopf.css";
import "./ui/stil/ziele.css";
import "./ui/stil/extras.css";
import "./ui/stil/aussehen.css";
import "./ui/stil/einstellungen.css";
import "./ui/stil/trainingslook.css";
import "./ui/stil/checkliste.css";
import "./ui/stil/auswertungneu.css";
import "./ui/stil/wenigertext-werkzeuge.css";
import "./ui/stil/wenigertext-trainer.css";
import "./ui/stil/varianten.css";
import "./ui/stil/varianten4.css";
import "./ui/stil/druck.css";
// Werte des Spiels und Spielstil der Buch-App-Bildschirme im Spiel allein (6.12.2026).
import "./abenteuer/spielwerte.css";
import "./abenteuer/spielstil-app.css";
import { App } from "./app/App";
import { schuetzeVorDoppeltipp } from "./app/doppeltipp";
import { Fehlergrenze } from "./app/Fehlergrenze";
import { starteNachsenden } from "./app/melden";
import { starteOffline } from "./app/offline";
import { starteSprache } from "./app/sprachwahl";
import { lade } from "./speicher/speicher";

starteOffline();
schuetzeVorDoppeltipp(window);
// Die Nutzerdaten laden im Hintergrund; bis dahin gilt der vorläufige Stand (speicher.ts).
void lade();
// Meldungen, die ohne Netz liegen blieben, jetzt und bei jeder neuen Verbindung senden (V9).
starteNachsenden();

/** Der Start ist gelungen: Beim nächsten Fehler darf index.html wieder einmal selbst neu laden. */
function vergissStartversuch(): void {
  try {
    sessionStorage.removeItem("svga.startversuch");
  } catch (fehler) {
    console.warn("Merker des Startversuchs nicht löschbar:", fehler);
  }
}

/** Zeichnet die App in #wurzel. */
function zeichneApp(): void {
  const wurzel = document.getElementById("wurzel");
  if (!wurzel) {
    throw new Error("Element #wurzel fehlt in index.html");
  }
  // Schriftgröße des Geräts (Merker) vor dem ersten Zeichnen, falls das Skript in index.html fehlte.
  wendeSchriftgroesseAn();
  // Fassung als Merkmal am Wurzelelement: Im Spiel allein zeigen die Stildateien alle Menüs im
  // Spielstil, auch die Absturzseite (pwa/fassung.ts, Wunsch des Autors 6.12.2026).
  markiereFassung();
  createRoot(wurzel).render(
    <StrictMode>
      <Fehlergrenze>
        <App />
      </Fehlergrenze>
    </StrictMode>,
  );
  // Die App steht: Der Hinweis für zu alte Geräte (index.html, 19.10.2026) wird nicht gebraucht.
  document.getElementById("startproblem")?.remove();
  vergissStartversuch();
}

// Zuerst die Sprache: Alle Texte und der Datenordner hängen an ihr. Eine gewählte weitere Sprache
// lädt erst ihre Sprachdatei (V4); gezeichnet wird danach, damit nichts kurz deutsch erscheint.
void starteSprache().then(zeichneApp);
