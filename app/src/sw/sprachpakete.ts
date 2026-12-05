/**
 * Sprachpakete im Service Worker: Dateien einer weiteren Sprache erst laden, wenn sie gebraucht
 * werden, und dann offline vorhalten.
 *
 * Rolle im Gesamtbild: Das Gerät lädt nur den Kern vorab (sw.ts, sw/dateiliste.ts; V4,
 * Nutzungsprüfung 25.10.2026). Englisch (Buch- und Trainerdaten, Sprachdatei der Oberfläche, etwa
 * 6 MB) kommt erst, wenn der Leser es wählt: Jede Datei wird beim ersten Abruf gespeichert, und die
 * App bittet nach der Wahl, das ganze Paket nachzuladen (app/sprachpaket.ts), damit Englisch danach
 * auch ohne Netz vollständig ist. Der Speicher hält jede Datei unter Adresse plus Revision.
 * Update (Prüfbericht PWA, 4.12.2026): Lag ein Paket schon auf dem Gerät, holt der neue Service
 * Worker beim Installieren dessen geänderte Dateien nach (höchstens bis zur Frist, sw/nachladen.ts).
 * Beim Aktivieren räumt er veraltete Dateien nur weg, wenn die neue Fassung des Pakets vollständig
 * da ist; sonst bleibt die alte stehen (lieber alt und ganz als halb), und eine Datei, die ohne Netz
 * fehlt, kommt in ihrer älteren Revision. Aufgeräumt wird dann, sobald das Paket vollständig ist.
 * Nachrichten: „SPRACHPAKET_STAND“ und „SPRACHPAKET_LADEN“ mit { sprache }, Antwort über den
 * mitgeschickten Port: { gesamt, vorhanden }.
 * Abhängigkeiten: Workbox (routing), sw/dateiliste.ts, sw/nachladen.ts.
 */
/// <reference lib="webworker" />
import { registerRoute } from "workbox-routing";
import { mitFrist, NACHLADEN_FRIST_MS, wirdAbgeloest } from "./nachladen";
import type { Paketdatei, Paketstand } from "./dateiliste";

declare const self: ServiceWorkerGlobalScope;

/** Name des Speichers je Sprache, etwa „sprachpaket-en“. */
const SPEICHER_PRAEFIX = "sprachpaket-";
/** So viele Dateien lädt das Nachladen eines Pakets gleichzeitig (schont schwache Netze). */
const GLEICHZEITIG = 4;

/** Die Pakete dieser Fassung, je Sprache die Dateien mit Revision. */
type Pakete = Readonly<Record<string, readonly Paketdatei[]>>;

function speichername(sprache: string): string {
  return `${SPEICHER_PRAEFIX}${sprache}`;
}

/** Absolute Adresse einer Datei der Liste. */
function adresse(datei: Paketdatei): URL {
  return new URL(datei.url, self.location.href);
}

/** Schlüssel im Speicher: Adresse mit Revision, damit eine neue Fassung die alte nicht trifft. */
function schluessel(datei: Paketdatei): string {
  const ziel = adresse(datei);
  if (datei.revision) ziel.searchParams.set("__rev", datei.revision);
  return ziel.href;
}

/**
 * Eine ältere Revision derselben Datei im Speicher (gleiche Adresse, anderes „__rev“), sonst
 * undefined. Warum: Nach einem Update ohne Netz ist die alte Fassung besser als keine.
 */
async function aeltereRevision(speicher: Cache, datei: Paketdatei): Promise<Response | undefined> {
  const pfad = adresse(datei).pathname;
  const alt = (await speicher.keys()).find((anfrage) => new URL(anfrage.url).pathname === pfad);
  return alt ? speicher.match(alt) : undefined;
}

/**
 * Holt eine Datei vom Server und speichert eine gute Antwort. Dateien ohne Hash im Namen werden
 * beim Server nachgefragt („no-cache“), damit kein veralteter Stand aus dem Zwischenspeicher des
 * Browsers ins Paket gerät. Ausgabe: die Antwort und ob sie neu gespeichert wurde.
 */
