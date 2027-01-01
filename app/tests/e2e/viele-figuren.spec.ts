/**
 * Stellungen mit mehr Figuren, als in einer Partie entstehen können (Wunsch des Autors, 1.1.2027):
 * Partie gegen die Engine mit Hinweis, Auswertung danach, und dasselbe ohne Netz.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser, warteAufOffline } from "./hilfen";
import { oeffneSpielen, spieleFenGegenStufe } from "./spielenhilfen";

/** Acht schwarze Damen neben sechs Bauern. */
const DAMEN = "qqqqkqqq/qpppqppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1";
const ENGINE_FRIST = 30_000;

/** Ein eigener Zug, die Antwort der Engine, aufgeben, Auswertung. */
async function spieleUndWerteAus(seite: Page): Promise<void> {
  await seite.getByRole("button", { name: /^e2, Bauer/ }).click();
  await seite.getByRole("button", { name: "e4", exact: true }).click();
  await expect(seite.getByTestId("partiezuege").getByRole("button")).toHaveCount(2, {
    timeout: ENGINE_FRIST,
  });
  await seite.getByRole("button", { name: "Aufgeben" }).click();
  await seite.getByRole("button", { name: "Ja, aufgeben" }).click();
  await expect(seite.getByTestId("ergebniskopf-genauigkeit")).toContainText("genau", {
    timeout: ENGINE_FRIST,
  });
}

test("Acht Damen gegen die Engine: Hinweis, Antwort, Auswertung, auch ohne Netz", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await starteImBrowser(page);
  await warteAufOffline(page);
  await oeffneSpielen(page);
  await spieleFenGegenStufe(page, DAMEN, 5, async () => {
    await expect(page.getByTestId("ersatzhinweis")).toContainText("stimmt deshalb nur ungefähr");
    const pruefung = await new AxeBuilder({ page }).include('[data-testid="spielen"]').analyze();
    expect(pruefung.violations).toEqual([]);
    await page.screenshot({ path: "test-results/bilder/viele-figuren.png" });
    // Zu zweit rechnet keine Engine: kein Hinweis.
    const mensch = page.getByRole("switch", { name: /^Mensch/ });
    await mensch.setChecked(true);
    await expect(page.getByTestId("ersatzhinweis")).toHaveCount(0);
    await mensch.setChecked(false);
    // Der Hinweis lädt die zweite Engine gleich; erst danach ist das Netz weg.
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
  });
  await spieleUndWerteAus(page);
});
