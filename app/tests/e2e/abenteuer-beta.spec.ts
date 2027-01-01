/**
 * Beta-Hinweis und „Problem melden“ im Schach-Abenteuer (Wunsch des Autors, 18.12.2026, B26):
 * - Das Fenster „Frühe Beta“ erscheint beim ersten Start einer Version, nach „Verstanden“ nicht
 *   wieder, auch nicht nach Neuladen.
 * - „Problem melden“ im Fenster und im Spielmenü öffnet das Meldeformular der App.
 * Automatische Tests sehen das Fenster sonst nicht (navigator.webdriver); dieser Test schaltet es
 * mit dem Testschalter aus Betahinweis.tsx ein.
 */
import { expect, test, type Page } from "@playwright/test";

/** Wie TESTSCHALTER_BETAHINWEIS in anbindung/betahinweisregel.ts (die Tests binden die App nicht ein). */
const TESTSCHALTER = "__abenteuerBetahinweis";

/** Öffnet das Spiel und tippt das Startbild weg, falls es läuft. */
async function oeffneSpiel(seite: Page): Promise<void> {
  await seite.goto("/app/#abenteuer");
  await expect(seite.getByTestId("abenteuer")).toBeVisible({ timeout: 30000 });
  const startbild = seite.getByTestId("abenteuer-startbild");
  if (await startbild.isVisible().catch(() => false)) await startbild.click();
  await expect(startbild).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  await page.context().addInitScript((name) => Reflect.set(window, name, true), TESTSCHALTER);
});

test("Frühe Beta: einmal je Version, nach Verstanden auch nach Neuladen nicht wieder", async ({
  page,
}) => {
  await oeffneSpiel(page);
  const fenster = page.getByTestId("abenteuer-betahinweis");
  await expect(fenster).toBeVisible();
  await expect(fenster).toContainText("frühe Beta");
  await page.getByTestId("abenteuer-beta-verstanden").click();
  await expect(fenster).toHaveCount(0);
  await page.reload();
  await oeffneSpiel(page);
  await expect(page.getByTestId("abenteuer-menueknopf")).toBeVisible();
  await expect(fenster).toHaveCount(0);
});

test("Problem melden: aus dem Beta-Fenster und aus dem Spielmenü zum Meldeformular", async ({
  page,
}) => {
  await oeffneSpiel(page);
  await page.getByTestId("abenteuer-beta-melden").click();
  const melden = page.getByTestId("abenteuer-meldefenster");
  await expect(melden.getByTestId("meldeformular")).toBeVisible();
  await melden.getByRole("button", { name: "Abbrechen" }).click();
  await expect(melden).toHaveCount(0);
  await page.getByTestId("abenteuer-menueknopf").click();
  await page.getByTestId("abenteuer-menue-hilfe").click();
  await page.getByTestId("abenteuer-menue-melden").click();
  await expect(melden.getByTestId("meldeformular")).toBeVisible();
});