async function holeVomServer(
  speicher: Cache,
  datei: Paketdatei,
): Promise<{ antwort: Response; neu: boolean }> {
  try {
    const antwort = await fetch(adresse(datei).href, {
      cache: datei.revision ? "no-cache" : "default",
    });
    if (antwort.ok) await speicher.put(schluessel(datei), antwort.clone());
    return { antwort, neu: antwort.ok };
  } catch (fehler) {
    // Ohne Netz: die ältere Revision, falls ein Update sie stehen ließ; sonst der Fehler.
    const alt = await aeltereRevision(speicher, datei);
    if (alt) return { antwort: alt, neu: false };
    throw fehler;
  }
}

/**
 * Liefert eine Datei des Pakets: aus dem Speicher oder, beim ersten Mal, aus dem Netz (und
 * speichert sie). Ausgabe wie holeVomServer; `neu` ist false, wenn sie schon gespeichert war.
 */
async function holeDatei(
  sprache: string,
  datei: Paketdatei,
): Promise<{ antwort: Response; neu: boolean }> {
  const speicher = await caches.open(speichername(sprache));
  const vorhanden = await speicher.match(schluessel(datei));
  if (vorhanden) return { antwort: vorhanden, neu: false };
  return holeVomServer(speicher, datei);
}

/** Wie viele Dateien des Pakets schon im Speicher liegen. */
async function stand(sprache: string, dateien: readonly Paketdatei[]): Promise<Paketstand> {
  const speicher = await caches.open(speichername(sprache));
  const treffer = await Promise.all(dateien.map((d) => speicher.match(schluessel(d))));
  return { gesamt: dateien.length, vorhanden: treffer.filter(Boolean).length };
}

/**
 * Lädt alle fehlenden Dateien des Pakets nach. Bricht das Netz ab, bleibt der Teil im Speicher,
 * der schon da ist; der nächste Aufruf macht dort weiter.
 */
async function ladePaket(sprache: string, dateien: readonly Paketdatei[]): Promise<Paketstand> {
  const offen = [...dateien];
  const arbeiter = Array.from({ length: GLEICHZEITIG }, async () => {
    for (let datei = offen.shift(); datei; datei = offen.shift()) {
      const { antwort } = await holeDatei(sprache, datei);
      if (!antwort.ok) throw new Error(`${datei.url}: ${antwort.status}`);
    }
  });
  try {
    await Promise.all(arbeiter);
  } catch (fehler) {
    console.warn(`Sprachpaket ${sprache} unvollständig geladen:`, fehler);
  }
  return stand(sprache, dateien);
}

/**
 * Entfernt veraltete Dateien eines Pakets, aber nur, wenn die aktuelle Fassung vollständig im
 * Speicher liegt (Prüfbericht PWA, 4.12.2026: lieber alt und ganz als halb) und keine neuere
 * Fassung des Service Workers schon ihre Dateien ablegt.
 */
async function raeumePaketAuf(sprache: string, dateien: readonly Paketdatei[]): Promise<void> {
  if (wirdAbgeloest(self.registration)) return;
  const { gesamt, vorhanden } = await stand(sprache, dateien);
  if (vorhanden < gesamt) return;
  const gueltig = new Set(dateien.map(schluessel));
  const speicher = await caches.open(speichername(sprache));
  for (const anfrage of await speicher.keys()) {
    if (!gueltig.has(anfrage.url)) await speicher.delete(anfrage);
  }
}

/** Beim Aktivieren: Pakete ohne Sprache in dieser Fassung löschen, die übrigen aufräumen. */
async function raeumeAuf(pakete: Pakete): Promise<void> {
  for (const name of await caches.keys()) {
    if (!name.startsWith(SPEICHER_PRAEFIX)) continue;
    const sprache = name.slice(SPEICHER_PRAEFIX.length);
    const dateien = pakete[sprache];
    if (dateien) await raeumePaketAuf(sprache, dateien);
    else await caches.delete(name);
  }
}

/** Liegt schon etwas von diesem Paket auf dem Gerät (der Leser hat es einmal gebraucht)? */
async function inGebrauch(sprache: string): Promise<boolean> {
  if (!(await caches.has(speichername(sprache)))) return false;
  return (await (await caches.open(speichername(sprache))).keys()).length > 0;
}

