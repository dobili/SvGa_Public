/**
 * Neue Fassung des Spiels lädt nicht: Mit der vorhandenen geht es weiter, später lädt die neue
 * (23.12.2026). Der Service Worker ist aus, damit die Sperre jeden Abruf trifft, und das Profil
 * liegt auf der Platte wie auf einem echten Gerät: In Playwrights flüchtigem Profil verliert WebKit
 * ohne Service Worker den Cache-Speicher beim Neuladen (gemessen in CI, Lauf 51398761122: mit
 * dauerhaftem Profil oder mit Service Worker bleibt er), das Paket wäre dann weg.
 */
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test as grundtest } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { PAKET_FRIST_MS } from "./abenteuer-paket";

/** Wie der gewöhnliche Test, aber mit einem Profil auf der Platte. */
const test = grundtest.extend({
  context: async (
    {
      playwright,
      browserName,
      launchOptions,
      baseURL,
      deviceScaleFactor,
      hasTouch,
      isMobile,
      userAgent,
      viewport,
    },
    nutze,
  ) => {
    const profil = mkdtempSync(join(tmpdir(), "svga-profil-"));
    const kontext = await playwright[browserName].launchPersistentContext(profil, {
      ...launchOptions,
      baseURL,
      deviceScaleFactor,
      hasTouch,
      isMobile,
      userAgent,
      viewport,
      serviceWorkers: "block",
    });
    await nutze(kontext);
    await kontext.close();
    rmSync(profil, { recursive: true, force: true });
  },
});

interface Verzeichnis {
  readonly dateien: readonly { readonly pfad: string }[];
}

test("Neue Fassung lädt nicht: mit der vorhandenen weiterspielen, später lädt die neue", async ({
  page,
}) => {
  await starteMitStand(page, GRUNDSTAND);
  const antwort = await page.request.get("/abenteuer/paketverzeichnis.json");
  const verzeichnis = (await antwort.json()) as Verzeichnis;
  // Die neue Fassung hat eine Datei mehr; sie kommt zuerst nicht an.
  const inhalt = "neu";
  const sha256 = createHash("sha256").update(inhalt).digest("hex");
  const neu = { pfad: "texte/probe.txt", bytes: 3, sha256, gruppe: "texte", staffel: 1 };
  const dateien = [...verzeichnis.dateien, neu];
  await page.route("**/abenteuer/paketverzeichnis.json", (weg) =>
    weg.fulfill({ json: { ...verzeichnis, version: "neue-fassung", dateien } }),
  );
  let gesperrt = true;
  await page.route("**/abenteuer/texte/probe.txt", (weg) =>
    gesperrt ? weg.abort("connectionfailed") : weg.fulfill({ body: inhalt }),
  );
  const fassungen = () =>
    page.evaluate(async () => (await caches.keys()).filter((n) => n.startsWith("abenteuer-")));
  const welt = page.locator(".abenteuer-welt canvas");

  await page.reload();
  await expect(page.getByTestId("abenteuer-laden")).toHaveText("Erneut versuchen", {
    timeout: PAKET_FRIST_MS,
  });
  await page.getByTestId("abenteuer-bisherige").click();
  await expect(welt).toBeVisible({ timeout: 40_000 });

  gesperrt = false;
  await page.reload();
  await expect(welt).toBeVisible({ timeout: PAKET_FRIST_MS });
  expect(await fassungen()).toEqual(["abenteuer-neue-fassung"]);
});
