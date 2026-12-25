/**
 * Erster Teil des Pakets (25.12.2026): Vor dem ersten Spielen lädt nur, was Akt 1 braucht
 * (skripte/abenteuerpaket-staffel.mjs); der Rest kommt danach. Wer schon ein Paket hat, lädt eine neue
 * Version vollständig, bevor die alte verschwindet: Ohne Netz soll ihm keine Karte fehlen.
 * Cache Storage ist ein kleiner Nachbau im Speicher.
 */
import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ersteSprecher,
  herausfordererDialoge,
  laedtSpaeter,
  mitStaffel,
  ortDerDatei,
} from "../../../skripte/abenteuerpaket-staffel.mjs";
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

  it("nimmt die Porträts der Herausforderer an den ersten Orten mit (N60)", () => {
    const orte = [
      { kennung: "mapleFalls", figuren: [{ dialog: "herausforderer-1.bot_tom" }] },
      { kennung: "riverton", figuren: [{ dialog: "herausforderer-1.bot_ben" }] },
    ];
    const ink = "VAR held = 1\n=== bot_tom\n-> bot_tom_rat\n=== bot_tom_rat\nHallo #sprecher:tom\n";
    const texte = new Map([["herausforderer-1", `${ink}=== bot_ben\nHi #sprecher:ben\n`]]);
    expect([...ersteSprecher(herausfordererDialoge(orte, texte))]).toEqual(["tom"]);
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
  /** Was der Server liefert; die Tests stellen ihn um (Netz weg, neue Veröffentlichung). */
  let server: { verzeichnis: Paketverzeichnis; inhalt: string; netz: boolean };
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
    server = { verzeichnis: VERZEICHNIS, inhalt: INHALT, netz: true };
    vi.stubGlobal("window", { location: { href: "http://localhost/app/" }, caches });
    vi.stubGlobal("caches", caches);
    vi.stubGlobal("fetch", (adresse: string) => {
      if (!server.netz) return Promise.reject(new TypeError("Failed to fetch"));
      const pfad = adresse.replace(BASIS, "").replace(/\?.*$/, "");
      if (pfad === VERZEICHNIS_DATEI) {
        return Promise.resolve(new Response(JSON.stringify(server.verzeichnis)));
      }
      abrufe.push(pfad);
      return Promise.resolve(new Response(server.inhalt));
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

  it("reißt das Netz ab, kommt ein Fehler statt eines halben Orts; mit Netz geht es weiter (N58)", async () => {
    const { halteVor, ladePaket } = await import("./paketlader");
    const { ladegrund } = await import("./ladegrund");
    await ladePaket(() => undefined);
    server.netz = false;
    const versuch = halteVor(["karten/maple-falls.json", "karten/riverton.json"]);
    expect(ladegrund(await versuch.catch((f: unknown) => f))).toBe("ohneNetz");
    // Was da ist oder was das Paket nicht kennt, braucht kein Netz.
    await halteVor(["karten/maple-falls.json", "grafik/karten/unbekannt.png"]);
    server.netz = true;
    await halteVor(["karten/riverton.json"]);
    server.netz = false;
    await halteVor(["karten/riverton.json"]);
  });

  it("alte App, neues Paket auf dem Server: nie eine neue Karte zum alten Rest", async () => {
    const { halteVor, ladePaket, liesPaketdatei, paketzustand } = await import("./paketlader");
    const { ladegrund } = await import("./ladegrund");
    await ladePaket(() => undefined);
    const neu = { ...VERZEICHNIS, version: "3", appVersion: "99.0.0" };
    server = { verzeichnis: neu, inhalt: "neuer Inhalt", netz: true };
    expect(await paketzustand()).toMatchObject({ art: "vorhanden", version: "2" });
    await expect(ladePaket(() => undefined)).rejects.toThrow("appZuAlt");
    for (const versuch of [
      liesPaketdatei("karten/riverton.json"),
      halteVor(["karten/riverton.json"]),
    ]) {
      expect(ladegrund(await versuch.catch((f: unknown) => f))).toBe("neueFassung");
    }
    // Das Nachladen im Hintergrund legt nichts Falsches ab, und Akt 1 geht weiter.
    const { ladeAktton } = await import("./aktton");
    expect(await ladeAktton(1)).toBe(false);
    expect([...(speicher.get("abenteuer-2")?.values() ?? [])]).not.toContain("neuer Inhalt");
    expect(await (await liesPaketdatei("karten/maple-falls.json")).text()).toBe(INHALT);
    expect([...speicher.keys()]).toEqual(["abenteuer-2"]);
  });

  it("ein Bild, das nur gerade nicht lädt, gilt nicht für immer als fehlend (N60)", async () => {
    const { bildMerkliste } = await import("./paketmerker");
    const einmal = bildMerkliste<string>();
    expect(await einmal("tom", () => Promise.reject(new TypeError("Failed to fetch")))).toBeNull();
    expect(await einmal("tom", () => Promise.resolve("blob:tom"))).toBe("blob:tom");
    expect(await einmal("ohne", () => Promise.resolve(null))).toBeNull();
    expect(await einmal("ohne", () => Promise.resolve("blob:neu"))).toBeNull(); // fehlt im Paket: gemerkt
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

  it("ein später Abruf für das ersetzte Paket legt dessen Cache nicht wieder an", async () => {
    const { ladePaket } = await import("./paketlader");
    const { cacheVon } = await import("./paketsuche");
    await ladePaket(() => undefined);
    expect(await cacheVon({ name: "abenteuer-2" })).not.toBeNull();
    expect(await cacheVon({ name: "abenteuer-1" })).toBeNull();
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
