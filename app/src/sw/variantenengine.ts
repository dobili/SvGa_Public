/**
 * Die Variantenengine im Service Worker: Fairy-Stockfish einkernig (engine-varianten/) und die
 * Regeln der Märchenfiguren (ffish) offline vorhalten (Auftrag des Hauptchats, 26.11.2026).
 *
 * Rolle im Gesamtbild: Die Engine gehört nicht zur Installation (vite.config.ts, globIgnores
 * „engine-varianten/**“), sondern zum Zusatzpaket des Schach-Abenteuers. Jede Datei unter
 * engine-varianten/ wird beim ersten Abruf gespeichert und danach aus dem Speicher geliefert. Die
 * App ruft die beiden Dateien beim Laden des Abenteuer-Pakets einmal ab (engine/fairyEngine.ts,
 * ladeFairyVorab), damit Variantenpartien auch ohne Netz gehen.
 * Seit 4.12.2026 tragen JS und WebAssembly der Engine ihre Fassung im Namen
 * (skripte/kopiere-variantenengine.mjs), ffish trägt den Hash von Vite: Eine gespeicherte Datei
 * ändert sich nie, deshalb gibt es für sie kein Nachladen im Hintergrund mehr, und nach einem
 * Update kommt nie altes JS mit neuer WebAssembly zusammen. Ältere Fassungen räumt der Service
 * Worker weg, sobald er eine neue ablegt, und beim Aktivieren (auch den Speicher von Fassung 1 mit
 * den Namen ohne Fassung).
 * Abhängigkeiten: Workbox (routing), variantenfassungen.ts (Erkennen der Fassungen).
 */
/// <reference lib="webworker" />
import { registerRoute } from "workbox-routing";
import {
  SPEICHER_VORSILBE,
  VARIANTENENGINE_SPEICHER,
  aeltereFassungen,
  fremdeEnginefassungen,
  istVariantenengine,
  sorte,
} from "./variantenfassungen";

export { VARIANTENENGINE_SPEICHER, istVariantenengine } from "./variantenfassungen";

declare const self: ServiceWorkerGlobalScope;

/** Löscht Einträge des Speichers nach Adresse. */
async function loesche(speicher: Cache, adressen: readonly string[]): Promise<void> {
  await Promise.all(adressen.map((a) => speicher.delete(a)));
}

/** Holt die Datei vom Server, legt eine gute Antwort ab und räumt ältere Fassungen weg. */
async function holeUndLege(anfrage: Request, speicher: Cache): Promise<Response> {
  const antwort = await fetch(anfrage, { cache: "no-cache" });
  if (!antwort.ok) return antwort;
  await speicher.put(anfrage, antwort.clone());
  const gespeichert = (await speicher.keys()).map((r) => r.url);
  await loesche(speicher, aeltereFassungen(gespeichert, anfrage.url));
  return antwort;
}

/**
 * Aus dem Speicher, sonst aus dem Netz. Dateien mit Fassung im Namen ändern sich nie; nur die
 * übrigen (Lizenztexte) lädt der Service Worker im Hintergrund nach.
 */
async function liefere(anfrage: Request, ereignis: ExtendableEvent): Promise<Response> {
  const speicher = await caches.open(VARIANTENENGINE_SPEICHER);
  const vorhanden = await speicher.match(anfrage);
  if (!vorhanden) return holeUndLege(anfrage, speicher);
  if (sorte(new URL(anfrage.url).pathname) === null) {
    // Offline schlägt das Nachladen fehl; die gespeicherte Fassung bleibt dann einfach.
    ereignis.waitUntil(holeUndLege(anfrage, speicher).catch(() => undefined));
  }
  return vorhanden;
}

/** Beim Aktivieren: alte Speicher (Fassung 1) und Engine-Dateien anderer Fassungen löschen. */
async function raeumeAuf(): Promise<void> {
  for (const name of await caches.keys()) {
    if (name.startsWith(SPEICHER_VORSILBE) && name !== VARIANTENENGINE_SPEICHER) {
      await caches.delete(name);
    }
  }
  const speicher = await caches.open(VARIANTENENGINE_SPEICHER);
  const gespeichert = (await speicher.keys()).map((r) => r.url);
  await loesche(speicher, fremdeEnginefassungen(gespeichert));
}

/** Meldet den Weg für engine-varianten/ und ffish an und räumt beim Aktivieren auf. */
export function richteVariantenengineEin(): void {
  registerRoute(
    ({ url }) => url.origin === self.location.origin && istVariantenengine(url.pathname),
    ({ request, event }) => liefere(request, event),
  );
  self.addEventListener("activate", (ereignis) => {
    ereignis.waitUntil(
      raeumeAuf().catch((fehler: unknown) => console.error("Variantenengine: Aufräumen", fehler)),
    );
  });
}
