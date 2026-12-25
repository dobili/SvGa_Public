/**
 * Umstiegsprobe (24.12.2026): Was erlebt ein Gerät mit einer älteren App, wenn eine neue Fassung
 * veröffentlicht wird? Ein kleiner Server liefert erst den alten, dann den neuen Bau unter derselben
 * Adresse aus, wie die Live-Seite.
 *
 * Warum: 0.4.8 lud beim Öffnen des Abenteuers das neue Spielpaket sofort und spielte es mit altem
 * Code, bis der Leser das App-Update annahm. Seit der Umbenennung der Verzeichnisdatei
 * (schnittstelle/paket.ts, ALTES_VERZEICHNIS) behält die alte App ihr Paket. Die Probe zeigt es mit
 * echten Bauten; mit UMSTIEG_PAKETJSON=1 liegt die alte Datei wieder da, und sie muss scheitern.
 * Aufruf (Bauten je mit npm run build, Stände mit aktstand.cjs aus dem alten Stand):
 *   UMSTIEG_ALT=ORDNER_ALT/app/dist UMSTIEG_NEU=dist UMSTIEG_STAENDE=akt2.json,akt3.json,akt4.json \
 *   CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts umstiegsprobe
 * Nie in CI (braucht den Bau einer alten Fassung). Abhängigkeiten: simstand.ts, welt.ts, e2e-Hilfen.
 */
