/**
 * Service Worker: lädt alle Dateien für die Offline-Nutzung und liefert sie offline aus.
 *
 * Rolle im Gesamtbild: Nach dem ersten Aufruf braucht die App kein Netz mehr (Konzept 11).
 * vite-plugin-pwa trägt beim Build die Liste aller Dateien ein (self.__WB_MANIFEST).
 * Zusätzlich beantwortet er die Frage der Installationsseite, wie viele Dateien schon da sind
 * („Für die Offline-Nutzung vorbereitet: 63 %“), und aktiviert eine neue Version erst, wenn der
 * Leser auf „Jetzt aktualisieren“ tippt (Konzept 11.3).
 * Seit V4 (Nutzungsprüfung 25.10.2026) lädt er nur den Kern vorab; die Dateien einer weiteren
 * Sprache kommen als Sprachpaket erst auf Wahl des Lesers (sw/sprachpakete.ts).
 * Die Variantenengine (engine-varianten/) hält er beim ersten Abruf vor (sw/variantenengine.ts),
 * ebenso die gezeichneten Extrabilder (extras/bilder/, sw/extrabilder.ts).
 * Bei einem Update holt er beim Installieren die geänderten Dateien der Pakete nach, die schon auf
 * dem Gerät lagen (Sprachpakete samt Abenteuer-Code und ffish, Variantenengine; Prüfbericht PWA,
 * 4.12.2026), damit sie nach dem Update auch ohne Netz da sind.
 * Anfragen an fremde Server (seit Funktion E, 5.12.2026: Partien von Lichess und Chess.com holen,
 * app/partienabruf.ts) beantwortet er nicht: Jeder Weg hier prüft die eigene Herkunft, deshalb
 * gehen sie direkt ins Netz und landen in keinem Zwischenspeicher.
 * Abhängigkeiten: Workbox (precaching, routing), sw/dateiliste.ts, sw/sprachpakete.ts,
 * sw/variantenengine.ts, sw/extrabilder.ts.
 */
/// <reference lib="webworker" />
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  getCacheKeyForURL,
  precacheAndRoute,
} from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { cacheNames } from "workbox-core";
import { teileDateiliste } from "./sw/dateiliste";
import { richteExtrabilderEin } from "./sw/extrabilder";
import { richteSprachpaketeEin } from "./sw/sprachpakete";
import { richteVariantenengineEin } from "./sw/variantenengine";

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: (string | { url: string; revision: string | null })[];
};

/** Der Kern wird vorab geladen; die Pakete weiterer Sprachen erst auf Wahl (V4). */
const { kern: DATEILISTE, pakete: SPRACHPAKETE } = teileDateiliste(self.__WB_MANIFEST);

precacheAndRoute(DATEILISTE);
richteSprachpaketeEin(SPRACHPAKETE);
richteVariantenengineEin();
richteExtrabilderEin();
cleanupOutdatedCaches();
// Jede Adresse unter /app/ liefert die App aus (sie hat keine Unterseiten, Konzept 6.6). Die
// statischen Seiten (/, /installieren/, /impressum/, /datenschutz/) beantwortet die Vorab-Liste
// selbst, auch offline (Entscheidung 15.10.2026).
registerRoute(
  new NavigationRoute(createHandlerBoundToURL("app/index.html"), { allowlist: [/^\/app(\/|$)/] }),
);

/**
 * Beim Aktivieren auch Seiten übernehmen, die noch kein Service Worker steuert (allererster
 * Besuch). Warum (Befund 23.12.2026): Ging der Leser danach ohne Neuladen offline, scheiterte jeder
 * noch nicht geladene Bildschirm („Hier ist etwas schiefgegangen“), obwohl alles auf dem Gerät lag.
 */
self.addEventListener("activate", (ereignis) => ereignis.waitUntil(self.clients.claim()));

/** Zählt, wie viele Dateien des Kerns schon im Speicher liegen (ohne Sprachpakete, V4). */
async function offlineStand(): Promise<{ gesamt: number; vorhanden: number }> {
  const speicher = await caches.open(cacheNames.precache);
  let vorhanden = 0;
  for (const eintrag of DATEILISTE) {
    const adresse = typeof eintrag === "string" ? eintrag : eintrag.url;
    const schluessel = getCacheKeyForURL(adresse);
    if (schluessel && (await speicher.match(schluessel))) {
      vorhanden += 1;
    }
  }
  return { gesamt: DATEILISTE.length, vorhanden };
}

self.addEventListener("message", (ereignis: ExtendableMessageEvent) => {
  const nachricht: unknown = ereignis.data;
  if (typeof nachricht !== "object" || nachricht === null || !("type" in nachricht)) {
    return;
  }
  // „SKIP_WAITING“ schickt registerSW aus vite-plugin-pwa, wenn der Leser aktualisiert.
  if (nachricht.type === "SKIP_WAITING") {
    void self.skipWaiting();
  }
  const antwortweg = ereignis.ports[0];
  if (nachricht.type === "OFFLINE_STAND" && antwortweg) {
    ereignis.waitUntil(offlineStand().then((stand) => antwortweg.postMessage(stand)));
  }
});
