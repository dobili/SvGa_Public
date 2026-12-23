/**
 * Das Maia-Zusatzpaket: auf Wunsch laden, offline vorhalten, wieder löschen (Entscheidung des
 * Autors 25.10.2026: „Komplettpaket, in den Einstellungen ausschaltbar“).
 *
 * Rolle im Gesamtbild: Maia-2 (engine/maia.ts) rechnet mit zwei Netzen (Blitz, Schnellschach, je
 * 42 MB) und der WebAssembly-Laufzeit von onnxruntime-web (11 MB). Das gehört nicht zur
 * Installation (vite.config.ts, globIgnores „maia/**“), sondern kommt erst, wenn der Leser es in
 * den Einstellungen lädt. Die Dateien liegen danach im Speicher „maia-1“ des Browsers (Cache
 * Storage) und gehen auch ohne Netz. Die Netze sind auf dem Server in Teile zu 15 MB zerlegt
 * (Cloudflare nimmt höchstens 25 MiB je Datei); public/maia/maia.json nennt Teile und Prüfsummen.
 * Sonderfall: Bricht das Laden ab, bleibt das Paket „unvollständig“ und zählt als nicht geladen;
 * erneutes Laden holt nur, was fehlt.
 * Laufzeit und App-Update (Prüfbericht PWA, 4.12.2026): Die WebAssembly von onnxruntime trägt die
 * Version im Namen (skripte/kopiere-maia-laufzeit.mjs), denn ihr JS-Teil steckt im Bündel der App.
 * Wechselt die Version, fehlt die passende Laufzeit im Speicher; `pruefeMaia` holt sie dann mit
 * Netz nach und räumt die alte weg. Ohne Netz zählt Maia bis dahin als nicht geladen, statt mit
 * unpassender WebAssembly abzustürzen.
 * Antwortet der Server nicht mehr, endet das Laden nach 20 s ohne Daten mit einem Fehler
 * (datenfluss.ts, 23.12.2026); vorher blieb es für immer stehen.
 * Abhängigkeiten: app/datenfluss.ts, engine/maia.ts (Typ des Modells), public/maia/maia.json,
 * daten/generiert/maialaufzeit.ts.
 */
import { MAIA_LAUFZEIT } from "../daten/generiert/maialaufzeit";
import { ladeInhalt, type Abruffehler } from "./datenfluss";
import type { Maiamodell } from "../engine/maia";

const SPEICHER = "maia-1";
/** Die Laufzeit mit Version im Namen (Datei aus skripte/kopiere-maia-laufzeit.mjs). */
export { MAIA_LAUFZEIT };
/** Ordner der Laufzeit unter maia/. */
const LAUFZEITORDNER = "/maia/ort/";

/** Inhalt von public/maia/maia.json. */
export interface Maiaverzeichnis {
  readonly version: string;
  readonly modelle: Readonly<
    Record<
      Maiamodell,
      { readonly teile: readonly string[]; readonly bytes: number; readonly sha256: string }
    >
  >;
}

function basis(): string {
  return `${import.meta.env.BASE_URL}maia/`;
}

function adresse(datei: string): string {
  return new URL(`${basis()}${datei}`, window.location.href).href;
}

/** Fehler eines Abrufs: „datei: 503“, ohne Antwort „datei: Der Server antwortet nicht“. */
function fehlerZu(datei: string): Abruffehler {
  return (status) => new Error(`${datei}: ${status ?? "Der Server antwortet nicht"}`);
}

/** Das Verzeichnis frisch vom Server. */
async function verzeichnisVomServer(): Promise<Maiaverzeichnis> {
  const { blob } = await ladeInhalt(
    adresse("maia.json"),
    () => undefined,
    fehlerZu("Maia-Verzeichnis"),
  );
  return JSON.parse(await blob.text()) as Maiaverzeichnis;
}

/** Das Verzeichnis des Pakets: aus dem Speicher (offline) oder vom Server. */
export async function maiaverzeichnis(): Promise<Maiaverzeichnis> {
  const speicher = await caches.open(SPEICHER);
  const gespeichert = await speicher.match(adresse("maia.json"));
  return gespeichert ? ((await gespeichert.json()) as Maiaverzeichnis) : verzeichnisVomServer();
}

/** Alle Dateien des Pakets (Teile beider Netze und die Laufzeit). */
function dateienAus(verzeichnis: Maiaverzeichnis): string[] {
  return [...verzeichnis.modelle.blitz.teile, ...verzeichnis.modelle.rapid.teile, MAIA_LAUFZEIT];
}

