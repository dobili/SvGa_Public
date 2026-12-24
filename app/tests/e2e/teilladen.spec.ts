/**
 * Nachgeladene Teile der App (24.12.2026): Kommt eine Datei nicht an, holt die App sie einmal
 * erneut; danach steht eine Seite mit „Neu laden“, und „Zurück“ setzt den Fehler zurück. Vorher
 * blieb die Fehlerseite, bis man die App ganz schloss.
 * In WebKit wichtig: Safari merkt sich einen gescheiterten Import, sogar über das Neuladen hinweg;
 * erst das Auffrischen in app/teilladen.ts hilft. Der Service Worker ist gesperrt, damit Playwright
 * die Datei abbrechen kann.
 */
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";

test.use({ serviceWorkers: "block" });

/** Der nachgeladene Bildschirm des Spiels. */
const TEIL = /\/assets\/AbenteuerAnsicht-[^/]+\.js$/;
/** So kurz fehlt die Datei im ersten Test (ms): kürzer als die Pause vor dem zweiten Versuch. */
const KURZ_MS = 100;
const LADEN_MS = 15_000;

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

/** Öffnet das Spiel mit gesperrtem Teil, bis die Fehlerseite steht, und gibt ihn dann frei. */
async function bisZurFehlerseite(page: Page) {
  await starteImBrowser(page);
  const sperre = await sperreTeil(page);
  await oeffneSpiel(page);
  const seite = page.getByTestId("absturzseite");
  await expect(
    seite.getByRole("heading", { name: "Ein Teil der App ließ sich nicht laden." }),
  ).toBeVisible({ timeout: LADEN_MS });
  await expect(seite.getByRole("button").first()).toHaveText("Neu laden");
  sperre.gesperrt = false;
  return seite;
}

test("Teil fehlt kurz: Die App holt ihn von selbst erneut", async ({ page }) => {
  await starteImBrowser(page);
  const sperre = await sperreTeil(page);
  page.once("requestfailed", () => setTimeout(() => (sperre.gesperrt = false), KURZ_MS));
  await oeffneSpiel(page);
  await expect(page.getByTestId("abenteuer-start")).toBeVisible({ timeout: LADEN_MS });
  await expect(page.getByTestId("absturzseite")).toHaveCount(0);
});

test("Teil fehlt länger: „Zurück“ und erneutes Öffnen geben einen neuen Versuch", async ({
  page,
}) => {
  const seite = await bisZurFehlerseite(page);
  await seite.getByRole("button", { name: "Zurück" }).click();
  await oeffneSpiel(page);
  await expect(page.getByTestId("abenteuer-start")).toBeVisible({ timeout: LADEN_MS });
});

test("Teil fehlt länger: „Neu laden“ führt wieder hinein", async ({ page }) => {
  const seite = await bisZurFehlerseite(page);
  const geladen = page.waitForEvent("load");
  await seite.getByRole("button", { name: "Neu laden" }).click();
  await geladen;
  await expect(page.locator("#startproblem")).toHaveCount(0);
  await oeffneSpiel(page);
  await expect(page.getByTestId("abenteuer-start")).toBeVisible({ timeout: LADEN_MS });
});
