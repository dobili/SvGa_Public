/**
 * Erster Teil des Pakets (25.12.2026): Vor dem ersten Spielen lädt nur, was Akt 1 braucht
 * (skripte/abenteuerpaket-staffel.mjs); der Rest kommt danach. Wer schon ein Paket hat, lädt eine neue
 * Version vollständig, bevor die alte verschwindet: Ohne Netz soll ihm keine Karte fehlen.
 * Cache Storage ist ein kleiner Nachbau im Speicher.
 */
import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { laedtSpaeter, mitStaffel, ortDerDatei } from "../../../skripte/abenteuerpaket-staffel.mjs";
import { VERZEICHNIS_DATEI, type Paketverzeichnis } from "../schnittstelle/paket";

const ORTE = ["mapleFalls", "wegMapleCedar", "cedarCreek", "riverton", "wegRivertonIronwood"];

describe("Staffel des Pakets", () => {
  it("findet den Ort im Dateinamen, in beiden Schreibweisen", () => {
    expect(ortDerDatei("karten/maple-falls-park.json", ORTE)).toBe("mapleFalls");
    expect(ortDerDatei("grafik/karten/riverton.aussen.webp", ORTE)).toBe("riverton");
    expect(ortDerDatei("dialoge/de/weg-riverton-ironwood.json", ORTE)).toBe("wegRivertonIronwood");
    // Motiv einer Spielkarte und Dialog ohne Ort.
    expect(ortDerDatei("karten/fingerzeig.webp", ORTE)).toBeNull();
    expect(ortDerDatei("dialoge/de/ambrose-blick.json", ORTE)).toBeNull();
    expect(ortDerDatei("portraets/riverton.svg", ORTE)).toBeNull();
  });

  it("lädt Orte nach Akt 1 und Porträts, die Akt 1 nicht zeigt, später", () => {
    const sprecher = new Set(["coachdelgado", "ambrose"]);
    const spaeter = (pfad: string) => laedtSpaeter(pfad, ORTE, sprecher);
    expect(spaeter("moebelboegen/riverton-1.webp")).toBe(true);
    expect(spaeter("moebelboegen/cedarCreek-1.webp")).toBe(false);
    expect(spaeter("portraets/blatt/coach-delgado.webp")).toBe(false);
    expect(spaeter("portraets/blatt/ambrose-jung.webp")).toBe(false);
    expect(spaeter("portraets/blatt/buck.webp")).toBe(true);
    // Unbekanntes bleibt vorn.
    expect(spaeter("daten/neu.json")).toBe(false);
  });

  it("lässt Ton und Hintergrundbilder, wie sie sind", () => {
    const klang = { pfad: "klang/riverton.m4a", akt: 2 };
    const bild = { pfad: "karten/riverton.webp", hintergrund: true };
    expect(mitStaffel([klang, bild], ORTE, [])).toEqual([klang, bild]);
  });
});

const INHALT = "bytes";
const datei = (pfad: string, mehr: object = {}) => ({
  pfad,
  bytes: INHALT.length,
  sha256: createHash("sha256").update(INHALT).digest("hex"),
  gruppe: "karten" as const,
  staffel: 1,
  ...mehr,
});
const VERZEICHNIS: Paketverzeichnis = {
  version: "2",
  appVersion: "0",
  bytes: 4 * INHALT.length,
  dateien: [
    datei("karten/maple-falls.json"),
    datei("bilder/brief.webp", { hintergrund: true }),
    datei("karten/riverton.json", { spaeter: true }),
    datei("karten/ironwood.json", { spaeter: true }),
  ],
};
const BASIS = "http://localhost/abenteuer/";

describe("Paket laden: erster Teil", () => {
  const abrufe: string[] = [];
  const speicher = new Map<string, Map<string, string>>();
  const lies = (t: Map<string, string> | undefined, a: string) =>
    Promise.resolve(t?.has(a) ? new Response(t.get(a)) : undefined);
  const caches = {
    keys: () => Promise.resolve([...speicher.keys()]),
    match: (a: string) =>
      lies(
        [...speicher.values()].find((t) => t.has(a)),
        a,
      ),
    delete: (name: string) => Promise.resolve(speicher.delete(name)),
    open: (name: string) => {
      const tabelle = speicher.get(name) ?? new Map<string, string>();
      speicher.set(name, tabelle);
      return Promise.resolve({
        match: (a: string) => lies(tabelle, a),
        put: async (a: string, antwort: Response) => void tabelle.set(a, await antwort.text()),
      });
    },
  };

  beforeEach(() => {
    vi.resetModules();
    abrufe.length = 0;
    speicher.clear();
    vi.stubGlobal("window", { location: { href: "http://localhost/app/" }, caches });
    vi.stubGlobal("caches", caches);
    vi.stubGlobal("fetch", (adresse: string) => {
      const pfad = adresse.replace(BASIS, "").replace(/\?.*$/, "");
      if (pfad === VERZEICHNIS_DATEI)
        return Promise.resolve(new Response(JSON.stringify(VERZEICHNIS)));
      abrufe.push(pfad);
      return Promise.resolve(new Response(INHALT));
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("beim ersten Mal nur Akt 1, der Balken misst genau das; danach zuerst die übrigen Orte", async () => {
    const { ladePaket, paketDa } = await import("./paketlader");
    const stand: [number, number][] = [];
    await ladePaket((geladen, gesamt) => stand.push([geladen, gesamt]));
    expect(abrufe).toEqual(["karten/maple-falls.json"]);
    expect(stand.at(-1)).toEqual([INHALT.length, INHALT.length]);
    expect(await paketDa()).toBe(true);
    abrufe.length = 0;
    const { ladeAktton } = await import("./aktton");
    expect(await ladeAktton(1)).toBe(true);
    expect([...abrufe].sort()).toEqual([
      "bilder/brief.webp",
      "karten/ironwood.json",
      "karten/riverton.json",
    ]);
    expect(abrufe[0]).toMatch(/^karten/);
  });

  it("eine Karte, die noch fehlt, kommt beim Betreten einzeln", async () => {
    const { ladePaket, liesPaketdatei } = await import("./paketlader");
    await ladePaket(() => undefined);
    abrufe.length = 0;
    expect(await (await liesPaketdatei("karten/riverton.json")).text()).toBe(INHALT);
    expect(abrufe).toEqual(["karten/riverton.json"]);
  });

  it("eine neue Version lädt alle Orte, bevor die alte verschwindet", async () => {
    speicher.set(
      "abenteuer-1",
      new Map([[`${BASIS}${VERZEICHNIS_DATEI}`, JSON.stringify({ ...VERZEICHNIS, version: "1" })]]),
    );
    const { ladePaket } = await import("./paketlader");
    await ladePaket(() => undefined);
    expect([...abrufe].sort()).toEqual([
      "karten/ironwood.json",
      "karten/maple-falls.json",
      "karten/riverton.json",
    ]);
    expect([...speicher.keys()]).toEqual(["abenteuer-2"]);
  });

  it("nennt vor dem Laden, wie viel vor dem Spielen kommt", async () => {
    const { paketzustand } = await import("./paketlader");
    expect(await paketzustand()).toEqual({
      art: "fehlt",
      bytes: 4 * INHALT.length,
      erst: INHALT.length,
    });
  });
});