/** Ist das Paket vollständig im Speicher? Ohne Cache Storage (alte Browser) immer nein. */
export async function maiaGeladen(): Promise<boolean> {
  if (!("caches" in window)) return false;
  const speicher = await caches.open(SPEICHER);
  if (!(await speicher.match(adresse("maia.json")))) return false;
  const verzeichnis = await maiaverzeichnis();
  const da = await Promise.all(dateienAus(verzeichnis).map((d) => speicher.match(adresse(d))));
  return da.every((antwort) => antwort !== undefined);
}

/** Fortschritt beim Laden in Bytes; gesamt ist eine Schätzung, bis die Laufzeit angefangen hat. */
export type Ladefortschritt = (geladen: number, gesamt: number) => void;

/** Ungefähre Größe der Laufzeit für die Anzeige vor dem Laden (11 MB). */
const LAUFZEIT_BYTES = 11_246_032;

/** Gesamtgröße des Pakets in Bytes (für „etwa 96 MB“ in den Einstellungen). */
export function paketBytes(verzeichnis: Maiaverzeichnis): number {
  return verzeichnis.modelle.blitz.bytes + verzeichnis.modelle.rapid.bytes + LAUFZEIT_BYTES;
}

/** Kopfzeile mit der Größe eines gespeicherten Teils (für den Fortschritt bei Wiederaufnahme). */
const GROESSE_KOPF = "x-maia-bytes";

/**
 * Lädt eine Datei mit Fortschritt und legt sie in den Speicher; ein schon gespeicherter Teil
 * zählt nur mit (Wiederaufnahme, Test tests/e2e/maia-abbruch.spec.ts).
 */
async function ladeDatei(
  speicher: Cache,
  datei: string,
  weiter: (bytes: number) => void,
): Promise<void> {
  const vorhanden = await speicher.match(adresse(datei));
  if (vorhanden) {
    // Schon geladen (Wiederaufnahme nach Abbruch): mitzählen, damit der Balken nicht bei 0 %
    // beginnt und unter 100 % endet. Ältere Einträge ohne Größe zählen 0.
    weiter(Number(vorhanden.headers.get(GROESSE_KOPF) ?? 0));
    return;
  }
  const { blob: inhalt, typ } = await ladeInhalt(adresse(datei), weiter, fehlerZu(datei));
  await speicher.put(
    adresse(datei),
    new Response(inhalt, { headers: { "content-type": typ, [GROESSE_KOPF]: String(inhalt.size) } }),
  );
}

/**
 * Gespeicherte Laufzeiten, die nicht zur Version dieser App passen.
 *
 * Eingaben: alle Adressen im Speicher „maia-1“, die Adresse der aktuellen Laufzeit.
 * Ausgabe: die zu löschenden Adressen (WebAssembly unter maia/ort/, aber nicht die aktuelle).
 * Beispiel: …/maia/ort/ort-wasm-simd-threaded.wasm (ohne Version, vor dem 4.12.2026) neben
 * …-1.20.1.wasm → nur die erste. Netzteile unter maia/ bleiben unberührt.
 */
export function veralteteLaufzeiten(adressen: readonly string[], aktuell: string): string[] {
  return adressen.filter(
    (a) => a !== aktuell && new URL(a).pathname.includes(LAUFZEITORDNER) && a.endsWith(".wasm"),
  );
}

/** Löscht Laufzeiten anderer Versionen aus dem Speicher. */
async function raeumeLaufzeitenAuf(speicher: Cache): Promise<void> {
  const adressen = (await speicher.keys()).map((r) => r.url);
  const alt = veralteteLaufzeiten(adressen, adresse(MAIA_LAUFZEIT));
  await Promise.all(alt.map((a) => speicher.delete(a)));
}

/**
 * Holt nach einem Versionswechsel von onnxruntime die passende Laufzeit nach, wenn das Paket
 * sonst schon geladen war. Ohne Netz oder ohne Paket geschieht nichts.
 */
async function ergaenzeLaufzeit(): Promise<void> {
  if (!("caches" in window) || !navigator.onLine) return;
  const speicher = await caches.open(SPEICHER);
  if (!(await speicher.match(adresse("maia.json")))) return;
  if (await speicher.match(adresse(MAIA_LAUFZEIT))) return;
  await ladeDatei(speicher, MAIA_LAUFZEIT, () => undefined);
  await raeumeLaufzeitenAuf(speicher);
}

