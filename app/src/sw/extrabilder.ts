/**
 * Gezeichnete Extrabilder im Service Worker: beim ersten Ansehen speichern, danach offline
 * liefern (Profilschmuck, 4.12.2026).
 *
 * Rolle im Gesamtbild: Die WebP unter extras/bilder/ (Rahmen, Hintergründe, Anstecker aus der
 * Gemini-Schnittstelle) gehören nicht zur Installation (vite.config.ts, globIgnores
 * „extras/bilder/**“), damit der Kern im Größenbudget bleibt. Jede Datei wird beim ersten Abruf
 * abgelegt und danach aus dem Speicher geliefert; im Hintergrund holt der Service Worker die
 * Fassung des Servers nach, denn die Dateinamen tragen keinen Hash. Vor dem ersten Ansehen zeigt
 * die App offline das eigene SVG (ui/komponenten/extras/extrabild.ts).
 * Abhängigkeiten: Workbox (routing).
 */
/// <reference lib="webworker" />
import { registerRoute } from "workbox-routing";

declare const self: ServiceWorkerGlobalScope;

/** Name des Speichers; die Zahl steigt, wenn sich das Format der Ablage ändert. */
export const EXTRABILDER_SPEICHER = "extrabilder-1";
const ORDNER = "/extras/bilder/";

/** Gehört die Adresse zu den gezeichneten Extras? Beispiel: /app/extras/bilder/x.webp → ja. */
export function istExtrabild(pfad: string): boolean {
  return pfad.includes(ORDNER);
}

/** Holt die Datei vom Server und legt eine gute Antwort ab. */
async function holeUndLege(anfrage: Request, speicher: Cache): Promise<Response> {
  const antwort = await fetch(anfrage, { cache: "no-cache" });
  if (antwort.ok) await speicher.put(anfrage, antwort.clone());
  return antwort;
}

/** Aus dem Speicher, sonst aus dem Netz; mit Speicher im Hintergrund nachladen. */
async function liefere(anfrage: Request, ereignis: ExtendableEvent): Promise<Response> {
  const speicher = await caches.open(EXTRABILDER_SPEICHER);
  const vorhanden = await speicher.match(anfrage);
  if (!vorhanden) return holeUndLege(anfrage, speicher);
  // Offline schlägt das Nachladen fehl; die gespeicherte Fassung bleibt dann einfach.
  ereignis.waitUntil(holeUndLege(anfrage, speicher).catch(() => undefined));
  return vorhanden;
}

/** Meldet den Weg für extras/bilder/ an. */
export function richteExtrabilderEin(): void {
  registerRoute(
    ({ url }) => url.origin === self.location.origin && istExtrabild(url.pathname),
    ({ request, event }) => liefere(request, event),
  );
}
