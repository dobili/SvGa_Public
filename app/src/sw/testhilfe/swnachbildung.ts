/**
 * Nachbildung des Service Workers für Komponententests: Cache Storage, Ereignisse mit waitUntil,
 * Registrierung, Netz an und aus, angemeldete Wege (statt workbox-routing).
 *
 * Rolle im Gesamtbild: Die Tests von sw/sprachpakete.ts und sw/variantenengine.ts spielen damit ein
 * Update durch: alte Fassung im Speicher, neue Fassung installiert und aktiviert, danach ohne Netz
 * (Prüfbericht PWA, 4.12.2026). Jede Fassung lädt ihr Modul frisch (vi.resetModules).
 * Der Test meldet workbox-routing selbst um (vi.mock, Wege in die übergebene Liste), weil vi.mock nur in der
 * Testdatei wirkt.
 * Abhängigkeiten: Vitest. Liegt in einem Unterordner, weil die Lizenzprüfung
 * (ui/bildschirme/lizenzbausteine.test.ts) jede Datei direkt unter src/sw/ als ausgeliefert zählt.
 */
import { vi } from "vitest";

export const HERKUNFT = "https://beispiel.de";

/** Ein angemeldeter Weg (wie registerRoute aus workbox-routing ihn bekommt). */
export interface Weg {
  readonly passt: (o: { url: URL; request: Request }) => boolean;
  readonly bearbeite: (o: {
    url: URL;
    request: Request;
    event: { waitUntil: (p: Promise<unknown>) => void };
  }) => Promise<Response>;
}

type Schluessel = string | { url: string };

/** Ein Speicher (Cache) mit dem Teil der Schnittstelle, den die Module nutzen. */
function speicher(inhalt: Map<string, Response>) {
  const key = (a: Schluessel) => (typeof a === "string" ? a : a.url);
  return {
    match: (a: Schluessel) => Promise.resolve(inhalt.get(key(a))?.clone()),
    put: (a: Schluessel, antwort: Response) => {
      inhalt.set(key(a), antwort);
      return Promise.resolve();
    },
    keys: () => Promise.resolve([...inhalt.keys()].map((url) => ({ url }))),
    delete: (a: Schluessel) => Promise.resolve(inhalt.delete(key(a))),
  };
}

/** Zustand der Nachbildung, für Aufbau und Prüfung im Test. */
export interface Nachbildung {
  /** Inhalt je Speichername, Schlüssel ist die Adresse. */
  readonly speicher: Map<string, Map<string, Response>>;
  readonly wege: Weg[];
  /** Ob Abrufe gelingen; false bildet den Flugmodus nach. */
  netz: boolean;
  /** Ob eine neuere Fassung wartet (self.registration.waiting). */
  neuereWartet: boolean;
  /** Stand des Servers; steht im Inhalt jeder Antwort („Inhalt <adresse> @<stand>“). */
  serverstand: string;
  /** Abgerufene Adressen, in der Reihenfolge. */
  readonly abrufe: string[];
}

const hoerer = new Map<string, ((e: unknown) => void)[]>();

/**
 * Legt die Nachbildung als globale Objekte an (caches, self, fetch).
 * Eingabe: die Liste, in die der nachgebildete registerRoute des Tests die Wege legt.
 */
export function richteNachbildungEin(wege: Weg[]): Nachbildung {
  wege.length = 0;
  const n: Nachbildung = {
    speicher: new Map(),
    wege,
    netz: true,
    neuereWartet: false,
    abrufe: [],
    serverstand: "1",
  };
  const oeffne = (name: string) => {
    if (!n.speicher.has(name)) n.speicher.set(name, new Map());
    return Promise.resolve(speicher(n.speicher.get(name) as Map<string, Response>));
  };
  vi.stubGlobal("caches", {
    open: oeffne,
    has: (name: string) => Promise.resolve(n.speicher.has(name)),
    keys: () => Promise.resolve([...n.speicher.keys()]),
    delete: (name: string) => Promise.resolve(n.speicher.delete(name)),
  });
  vi.stubGlobal("self", {
    location: { href: `${HERKUNFT}/sw.js`, origin: HERKUNFT },
    registration: {
      get installing() {
        return null;
      },
      get waiting() {
        return n.neuereWartet ? {} : null;
      },
    },
    addEventListener: (art: string, h: (e: unknown) => void) =>
      hoerer.set(art, [...(hoerer.get(art) ?? []), h]),
  });
  vi.stubGlobal("fetch", (ziel: string | { url: string }) => {
    const adresse = typeof ziel === "string" ? ziel : ziel.url;
    n.abrufe.push(adresse);
    if (!n.netz) return Promise.reject(new TypeError("Failed to fetch"));
    return Promise.resolve(new Response(`Inhalt ${adresse} @${n.serverstand}`, { status: 200 }));
  });
  return n;
}

/** Vergisst die Hörer und Wege der vorigen Fassung (vor dem Laden der nächsten). */
export function neueFassung(n: Nachbildung): void {
  hoerer.clear();
  n.wege.length = 0;
  vi.resetModules();
}

/** Feuert ein Ereignis an alle Hörer und wartet auf alles, was sie mit waitUntil anmelden. */
export async function feuere(art: string, daten: object = {}): Promise<void> {
  const arbeit: Promise<unknown>[] = [];
  for (const h of hoerer.get(art) ?? []) {
    h({ ...daten, waitUntil: (p: Promise<unknown>) => arbeit.push(p) });
  }
  await Promise.all(arbeit);
}

/** Ruft eine Adresse über die angemeldeten Wege ab, wie die Seite es täte. */
export async function rufeAb(n: Nachbildung, pfad: string): Promise<Response> {
  const url = new URL(pfad, HERKUNFT);
  const request = { method: "GET", url: url.href } as Request;
  const weg = n.wege.find((w) => w.passt({ url, request }));
  if (!weg) throw new Error(`kein Weg für ${pfad}`);
  const arbeit: Promise<unknown>[] = [];
  const antwort = await weg.bearbeite({
    url,
    request,
    event: { waitUntil: (p) => arbeit.push(p) },
  });
  await Promise.all(arbeit);
  return antwort;
}

/** Schickt eine Nachricht mit Antwortweg und wartet auf die Antwort. */
export function frage(daten: object): Promise<unknown> {
  return new Promise((erfuellen) => {
    const port = { postMessage: erfuellen };
    for (const h of hoerer.get("message") ?? []) {
      h({ data: daten, ports: [port], waitUntil: () => undefined });
    }
  });
}
