/**
 * Allererster Besuch der App, dann ohne Netz und ohne Neuladen (Befund
 * 23.12.2026): Bildschirme, die noch nicht offen waren, brachen ab („Hier ist etwas
 * schiefgegangen“), obwohl alles auf dem Gerät lag; der Service Worker steuerte die Seite nicht.
 */
import { expect, test } from "@playwright/test";
import { starteImBrowser } from "./hilfen";
import { sperreNetz } from "./offlinehilfen";

test.skip(({ browserName }) => browserName !== "chromium", "sperrt den Service Worker nur dort");

test("Erster Besuch: Danach gehen ungeöffnete Bildschirme ohne Netz und ohne Neuladen", async ({
  page,
}) => {
  await starteImBrowser(page);
  // Beim ersten Besuch übernimmt der Service Worker die Seite ohne Neuladen (sw.ts, clients.claim).
  const gesteuert = () => page.evaluate(() => navigator.serviceWorker.controller !== null);
  await expect.poll(gesteuert, { timeout: 60_000 }).toBe(true);
  await sperreNetz(page.context());
  for (const name of ["Training", "Spielen", "Nachschlagen"]) {
    await page.getByRole("button", { name, exact: true }).first().click();
    await expect(page.getByRole("heading", { name, exact: true }).first()).toBeVisible();
  }
  await expect(page.getByText("Hier ist etwas schiefgegangen")).toHaveCount(0);
});
