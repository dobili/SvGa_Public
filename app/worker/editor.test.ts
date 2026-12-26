/**
 * Tests der Einsendungen des Karteneditors (worker/editor.ts, 20.12.2026): nur mit Access,
 * Teile über 2 MB, Liste mit Stand, Bericht mit Vorschaubildern, Editordaten unter /admin/karten/
 * nie ohne Anmeldung.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import worker from "./index";
import { kartenDer } from "./editor";
import { testausfuehrung, testumgebung } from "./testhilfe";
import { AUD, TEAM, zugangskopf } from "./testzeichen";
import type { Umgebung } from "./umgebung";

const SEITE = "https://schach-von-grund-auf.com";
/** Größer als ein Teil in D1 (900 000 Zeichen): die Einsendung liegt in mehreren Teilen. */
const GROSS = 2_000_000;

const rufe = (env: Umgebung, pfad: string, init: RequestInit = {}) =>
  worker.fetch(new Request(`${SEITE}${pfad}`, init), env, testausfuehrung());

const aenderungen = (notiz = "") => ({
  format: "karteneditor-aenderungen",
  fassung: 1,
  szenen: [{ datei: "maple-falls-diner.json", notiz, vorher: {}, nachher: {} }],
});

describe("Karteneditor im Dashboard", () => {
  it("ohne Anmeldung weder Editordaten noch Einsendungen (403)", async () => {
    const env = testumgebung({ ACCESS_TEAM: TEAM, ACCESS_AUD: AUD });
    for (const pfad of [
      "/admin/karten/",
      "/admin/karten/daten-1.js",
      "/admin/karten/js/start.js",
    ]) {
      expect((await rufe(env, pfad)).status).toBe(403);
    }
    expect((await rufe(env, "/api/admin/editor")).status).toBe(403);
    const post = { method: "POST", body: JSON.stringify({ aenderungen: aenderungen() }) };
    expect((await rufe(env, "/api/admin/editor", post)).status).toBe(403);
    expect((await rufe(env, "/api/admin/editor/1/bild/a.png")).status).toBe(403);
  });

  it("nimmt an, legt große Einsendungen in Teilen ab und gibt sie ganz zurück", async () => {
    const env = testumgebung({ ACCESS_TEAM: TEAM, ACCESS_AUD: AUD });
    const kopf = await zugangskopf();
    const daten = aenderungen("x".repeat(GROSS));
    const antwort = await rufe(env, "/api/admin/editor", {
      method: "POST",
      headers: kopf,
      body: JSON.stringify({ notiz: "Diner Tische", aenderungen: daten }),
    });
    expect(await antwort.json()).toEqual({ ok: true, id: 1 });
    const teile = await env.ADMIN_DB.prepare("SELECT COUNT(*) AS n FROM editor_teile").first<{
      n: number;
    }>();
    expect(teile?.n).toBe(3);
    const eine = (await (await rufe(env, "/api/admin/editor/1", { headers: kopf })).json()) as {
      einsendung: { stand: string; wer: string; karten: string };
      aenderungen: unknown;
    };
    expect(eine.aenderungen).toEqual(daten);
    expect(eine.einsendung).toMatchObject({
      stand: "neu",
      wer: "autor@example.org",
      karten: "maple-falls-diner",
    });
  });

  it("lehnt falsches Format, fremde Herkunft und unbekannte Pfade ab", async () => {
    const env = testumgebung({ ACCESS_TEAM: TEAM, ACCESS_AUD: AUD });
    const kopf = await zugangskopf();
    const schicke = (body: unknown, extra: Record<string, string> = {}) =>
      rufe(env, "/api/admin/editor", {
        method: "POST",
        headers: { ...kopf, ...extra },
        body: JSON.stringify(body),
      });
    expect((await schicke({ aenderungen: { format: "anders" } })).status).toBe(400);
    expect((await schicke({ notiz: 3, aenderungen: aenderungen() })).status).toBe(400);
    expect(
      (await schicke({ aenderungen: aenderungen() }, { Origin: "https://boese.example" })).status,
    ).toBe(403);
    expect((await rufe(env, "/api/admin/editor/7", { headers: kopf })).status).toBe(404);
    expect((await rufe(env, "/api/admin/editor/x", { headers: kopf })).status).toBe(404);
  });

  it("Bericht setzt Stand und Vorschaubilder; Liste filtert nach Stand", async () => {
    const env = testumgebung({ ACCESS_TEAM: TEAM, ACCESS_AUD: AUD });
    const kopf = await zugangskopf();
    const neu = {
      method: "POST",
      headers: kopf,
      body: JSON.stringify({ aenderungen: aenderungen() }),
    };
    await rufe(env, "/api/admin/editor", neu);
    await rufe(env, "/api/admin/editor", neu);
    const png = btoa(String.fromCharCode(0x89, 0x50, 0x4e, 0x47));
    const bericht = (body: unknown) =>
      rufe(env, "/api/admin/editor/1/bericht", {
        method: "POST",
        headers: kopf,
        body: JSON.stringify(body),
      });
    expect((await bericht({ stand: "fertig" })).status).toBe(400);
    expect(
      (
        await bericht({
          stand: "eingearbeitet",
          bilder: [{ name: "../x", art: "image/png", daten: png }],
        })
      ).status,
    ).toBe(400);
    const gut = {
      stand: "eingearbeitet",
      bericht: "## Diner\n2 Tische",
      bilder: [{ name: "diner.png", art: "image/png", daten: png }],
    };
    expect((await bericht(gut)).status).toBe(200);
    const bild = await rufe(env, "/api/admin/editor/1/bild/diner.png", { headers: kopf });
    expect(bild.headers.get("Content-Type")).toBe("image/png");
    expect(new Uint8Array(await bild.arrayBuffer())[1]).toBe(0x50);
    const liste = async (q: string) =>
      (
        (await (await rufe(env, `/api/admin/editor${q}`, { headers: kopf })).json()) as {
          einsendungen: { id: number; stand: string; bilder: string[] }[];
        }
      ).einsendungen;
    expect((await liste("?stand=neu")).map((e) => e.id)).toEqual([2]);
    expect(await liste("?stand=eingearbeitet")).toMatchObject([{ id: 1, bilder: ["diner.png"] }]);
    expect((await liste("")).length).toBe(2);
  });

  it("alle Worker schicken /admin/* zuerst durch die Zugangsprüfung (sonst wären die Editordaten öffentlich)", () => {
    for (const datei of [
      "wrangler.jsonc",
      "wrangler.chessfare.jsonc",
      "wrangler.chessfare-app.jsonc",
    ]) {
      const text = readFileSync(new URL(`../${datei}`, import.meta.url), "utf8");
      const zuerst = /"run_worker_first"\s*:\s*\[([^\]]*)\]/.exec(text)?.[1] ?? "";
      expect(zuerst, datei).toContain('"/admin/*"');
    }
  });

  it("Pins: mit der Einsendung abgelegt, Foto nur hinter Access, Antwort des Chats", async () => {
    const env = testumgebung({ ACCESS_TEAM: TEAM, ACCESS_AUD: AUD });
    const kopf = await zugangskopf();
    const foto = `data:image/png;base64,${btoa(String.fromCharCode(0x89, 0x50, 0x4e, 0x47))}`;
    const pin = {
      id: "p1",
      datei: "maple-falls-diner.json",
      x: 40,
      y: 72,
      text: "Tisch zu hoch?",
      foto,
    };
    const schicke = (pins: unknown[]) =>
      rufe(env, "/api/admin/editor", {
        method: "POST",
        headers: kopf,
        body: JSON.stringify({ aenderungen: { ...aenderungen(), pins } }),
      });
    expect((await schicke([{ ...pin, id: "../x" }])).status).toBe(400);
    expect((await schicke([{ ...pin, foto: "data:text/html;base64,AAAA" }])).status).toBe(400);
    expect((await schicke([pin])).status).toBe(200);
    const eine = (await (await rufe(env, "/api/admin/editor/1", { headers: kopf })).json()) as {
      aenderungen: { pins: { foto: unknown }[] };
    };
    expect(eine.aenderungen.pins[0]?.foto).toBe(true); // Foto nicht in den Teilen
    expect((await rufe(env, "/api/admin/editor/pin/p1/foto")).status).toBe(403);
    const bild = await rufe(env, "/api/admin/editor/pin/p1/foto", { headers: kopf });
    expect(bild.headers.get("Content-Type")).toBe("image/png");
    const antworte = (body: unknown) =>
      rufe(env, "/api/admin/editor/pin/p1", {
        method: "POST",
        headers: kopf,
        body: JSON.stringify(body),
      });
    expect((await antworte({ stand: "fertig" })).status).toBe(400);
    expect((await antworte({ stand: "beantwortet", antwort: "Auf 0,9 verkleinert." })).status).toBe(
      200,
    );
    const pins = (
      (await (
        await rufe(env, "/api/admin/editor/pins?datei=maple-falls-diner.json", { headers: kopf })
      ).json()) as {
        pins: { id: string; stand: string; antwort: string; foto: boolean }[];
      }
    ).pins;
    expect(pins).toMatchObject([
      { id: "p1", stand: "beantwortet", antwort: "Auf 0,9 verkleinert.", foto: true },
    ]);
    const liste = (await (await rufe(env, "/api/admin/editor", { headers: kopf })).json()) as {
      einsendungen: { pins: { id: string }[] }[];
    };
    expect(liste.einsendungen[0]?.pins.map((p) => p.id)).toEqual(["p1"]);
  });

  it("Kartenliste der Übersicht", () => {
    expect(kartenDer({ szenen: [{ datei: "a.json" }, { datei: "varianten/b.json" }] })).toBe(
      "a, varianten/b",
    );
    expect(kartenDer({})).toBe("");
  });
});
