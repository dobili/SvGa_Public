/**
 * Tests: Paket und App gehören zusammen (24.12.2026). Eine ältere App lädt kein Paket für eine
 * neuere; sie spielt mit ihrem weiter, bis das App-Update angenommen ist. Ein Paket von vor der
 * Umbenennung der Verzeichnisdatei bleibt erkannt und wird nach dem Update erneuert.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APP_VERSION } from "../../app/version";
import { mitMaiaPflicht, type Maiazugriff } from "../anbindung/maiapflicht";
import { ALTES_VERZEICHNIS, VERZEICHNIS_DATEI } from "../schnittstelle/paket";

const BASIS = "http://localhost/abenteuer/";
const NEUER = "99.0.0";
const AELTER = "0.4.8";

const verzeichnis = (version: string, appVersion: string) =>
  JSON.stringify({ version, appVersion, bytes: 5, dateien: [] });

/** Cache Storage im Speicher: Name → Adresse → Text. */
function stelleCaches(inhalt: Record<string, Record<string, string>>) {
  const alle = new Map(Object.entries(inhalt).map(([n, d]) => [n, new Map(Object.entries(d))]));
  const cache = (d: Map<string, string>) => ({
    match: (a: string) => Promise.resolve(d.has(a) ? new Response(d.get(a)) : undefined),
    put: async (a: string, r: Response) => void d.set(a, await r.text()),
  });
  vi.stubGlobal("caches", {
    keys: () => Promise.resolve([...alle.keys()]),
    open: (n: string) => {
      const d = alle.get(n) ?? new Map<string, string>();
      alle.set(n, d);
      return Promise.resolve(cache(d));
    },
    match: () => Promise.resolve(undefined),
    delete: (n: string) => Promise.resolve(alle.delete(n)),
  });
  return alle;
}

/** Der Server: das Verzeichnis unter dem neuen Namen, sonst die Startseite (wie Cloudflare). */
function stelleServer(antwort: string | null) {
  const holen = vi.fn((adresse: string) =>
    Promise.resolve(
      adresse === `${BASIS}${VERZEICHNIS_DATEI}` && antwort !== null
        ? new Response(antwort, { headers: { "content-type": "application/json" } })
        : new Response("<!doctype html>", { headers: { "content-type": "text/html" } }),
    ),
  );
  vi.stubGlobal("fetch", holen);
  return holen;
}

const maia: Maiazugriff = {
  geladen: () => Promise.resolve(true),
  groesse: () => Promise.resolve(undefined),
  lade: () => Promise.resolve(),
  melde: () => Promise.resolve(),
  online: () => true,
};

describe("Paket und App-Version", () => {
  beforeEach(() => {
    vi.resetModules(); // der Lader merkt sich das geladene Paket je Sitzung
    vi.stubGlobal("window", { location: { href: "http://localhost/app/" }, caches: {} });
  });
  afterEach(() => vi.unstubAllGlobals());

  const lader = () => import("./paketlader");
  const alt = { "abenteuer-alt": { [`${BASIS}${ALTES_VERZEICHNIS}`]: verzeichnis("alt", AELTER) } };
  const hier = {
    "abenteuer-hier": { [`${BASIS}${VERZEICHNIS_DATEI}`]: verzeichnis("hier", APP_VERSION) },
  };

  it("ein Paket für eine neuere App gilt nicht als neue Version: das vorhandene bleibt", async () => {
    const alle = stelleCaches(hier);
    stelleServer(verzeichnis("neu", NEUER));
    const { paketzustand, ladePaket } = await lader();
    expect(await paketzustand()).toEqual({ art: "vorhanden", version: "hier", bytes: 5 });
    await expect(ladePaket(() => undefined)).rejects.toThrow("fehler.paket.appZuAlt");
    expect([...alle.keys()]).toEqual(["abenteuer-hier"]); // nichts gelöscht, nichts angelegt
  });

  it("ohne Paket sagt der Zustand: zuerst die App aktualisieren", async () => {
    stelleCaches({});
    stelleServer(verzeichnis("neu", NEUER));
    const { paketzustand } = await lader();
    const zustand = await paketzustand();
    expect(zustand).toEqual({ art: "fehlt", appZuAlt: true });
    expect(await mitMaiaPflicht(zustand, maia)).toEqual(zustand);
  });

  it("nach dem Update der App: das Paket mit altem Verzeichnisnamen ist veraltet und wird ersetzt", async () => {
    const alle = stelleCaches(alt);
    stelleServer(verzeichnis("neu", APP_VERSION));
    const { paketzustand, ladePaket, paketDa } = await lader();
    expect(await paketDa()).toBe(true);
    const zustand = await paketzustand();
    expect(zustand).toEqual({ art: "veraltet", version: "alt", neu: "neu" });
    expect(await mitMaiaPflicht(zustand, maia)).toEqual({ art: "fehlt", neuerStand: true });
    await ladePaket(() => undefined);
    expect([...alle.keys()]).toEqual(["abenteuer-neu"]);
    expect([...(alle.get("abenteuer-neu")?.keys() ?? [])]).toEqual([
      `${BASIS}${VERZEICHNIS_DATEI}`,
    ]);
    expect(await paketzustand()).toMatchObject({ art: "vorhanden", version: "neu" });
  });

  it("Update angenommen, aber ohne Netz: das alte Paket bleibt spielbar", async () => {
    stelleCaches(alt);
    stelleServer(null);
    const { paketzustand } = await lader();
    expect(await paketzustand()).toEqual({ art: "vorhanden", version: "alt", bytes: 5 });
  });

  it("ein Paket gleicher oder älterer App-Version passt", async () => {
    const { fuerNeuereApp } = await import("./paketserver");
    expect(fuerNeuereApp({ appVersion: "0.4.28" }, "0.4.27")).toBe(true);
    expect(fuerNeuereApp({ appVersion: "0.4.10" }, "0.4.9")).toBe(true);
    expect(fuerNeuereApp({ appVersion: "0.4.27" }, "0.4.27")).toBe(false);
    expect(fuerNeuereApp({ appVersion: "0.4.26" }, "0.4.27")).toBe(false);
  });
});
