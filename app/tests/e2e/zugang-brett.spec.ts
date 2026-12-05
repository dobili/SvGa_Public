/**
 * Brett mit Tastatur und Bildschirmleser (Prüfung rv2, 12/2026): ein Tabstopp statt 64,
 * Pfeiltasten wechseln das Feld in Richtung des Bildschirms (auch gedreht), Eingabetaste zieht,
 * und eine Live-Region sagt jeden Zug an, auch den des Bots („Schwarz: e5“).
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneAbbildung, starteImBrowser } from "./hilfen";
import { oeffneSpielen, spieleFenGegenStufe } from "./spielenhilfen";

const ENGINE_FRIST = 60_000;
const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Wie viele Felder Tab erreicht, und welches fokussiert ist. */
async function tabstopps(seite: Page, bereich: string): Promise<number> {
  return seite
    .locator(`${bereich} .brett-tasten button`)
    .evaluateAll((knoepfe) => knoepfe.filter((k) => (k as HTMLElement).tabIndex >= 0).length);
}

function feldImFokus(seite: Page): Promise<string | null> {
  return seite.evaluate(() => document.activeElement?.getAttribute("data-feld") ?? null);
}

test("Partie: ein Tabstopp, Pfeiltasten, Eingabetaste zieht, Ansage des Gegenzugs", async ({
  page,
}) => {
  await starteImBrowser(page);
  await oeffneSpielen(page);
  await spieleFenGegenStufe(page, GRUNDSTELLUNG, 1);
  const e2 = page.getByRole("button", { name: /^e2, Bauer/ });
  await expect(e2).toBeVisible({ timeout: ENGINE_FRIST });
  expect(await tabstopps(page, ".bildschirm-partie")).toBe(1);
  await e2.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowUp");
  expect(await feldImFokus(page)).toBe("e3");
  await page.keyboard.press("ArrowUp");
  expect(await feldImFokus(page)).toBe("e4");
  await page.keyboard.press("Enter");
  const ansage = page.getByTestId("zugansage");
  await expect(ansage).toHaveText(/^Schwarz: /, { timeout: ENGINE_FRIST });
  await expect(page.getByRole("button", { name: /^e4, Bauer \(Weiß\)/ })).toBeVisible();
  expect(await tabstopps(page, ".bildschirm-partie")).toBe(1);
});

test("Abbildung gedreht: Pfeil nach oben geht Richtung erste Reihe", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneAbbildung(page, "1.26", "1.26");
  await page.getByRole("button", { name: "Brett drehen" }).click();
  const bereich = ".bildschirm-abbildung .brettbereich";
  expect(await tabstopps(page, bereich)).toBe(1);
  await page.locator(`${bereich} [data-feld="e4"]`).focus();
  await page.keyboard.press("ArrowUp");
  expect(await feldImFokus(page)).toBe("e3");
  await page.keyboard.press("ArrowRight");
  expect(await feldImFokus(page)).toBe("d3");
});
