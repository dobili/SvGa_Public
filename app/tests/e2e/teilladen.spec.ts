/**
 * Nachgeladene Teile der App (24.12.2026): Kommt eine Datei nicht an, holt die App sie einmal
 * erneut; danach steht eine Seite mit „Neu laden“, und „Zurück“ setzt den Fehler zurück. Vorher
 * blieb die Fehlerseite, bis man die App ganz schloss.
 * Safari merkt sich einen gescheiterten Import bis zum Neuladen (WebKit-Lauf 24.12.2026); dort muss
 * „Neu laden“ hinausführen. Der Service Worker ist gesperrt, damit Playwright die Datei abbricht.
 */
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";

test.use({ serviceWorkers: "block" });

/** Der nachgeladene Bildschirm des Spiels. */
const TEIL = /\/assets\/AbenteuerAnsicht-[^/]+\.js$/;

/** Bricht den Teil ab, solange `gesperrt` gilt. */
async function sperreTeil(page: Page): Promise<{ gesperrt: boolean }> {
  const sperre = { gesperrt: true };
  await page.route(TEIL, (weg) => (sperre.gesperrt ? weg.abort() : weg.continue()));
  return sperre;
}

const oeffneSpiel = (page: Page) =>
  page.evaluate(() => {
    window.location.hash = "";
    window.location.hash = "#abenteuer";
  });

/** „Neu laden“ auf der Fehlerseite, den neuen Start abwarten und das Spiel öffnen. */
async function ladeNeuUndOeffne(page: Page): Promise<void> {
  const geladen = page.waitForEvent("load");
  await page.getByTestId("absturzseite").getByRole("button", { name: "Neu laden" }).click();
  await geladen;
  await expect(page.locator("#startproblem")).toHaveCount(0);
  await oeffneSpiel(page);
}

test("Teil fehlt kurz: Die App holt ihn von selbst erneut", async ({ page, browserName }) => {
  await starteImBrowser(page);
  const sperre = await sperreTeil(page);
  page.once("requestfailed", () => setTimeout(() => (sperre.gesperrt = false), 100));
  await oeffneSpiel(page);
  const spiel = page.getByTestId("abenteuer-start");
  const seite = page.getByTestId("absturzseite");
  await expect(spiel.or(seite)).toBeVisible({ timeout: 15000 });
  console.log(
    `${browserName}: ${(await spiel.isVisible()) ? "zweiter Versuch half" : "Fehlerseite"}`,
  );
  if (browserName === "chromium") await expect(spiel).toBeVisible();
  if (await seite.isVisible()) await ladeNeuUndOeffne(page);
  await expect(spiel).toBeVisible({ timeout: 15000 });
});

test("Teil fehlt länger: Seite mit „Neu laden“, „Zurück“ gibt einen neuen Versuch", async ({
  page,
  browserName,
}) => {
  await starteImBrowser(page);
  const sperre = await sperreTeil(page);
  await oeffneSpiel(page);
  const seite = page.getByTestId("absturzseite");
  await expect(
    seite.getByRole("heading", { name: "Ein Teil der App ließ sich nicht laden." }),
  ).toBeVisible({ timeout: 15000 });
  await expect(seite.getByRole("button").first()).toHaveText("Neu laden");
  sperre.gesperrt = false;
  const spiel = page.getByTestId("abenteuer-start");
  await seite.getByRole("button", { name: "Zurück" }).click();
  if (browserName === "chromium") {
    await oeffneSpiel(page);
    await expect(spiel).toBeVisible({ timeout: 15000 });
    return;
  }
  // Safari merkt sich den Fehlschlag (WebKit-Lauf 24.12.2026): „Neu laden“ führt hinaus.
  await oeffneSpiel(page);
  await expect(seite).toBeVisible({ timeout: 15000 });
  await ladeNeuUndOeffne(page);
  await expect(spiel).toBeVisible({ timeout: 15000 });
});
