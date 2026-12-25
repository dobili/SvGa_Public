/**
 * Eine Stellung an Freunde schicken (Auftrag 25.12.2026): Der Knopf an der eigenen Stellung teilt
 * einen Link, der Link öffnet beim Freund genau diese Stellung und führt in eine Partie gegen einen
 * Bot. Ein kaputter Link sagt, dass er ungültig ist.
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffnePartie } from "./auswertungpartie";
import { ladeMitSprung, starteImBrowser } from "./hilfen";

/** Sprung zu einem Bauernendspiel mit Schwarz am Zug. */
const SPRUNG = "#stellung-4k3/4p3/8/8/8/8/8/4K3_b_-_-_0_1";

/** Das Teilen-Menü des Geräts als Attrappe: Sie merkt sich, was geteilt wurde. */
async function mitTeilmenue(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const fenster = window as unknown as { geteilt: ShareData[] };
    fenster.geteilt = [];
    Object.defineProperty(navigator, "share", {
      value: (daten: ShareData) => {
        fenster.geteilt.push(daten);
        return Promise.resolve();
      },
      configurable: true,
    });
  });
}

const geteilt = (page: Page) =>
  page.evaluate(() => (window as unknown as { geteilt: ShareData[] }).geteilt);

test("Stellung teilen und als Freund annehmen", async ({ page }) => {
  await starteImBrowser(page);
  await mitTeilmenue(page);
  await ladeMitSprung(page, `/app/${SPRUNG}`);
  const ansicht = page.getByTestId("stellungsherausforderung");
  await expect(ansicht.getByText("Du spielst Schwarz und bist am Zug.")).toBeVisible();
  await page.screenshot({ path: "test-results/bilder/stellung-einladung.png" });
  await ansicht.getByRole("button", { name: "Gegen einen Bot spielen" }).click();
  // „Spielen“ mit derselben Stellung; dort lässt sie sich weitergeben.
  const spielen = page.getByTestId("spielen");
  await spielen.getByRole("button", { name: "Freunde herausfordern" }).click();
  expect(await geteilt(page)).toEqual([
    {
      text: "Kannst du das gewinnen oder halten? Spiel hier mit Schwarz weiter.",
      url: `https://schach-von-grund-auf.com/app/${SPRUNG}`,
    },
  ]);
  await page.screenshot({ path: "test-results/bilder/stellung-spielen.png" });
  await spielen.getByRole("button", { name: /^Spielen/ }).click();
  await expect(page.getByTestId("partie")).toBeVisible();
});

test("kaputter Link: Hinweis statt Brett, aus der Grundstellung kein Knopf", async ({ page }) => {
  await starteImBrowser(page);
  await ladeMitSprung(page, "/app/#stellung-8/8/8/8/8/8/8/4K3_w_-_-_0_1");
  const ansicht = page.getByTestId("stellungsherausforderung");
  await expect(ansicht).toContainText("Dieser Link ist ungültig oder unvollständig.");
  await expect(ansicht.locator(".brett")).toHaveCount(0);
  await ladeMitSprung(page, "/app/#spielen");
  await expect(page.getByTestId("spielen")).toBeVisible();
  await expect(page.getByRole("button", { name: "Freunde herausfordern" })).toHaveCount(0);
});

test("beendete Partie: die gezeigte Stellung geht in den Link, das Matt am Ende nicht", async ({
  page,
}) => {
  await starteImBrowser(page);
  await mitTeilmenue(page);
  await oeffnePartie(page, "hell");
  const blatt = page.getByTestId("partiegabel");
  const knopf = blatt.getByRole("button", { name: "Freunde herausfordern" });
  await page.getByTestId("gabelschalter").first().click();
  await expect(blatt).toBeVisible();
  await expect(knopf).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: /^1\. e4/ })
    .first()
    .click();
  await page.getByTestId("gabelschalter").first().click();
  await knopf.click();
  expect((await geteilt(page)).map((g) => g.url)).toEqual([
    expect.stringMatching(/#stellung-rnbqkbnr\/pppppppp\/8\/8\/4P3\/8\/PPPP1PPP\/RNBQKBNR_b_KQkq_/),
  ]);
});