/**
 * Beim Installieren einer neuen Fassung: geänderte Dateien der Pakete nachladen, die schon auf
 * dem Gerät liegen. Veraltete Dateien bleiben, bis activate die neue Fassung vollständig sieht.
 * Beispiel: Englisch einmal geladen, Kapitel 3 geändert → nur kap03.json kommt neu.
 */
async function ladeNachUpdate(pakete: Pakete): Promise<void> {
  for (const [sprache, dateien] of Object.entries(pakete)) {
    if (await inGebrauch(sprache)) await ladePaket(sprache, dateien);
  }
}

/** Liest eine Nachricht der App, falls sie ein Sprachpaket betrifft. */
function paketnachricht(daten: unknown): { art: string; sprache: string } | null {
  if (typeof daten !== "object" || daten === null) return null;
  const { type: art, sprache } = daten as { type?: unknown; sprache?: unknown };
  if (art !== "SPRACHPAKET_STAND" && art !== "SPRACHPAKET_LADEN") return null;
  return typeof sprache === "string" ? { art, sprache } : null;
}

/**
 * Richtet die Sprachpakete im Service Worker ein: Weg für ihre Dateien, Aufräumen beim Aktivieren,
 * Antworten auf die Fragen der App.
 *
 * Warum: Englisch braucht nur, wer es wählt; alle anderen sparen etwa 6 MB beim ersten Besuch.
 * Eingabe: die Pakete aus teileDateiliste (sw/dateiliste.ts).
 * Beispiel: Der Leser wählt Englisch; die App lädt assets/sprachpaket-en-….js (Weg unten, erstes Mal
 * aus dem Netz) und schickt „SPRACHPAKET_LADEN“ für „en“; danach geht Englisch auch offline.
 * Sonderfall: Eine Datei, die nicht in der Liste steht, geht wie bisher direkt ans Netz.
 */
export function richteSprachpaketeEin(pakete: Pakete): void {
  meldeWegAn(pakete);
  self.addEventListener("install", (ereignis) => {
    ereignis.waitUntil(
      mitFrist(ladeNachUpdate(pakete), NACHLADEN_FRIST_MS).catch((fehler: unknown) =>
        console.warn("Sprachpakete: Nachladen nach dem Update", fehler),
      ),
    );
  });
  self.addEventListener("activate", (ereignis) => ereignis.waitUntil(raeumeAuf(pakete)));
  self.addEventListener("message", (ereignis: ExtendableMessageEvent) =>
    beantworte(pakete, ereignis),
  );
}

/** Der Weg für die Dateien der Pakete: aus dem Speicher, sonst aus dem Netz (und speichern). */
function meldeWegAn(pakete: Pakete): void {
  const nachPfad = new Map<string, { sprache: string; datei: Paketdatei }>();
  for (const [sprache, dateien] of Object.entries(pakete)) {
    for (const datei of dateien) nachPfad.set(adresse(datei).pathname, { sprache, datei });
  }
  registerRoute(
    ({ url, request }) =>
      request.method === "GET" && url.origin === self.location.origin && nachPfad.has(url.pathname),
    async ({ url, request, event }) => {
      const fund = nachPfad.get(url.pathname);
      if (!fund) return fetch(request);
      const { antwort, neu } = await holeDatei(fund.sprache, fund.datei);
      // Mit der neuen Datei kann das Paket vollständig sein: dann Veraltetes wegräumen.
      if (neu) event.waitUntil(raeumePaketAuf(fund.sprache, pakete[fund.sprache] ?? []));
      return antwort;
    },
  );
}

/** Beantwortet „SPRACHPAKET_STAND“ und „SPRACHPAKET_LADEN“ über den mitgeschickten Port. */
function beantworte(pakete: Pakete, ereignis: ExtendableMessageEvent): void {
  const nachricht = paketnachricht(ereignis.data);
  const antwortweg = ereignis.ports[0];
  if (!nachricht || !antwortweg) return;
  const { sprache, art } = nachricht;
  const dateien = pakete[sprache] ?? [];
  const arbeit =
    art === "SPRACHPAKET_LADEN"
      ? ladePaket(sprache, dateien).then(async (ergebnis) => {
          await raeumePaketAuf(sprache, dateien);
          return ergebnis;
        })
      : stand(sprache, dateien);
  ereignis.waitUntil(arbeit.then((ergebnis) => antwortweg.postMessage(ergebnis)));
}