import { copyFileSync, existsSync, readFileSync, rmSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { liesSpeicherImBrowser, starteMitStand } from "../e2e/abenteuer-affe";
import { feldDarunter } from "../e2e/abenteuer-karte";
import { starteImBrowser } from "../e2e/hilfen";
import { standAus } from "./simstand";
import { ladeSpieldaten } from "./welt";

const ALT = process.env.UMSTIEG_ALT ?? "";
const NEU = process.env.UMSTIEG_NEU ?? "dist";
const STAENDE = (process.env.UMSTIEG_STAENDE ?? "").split(",").filter(Boolean);
const MIT_ALTER_DATEI = process.env.UMSTIEG_PAKETJSON === "1";
const PORT = Number(process.env.UMSTIEG_PORT ?? "4199");
const PROBE_MS = 8 * 60_000;
/** So lange darf der Service Worker im Hintergrund alles Nötige laden. */
const LADEN_MS = 180_000;
const NICHT_GEFUNDEN = 503;

const ARTEN: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

/** Der Server mit umschaltbarem Ordner; Unbekanntes ergibt die Startseite mit 200 (wie Cloudflare). */
class Seitenserver {
  ordner: string;
  offen = true;
  private readonly server: Server;

  constructor(ordner: string) {
    this.ordner = ordner;
    this.server = createServer((anfrage, antwort) => {
      if (!this.offen) {
        antwort.destroy();
        return;
      }
      const pfad = decodeURIComponent(new URL(anfrage.url ?? "/", "http://x").pathname);
      const datei = [pfad, join(pfad, "index.html"), "/index.html"]
        .map((p) => join(resolve(this.ordner), p))
        .find((p) => existsSync(p) && statSync(p).isFile());
      if (!datei) {
        antwort.writeHead(NICHT_GEFUNDEN).end();
        return;
      }
      antwort.writeHead(200, {
        "content-type": ARTEN[extname(datei)] ?? "application/octet-stream",
        "cache-control": "no-cache",
      });
      antwort.end(readFileSync(datei));
    });
  }
  hoere(): Promise<void> {
    return new Promise((fertig) => this.server.listen(PORT, fertig));
  }
  schliesse(): Promise<void> {
    return new Promise((fertig) => {
      this.server.closeAllConnections();
      this.server.close(() => fertig());
    });
  }
}

/** Version einer gebauten App (aus ihrem Paketverzeichnis, altem oder neuem Namen). */
function paketversion(ordner: string): string {
  const pfad = ["paketverzeichnis.json", "paket.json"]
    .map((n) => join(ordner, "abenteuer", n))
    .find((p) => existsSync(p));
  if (!pfad) throw new Error(`kein Spielpaket in ${ordner}`);
  return (JSON.parse(readFileSync(pfad, "utf8")) as { version: string }).version;
}

/** Vor Mr. Patel im Park von Maple Falls: Der Aktionsknopf beginnt ein Gespräch. */
const VOR_PATEL = {
  karte: "mapleFalls.park",
  ...feldDarunter("maple-falls-park", "kiosk"),
  richtung: "oben" as const,
};

const pakete = (seite: Page) =>
  seite.evaluate(async () =>
    (await caches.keys())
      .filter((n) => /^abenteuer-\d/.test(n))
      .map((n) => n.replace("abenteuer-", "")),
  );
const welt = (seite: Page) => seite.locator(".abenteuer-welt canvas");
const hinweis = (seite: Page) => seite.locator(".update-hinweis");
const einstieg = ({ abenteuer }: Awaited<ReturnType<typeof liesSpeicherImBrowser>>) => {
  const a = abenteuer as { handlung: { akt: number }; position: { karte: string } } | null;
  return { akt: a?.handlung.akt, karte: a?.position.karte };
};

/**
 * Ein Gerät, das die App schon kennt: Der Service Worker führt die Seite. Beim allerersten Besuch
 * sicherte 0.4.8 das Programm des Spiels oft nicht (Fehler, behoben in 0.4.25, paket/spielcode.ts).
 */
async function gewoehnlicherBesuch(seite: Page): Promise<void> {
  await starteImBrowser(seite, { weitermachen: true });
  await seite.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await seite.reload();
  await expect
    .poll(() => seite.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);
}

/** Das Startbild liegt über der Startkarte, bis man es wegtippt. */
async function schliesseStartbild(seite: Page): Promise<void> {
  const bild = seite.getByTestId("abenteuer-startbild");
  await bild.waitFor({ state: "visible", timeout: 8000 }).catch(() => undefined);
  for (let i = 0; i < 5 && (await bild.isVisible()); i++) {
    await bild.click({ timeout: 3000 }).catch(() => undefined);
    await seite.waitForTimeout(600);
  }
}

/** Der Service Worker der Seite ist fertig und hat das Programm des Spiels gesichert. */
async function wartetAufBaustein(seite: Page): Promise<void> {
  await seite.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await expect
    .poll(
      () =>
        seite.evaluate(async () => {
          for (const n of await caches.keys())
            for (const a of await (await caches.open(n)).keys())
              if (/assets\/abenteuer-[^/]*\.js/.test(a.url)) return true;
          return false;
        }),
      { timeout: LADEN_MS },
    )
    .toBe(true);
}

let server: Seitenserver;
const neueAlteDatei = join(NEU, "abenteuer", "paket.json");

const chromium = process.env.CHROMIUM_PFAD;
test.use({
  baseURL: `http://localhost:${PORT}`,
  viewport: { width: 390, height: 844 },
  launchOptions: chromium ? { executablePath: chromium } : {},
});

test.beforeEach(async () => {
  test.skip(!ALT, "nur mit UMSTIEG_ALT");
  test.setTimeout(PROBE_MS);
  if (MIT_ALTER_DATEI) copyFileSync(join(NEU, "abenteuer", "paketverzeichnis.json"), neueAlteDatei);
  server = new Seitenserver(ALT);
  await server.hoere();
});
test.afterEach(async () => {
  if (!ALT) return;
  if (MIT_ALTER_DATEI) rmSync(neueAlteDatei, { force: true });
  await server.schliesse();
});

for (const datei of STAENDE)
  for (const fall of ["mit Netz", "Update ohne Netz", "Update im Gespräch"] as const)
    test(`Umstieg ${datei.split("/").pop() ?? datei}, ${fall}`, async ({ page }) => {
      const fehler: string[] = [];
      page.on("pageerror", (e) => fehler.push(e.message));
      const erspielt = standAus(ladeSpieldaten(), datei);
      const stand = fall === "Update im Gespräch" ? { ...erspielt, position: VOR_PATEL } : erspielt;
      await gewoehnlicherBesuch(page);
      await starteMitStand(page, stand);
      await wartetAufBaustein(page);
      const vorher = einstieg(await page.evaluate(liesSpeicherImBrowser));
      expect(await pakete(page)).toEqual([paketversion(ALT)]);

      // Veröffentlicht: Die alte App läuft weiter, mit ihrem eigenen Paket.
      server.ordner = NEU;
      await page.reload();
      await expect(welt(page)).toBeVisible({ timeout: 60_000 });
      await page.waitForTimeout(6000);
      expect(await pakete(page), "Paket der alten App vor dem Update").toEqual([paketversion(ALT)]);
      await expect(hinweis(page)).toContainText("Neue Version", { timeout: LADEN_MS });

      if (fall === "Update im Gespräch") {
        await page.getByTestId("abenteuer-aktion").click({ timeout: 30_000 });
        await expect(page.getByTestId("abenteuer-dialog")).toBeVisible({ timeout: 20_000 });
      }
      if (fall === "Update ohne Netz") server.offen = false;
      await hinweis(page).getByRole("button").click();
      await expect(hinweis(page)).toHaveCount(0, { timeout: 60_000 });
      await expect(welt(page)).toBeVisible({ timeout: LADEN_MS });
      if (fall === "Update ohne Netz") {
        expect(await pakete(page), "ohne Netz bleibt das alte Paket").toEqual([paketversion(ALT)]);
        server.offen = true;
        await page.reload();
        await expect(welt(page)).toBeVisible({ timeout: LADEN_MS });
      }
      // Nach dem Update: neues Paket, gleicher Ort und Akt, keine Ausnahme.
      await expect.poll(() => pakete(page), { timeout: LADEN_MS }).toEqual([paketversion(NEU)]);
      expect(einstieg(await page.evaluate(liesSpeicherImBrowser))).toEqual(vorher);
      await page.waitForTimeout(3000);
      expect(fehler).toEqual([]);
      console.log(`UMSTIEG ${datei.split("/").pop() ?? ""} ${fall}: ${JSON.stringify(vorher)} ok`);
    });

test("Alte App ohne geladenes Spiel: was sie zeigt", async ({ page }) => {
  await gewoehnlicherBesuch(page);
  server.ordner = NEU;
  await page.reload();
  await page.goto("/app/#abenteuer");
  const karte = page.getByTestId("abenteuer-start");
  await schliesseStartbild(page);
  await expect(karte).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(4000);
  console.log(`OHNE SPIEL vor dem Laden: ${(await karte.innerText()).replace(/\n+/g, " | ")}`);
  await page.getByTestId("abenteuer-laden").click();
  await page.waitForTimeout(20_000);
  console.log(
    `OHNE SPIEL nach dem Laden: ${(await page.locator("body").innerText()).replace(/\n+/g, " | ").slice(0, 700)}`,
  );
  // Festgehalten für 0.4.8 und 0.4.26: allgemeine Meldung, der Update-Hinweis steht daneben.
  await expect(karte).toContainText("Das Spiel konnte nicht geladen werden. Bitte noch einmal");
  await expect(hinweis(page)).toBeVisible({ timeout: LADEN_MS });
  await hinweis(page).getByRole("button").click();
  await expect(hinweis(page)).toHaveCount(0, { timeout: 60_000 });
  await page.goto("/app/#abenteuer");
  await schliesseStartbild(page);
  await page.getByTestId("abenteuer-laden").click();
  await expect(page.getByTestId("abenteuer-spielen")).toBeVisible({ timeout: LADEN_MS });
  expect(await pakete(page)).toEqual([paketversion(NEU)]);
});
