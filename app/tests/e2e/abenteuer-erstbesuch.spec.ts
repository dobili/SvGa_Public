/**
 * Allererster Besuch, dann ohne Netz (Befund 23.12.2026): Das Spiel meldete „vollständig“, obwohl
 * sein Programm fehlte (der Service Worker war noch nicht bereit, als die Seite darum bat); offline
 * kam nach „Spielen“ nur eine Fehlermeldung. Anders als abenteuer-offline.spec.ts wartet dieser
 * Test vor dem Laden nicht auf „Offline bereit“, sonst zeigt sich der Fehler nicht.
 */
import { expect, test, type Page } from "@playwright/test";
import { VARIANTENENGINE_SPEICHER } from "../../src/sw/variantenfassungen";
import { PAKET_FRIST_MS, ohneMaiaImHintergrund, startbildWeg } from "./abenteuer-paket";
import { starteImBrowser } from "./hilfen";
import { netzGesperrtFuerWorker, sperreNetz } from "./offlinehilfen";

test.skip(({ browserName }) => browserName !== "chromium", "sperrt den Service Worker nur dort");

/** Lädt das Spiel in einem frischen Browser, ohne auf die App zu warten. */
async function ladeSpiel(page: Page): Promise<void> {
  test.info().setTimeout(test.info().timeout + PAKET_FRIST_MS);
  await starteImBrowser(page);
  await page.goto("/app/#abenteuer");
  await ohneMaiaImHintergrund(page, { mitHauptmenue: true });
  const laden = page.getByTestId("abenteuer-laden");
  await startbildWeg(page, laden);
  await laden.click();
  await expect(page.getByTestId("abenteuer-spielen")).toBeVisible({ timeout: PAKET_FRIST_MS });
}

/** Tippt „Spielen“ und wartet auf die Welt. */
async function spiele(page: Page): Promise<void> {
  const spielen = page.getByTestId("abenteuer-spielen");
  await startbildWeg(page, spielen);
  await spielen.click();
  await expect(page.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 40_000 });
}

test("Erster Besuch: „vollständig“ heißt, das Spiel startet nach dem Neuladen ohne Netz", async ({
  page,
}) => {
  await ladeSpiel(page);
  const stand = () => page.evaluate(() => document.documentElement.dataset.abenteuerTon ?? "");
  await expect.poll(stand, { timeout: PAKET_FRIST_MS }).toBe("vollstaendig");
  const engine = (name: string) =>
    page.evaluate(async (n) => (await (await caches.open(n)).keys()).length, name);
  expect(await engine(VARIANTENENGINE_SPEICHER)).toBe(2);
  await sperreNetz(page.context());
  expect(await netzGesperrtFuerWorker(page)).toBe(true);
  await page.reload();
  await page.goto("/app/#abenteuer");
  await spiele(page);
});

test("Erster Besuch: Netz weg, sobald „Spielen“ dasteht; das Spiel startet trotzdem", async ({
  page,
}) => {
  await ladeSpiel(page);
  await sperreNetz(page.context());
  await spiele(page);
});
