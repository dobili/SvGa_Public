/**
 * Die Variantenengine im Service Worker: Fairy-Stockfish einkernig (engine-varianten/) offline
 * vorhalten (Auftrag des Hauptchats, 26.11.2026).
 *
 * Rolle im Gesamtbild: Die Engine gehört nicht zur Installation (vite.config.ts, globIgnores
 * „engine-varianten/**“), sondern zum Zusatzpaket des Schach-Abenteuers. Jede Datei unter
 * engine-varianten/ wird beim ersten Abruf gespeichert und danach aus dem Speicher geliefert. Die
 * App ruft die beiden Dateien beim Laden des Abenteuer-Pakets einmal ab (engine/fairyEngine.ts,
 * ladeFairyVorab), damit Variantenpartien auch ohne Netz gehen.
 * Seit 4.12.2026 tragen JS und WebAssembly der Engine ihre Fassung im Namen
 * (skripte/kopiere-variantenengine.mjs): Eine gespeicherte Datei ändert sich nie, deshalb gibt es
 * für sie kein Nachladen im Hintergrund, und nach einem Update kommt nie altes JS mit neuer
 * WebAssembly zusammen. ffish liegt seitdem im Paket des Abenteuers (sw/dateiliste.ts).
 * Update (Prüfbericht PWA, 4.12.2026): Lag die Engine schon auf dem Gerät, holt der neue Service
 * Worker beim Installieren die neue Fassung nach. Beim Aktivieren räumt er ältere Fassungen nur
 * weg, wenn die neue vollständig da ist; sonst bleibt die alte (lieber alt und ganz als halb).
 * Abhängigkeiten: Workbox (routing), variantenfassungen.ts (Erkennen der Fassungen), nachladen.ts.
 */
/// <reference lib="webworker" />
import { registerRoute } from "workbox-routing";
import { mitFrist, NACHLADEN_FRIST_MS, wirdAbgeloest } from "./nachladen";
import {
  SPEICHER_VORSILBE,
  VARIANTENENGINE_SPEICHER,
  aeltereFassungen,
  alteFfishEintraege,
  engineInGebrauch,
  fehlendeEnginedateien,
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
  // Wartet eine neuere Fassung, liegen ihre Engine-Dateien schon hier: nicht wegräumen.
  if (wirdAbgeloest(self.registration)) return antwort;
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

/** Adressen aller Einträge des Speichers. */
async function gespeicherteAdressen(speicher: Cache): Promise<string[]> {
  return (await speicher.keys()).map((r) => r.url);
}

/**
 * Beim Installieren: Lag eine Fassung der Engine schon auf dem Gerät, die neue nachholen. Ältere
 * Fassungen bleiben dabei liegen, denn bis zum Aktivieren rechnet noch die alte App mit ihnen.
 */
async function ladeNachUpdate(): Promise<void> {
  if (!(await caches.has(VARIANTENENGINE_SPEICHER))) return;
  const speicher = await caches.open(VARIANTENENGINE_SPEICHER);
  const gespeichert = await gespeicherteAdressen(speicher);
  if (!engineInGebrauch(gespeichert)) return;
  for (const pfad of fehlendeEnginedateien(gespeichert)) {
    const adresse = new URL(pfad, self.location.origin).href;
    const antwort = await fetch(adresse, { cache: "no-cache" });
    if (!antwort.ok) throw new Error(`Variantenengine ${pfad}: ${antwort.status}`);
    await speicher.put(adresse, antwort);
  }
}

/**
 * Beim Aktivieren: alte Speicher (Fassung 1) und alte ffish-Einträge löschen; Engine-Dateien
 * anderer Fassungen nur, wenn die aktuelle vollständig im Speicher liegt.
 */
async function raeumeAuf(): Promise<void> {
  for (const name of await caches.keys()) {
    if (name.startsWith(SPEICHER_VORSILBE) && name !== VARIANTENENGINE_SPEICHER) {
      await caches.delete(name);
    }
  }
  const speicher = await caches.open(VARIANTENENGINE_SPEICHER);
  const gespeichert = await gespeicherteAdressen(speicher);
  await loesche(speicher, alteFfishEintraege(gespeichert));
  if (fehlendeEnginedateien(gespeichert).length > 0) return;
  await loesche(speicher, fremdeEnginefassungen(gespeichert));
}

/**
 * Meldet den Weg für engine-varianten/ an, holt beim Installieren eine neue Fassung nach und räumt
 * beim Aktivieren auf.
 */
export function richteVariantenengineEin(): void {
  registerRoute(
    ({ url }) => url.origin === self.location.origin && istVariantenengine(url.pathname),
    ({ request, event }) => liefere(request, event),
  );
  self.addEventListener("install", (ereignis) => {
    ereignis.waitUntil(
      mitFrist(ladeNachUpdate(), NACHLADEN_FRIST_MS).catch((fehler: unknown) =>
        console.warn("Variantenengine: Nachladen nach dem Update", fehler),
      ),
    );
  });
  self.addEventListener("activate", (ereignis) => {
    ereignis.waitUntil(
      raeumeAuf().catch((fehler: unknown) => console.error("Variantenengine: Aufräumen", fehler)),
    );
  });
}