/** Prüfsumme eines Netzes aus seinen Teilen (schützt vor abgebrochenen oder veränderten Teilen). */
async function pruefeModell(
  speicher: Cache,
  verzeichnis: Maiaverzeichnis,
  modell: Maiamodell,
): Promise<void> {
  const bytes = await modellAusSpeicher(speicher, verzeichnis, modell);
  const summe = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = [...summe].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (hex !== verzeichnis.modelle[modell].sha256) {
    await Promise.all(verzeichnis.modelle[modell].teile.map((t) => speicher.delete(adresse(t))));
    throw new Error(`Maia-Netz ${modell}: Prüfsumme stimmt nicht, bitte erneut laden`);
  }
}

/**
 * Lädt das ganze Paket (nur Fehlendes), prüft die Netze und legt zuletzt das Verzeichnis ab, das
 * „geladen“ bedeutet. Wirft bei Netzfehlern; der Teil, der schon da ist, bleibt erhalten.
 */
export async function ladeMaia(fortschritt: Ladefortschritt): Promise<void> {
  const verzeichnis = await verzeichnisVomServer();
  const speicher = await caches.open(SPEICHER);
  const gesamt = paketBytes(verzeichnis);
  let geladen = 0;
  for (const datei of dateienAus(verzeichnis)) {
    await ladeDatei(speicher, datei, (bytes) => {
      geladen += bytes;
      fortschritt(Math.min(geladen, gesamt), gesamt);
    });
  }
  await pruefeModell(speicher, verzeichnis, "blitz");
  await pruefeModell(speicher, verzeichnis, "rapid");
  await speicher.put(adresse("maia.json"), new Response(JSON.stringify(verzeichnis)));
  await raeumeLaufzeitenAuf(speicher);
  fortschritt(gesamt, gesamt);
}

/** Löscht das Paket vom Gerät. */
export async function loescheMaia(): Promise<void> {
  if ("caches" in window) await caches.delete(SPEICHER);
}

async function modellAusSpeicher(
  speicher: Cache,
  verzeichnis: Maiaverzeichnis,
  modell: Maiamodell,
): Promise<ArrayBuffer> {
  const teile = await Promise.all(
    verzeichnis.modelle[modell].teile.map(async (t) => {
      const antwort = await speicher.match(adresse(t));
      if (!antwort) throw new Error(`Maia: Teil fehlt (${t})`);
      return antwort.arrayBuffer();
    }),
  );
  return new Blob(teile).arrayBuffer();
}

/** Ein Netz aus dem Speicher, zusammengesetzt (für engine/maia-web.ts). */
export async function maiamodellBytes(modell: Maiamodell): Promise<ArrayBuffer> {
  const speicher = await caches.open(SPEICHER);
  return modellAusSpeicher(speicher, await maiaverzeichnis(), modell);
}

/** Die Laufzeit aus dem Speicher (für engine/maia-web.ts). */
export async function maialaufzeitBytes(): Promise<ArrayBuffer> {
  const speicher = await caches.open(SPEICHER);
  const antwort = await speicher.match(adresse(MAIA_LAUFZEIT));
  if (!antwort) throw new Error("Maia: Laufzeit fehlt");
  return antwort.arrayBuffer();
}

/** Stand des Pakets für die Oberfläche: null, solange noch nicht nachgesehen. */
let bereit: boolean | null = null;
const hoerer = new Set<() => void>();

/** Sieht im Speicher nach, ob das Paket vollständig ist, und benachrichtigt die Oberfläche. */
export async function pruefeMaia(): Promise<boolean> {
  await ergaenzeLaufzeit().catch((fehler: unknown) =>
    console.warn("Maia: neue Laufzeit nicht nachgeladen", fehler),
  );
  const neu = await maiaGeladen().catch(() => false);
  if (neu !== bereit) {
    bereit = neu;
    for (const h of hoerer) h();
  }
  return neu;
}

/** Ist das Paket geladen? Für useSyncExternalStore (useMaiaBereit in ui/komponenten/einstellungen/MaiaWahl.tsx). */
export function maiaBereitJetzt(): boolean {
  return bereit === true;
}

/** Meldet sich für Änderungen des Paketstands an; gibt die Abmeldung zurück. */
export function beiMaiaAenderung(h: () => void): () => void {
  hoerer.add(h);
  if (bereit === null) void pruefeMaia();
  return () => hoerer.delete(h);
}
