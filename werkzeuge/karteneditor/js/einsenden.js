/*
 * Karteneditor – „An den Chat schicken“: die Änderungen direkt an das Dashboard statt
 * Herunterladen und Hochladen nach editor/rueck/ (Wunsch des Autors, 20.12.2026).
 *
 * Warum: Im Dashboard (schach-von-grund-auf.com/admin/karten/, hinter Cloudflare Access) läuft der
 * Editor auf derselben Seite wie die Schnittstelle /api/admin/editor (app/worker/editor.ts). Die
 * Einsendung landet dort mit Stand „neu“; ein Chat holt sie ab (pipeline/abenteuer/editorabholen.py),
 * schickt sie durch den Rücklauf und legt den Bericht dazu. Inhalt: dieselbe Änderungsdatei wie
 * beim Herunterladen (export.js, KE.aenderungen) und eine Notiz für den Chat.
 * Sonderfall: Offline (file://) gibt es keinen Server; der Knopf bleibt dann verborgen, und der
 * Download bleibt der Weg. Die Änderungen bleiben nach dem Schicken im Browser (Verwerfen wie bisher).
 */
"use strict";

(function (KE) {
  /** Pfad der Schnittstelle (Worker, nur mit Access-Anmeldung). */
  KE.EINSENDEN_PFAD = "/api/admin/editor";

  /** Läuft der Editor im Dashboard (über http(s) unter /admin/karten/)? */
  KE.imDashboard = function (ort = window.location) {
    return /^https?:$/.test(ort.protocol) && ort.pathname.startsWith("/admin/karten/");
  };

  /** Schickt die Änderungen mit einer Notiz; Ausgabe: true, wenn der Worker sie angenommen hat. */
  KE.anDenChat = async function () {
    const aenderungen = KE.aenderungen();
    const leer = !aenderungen.szenen.length && !aenderungen.uebergaenge && !aenderungen.katalog;
    if (leer && !aenderungen.pins?.length) {
      KE.status("Noch keine Änderungen zum Schicken.");
      return false;
    }
    const notiz = window.prompt("Notiz für den Chat (optional):", "");
    if (notiz === null) return false;
    KE.status("Schicke die Änderungen …");
    try {
      const antwort = await fetch(KE.EINSENDEN_PFAD, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notiz, aenderungen }),
      });
      if (!antwort.ok) throw new Error(`Status ${antwort.status}`);
      const { id } = await antwort.json();
      KE.pinsGesendet?.(); // Pins sind jetzt beim Chat (pins.js)
      KE.status(
        `Einsendung ${id} mit ${aenderungen.szenen.length} Karte(n) ist beim Chat. ` +
          "Den Stand siehst du im Dashboard unter „Karten“.",
      );
      return true;
    } catch (fehler) {
      console.warn("Einsenden gescheitert", fehler);
      KE.status(`Schicken gescheitert (${fehler.message}). Zur Not: Änderungen herunterladen.`);
      return false;
    }
  };
})(window.KE);
