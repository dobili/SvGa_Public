/**
 * Fokus in Dialogen und Rückfragen (Prüfung rv2, 12/2026): Der Maia-Hinweis ist benannt, nimmt
 * den Fokus, hält Tab bei sich und gibt den Fokus beim Schließen zurück; Rückfragen wie „Alle
 * Daten löschen?“ setzen den Fokus auf „Abbrechen“ und danach zurück auf den Knopf, der sie
 * geöffnet hat (bausteine/useRueckfrage.ts). Vorher landete der Fokus jeweils auf der Seite.
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneEinstellungsseite, starteImBrowser } from "./hilfen";
import { oeffneSpielen, oeffneSpielseite } from "./spielenhilfen";

/** Liegt der Fokus in einem Dialog mit diesem Testkennzeichen? */
function fokusIn(seite: Page, testid: string): Promise<boolean> {
  return seite.evaluate(
    (kennung) =>
      document.querySelector(`[data-testid="${kennung}"]`)?.contains(document.activeElement) ??
      false,
    testid,
  );
}

test("Maia-Hinweis: Name, Fokus auf „Weiter“, Tab bleibt drin, Esc schließt, Fokus kehrt zurück", async ({
  page,
}) => {
  await starteImBrowser(page, { maiaHinweis: true });
  await oeffneSpielen(page);
  await oeffneSpielseite(page, "gegner");
  const gitter = page.getByRole("radiogroup", { name: "Vorgefertigter Gegner" });
  const bot = gitter.getByRole("radio", { checked: false }).first();
  await bot.click();
  const hinweis = page.getByRole("dialog", { name: "Bots, die wie Menschen spielen" });
  await expect(hinweis).toBeVisible();
  await expect(hinweis.getByRole("button", { name: "Weiter" })).toBeFocused();
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press("Tab");
    expect(await fokusIn(page, "maia-hinweis"), `Tab ${i + 1}`).toBe(true);
  }
  await page.keyboard.press("Shift+Tab");
  expect(await fokusIn(page, "maia-hinweis")).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("maia-hinweis")).toHaveCount(0);
  await expect(page.locator("body")).not.toBeFocused();
  const fokusName = await page.evaluate(() => document.activeElement?.getAttribute("role"));
  expect(fokusName).toBe("radio");
});

test("Daten löschen: Rückfrage mit Fokus auf „Abbrechen“, danach zurück auf den Knopf", async ({
  page,
}) => {
  await starteImBrowser(page);
  await oeffneEinstellungsseite(page, "Deine Daten");
  const knopf = page.getByRole("button", { name: "Alle Daten dieser App löschen" });
  await knopf.focus();
  await page.keyboard.press("Enter");
  const frage = page.getByRole("alertdialog", { name: "Alle Daten dieser App löschen" });
  await expect(frage.getByRole("button", { name: "Abbrechen" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(frage).toHaveCount(0);
  await expect(knopf).toBeFocused();
});

test("Abbildungen abhaken: Fokus auf „Abbrechen“ und zurück auf den richtigen Knopf", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page.getByRole("button", { name: /Mittelspielstrategie/ }).click();
  await expect(page.getByRole("heading", { name: "Kapitel 6" })).toBeVisible();
  const zuruecksetzen = page.getByRole("button", { name: "Alle zurücksetzen", exact: true });
  await zuruecksetzen.click();
  const frage = page.getByRole("alertdialog", { name: "Alle zurücksetzen" });
  await expect(frage.getByRole("button", { name: "Abbrechen" })).toBeFocused();
  await frage.getByRole("button", { name: "Abbrechen" }).press("Enter");
  await expect(zuruecksetzen).toBeFocused();
});
