/**
 * Die eigene Spielseite Chessfare (Bau mit APP_FASSUNG=spiel, `npm run build:chessfare`, Wunsch
 * des Autors 3.12.2026, docs/spiel/CHESSFARE_WEB.md): / zeigt die Spielseite mit „Spielen“,
 * Impressum und Datenschutz, /app/ beginnt ohne Parameter gleich im Schach-Abenteuer, das Manifest
 * heißt Chessfare. Läuft nur gegen diesen Bau (CHESSFARE_BAU=1); CI baut die Buch-App, dort wird
 * die Datei übersprungen.
 * Ohne starteImBrowser (hilfen.ts): Der geht über die Startseite des Buches, die es hier nicht gibt.
 */
import { expect, test, type Page } from "@playwright/test";

test.skip(process.env.CHESSFARE_BAU !== "1", "nur gegen den Bau mit APP_FASSUNG=spiel");

const leiste = (seite: Page) => seite.getByRole("navigation", { name: "Hauptbereiche" });

test("Wurzel: Spielseite Chessfare mit Spielen, Impressum und Datenschutz", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Chessfare");
  await expect(page.getByRole("heading", { level: 1, name: "Chessfare" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Impressum" })).toHaveAttribute(
    "href",
    "/impressum/",
  );
  await expect(page.getByRole("link", { name: "Datenschutz" })).toHaveAttribute(
    "href",
    "/datenschutz/",
  );
  await expect(page.locator('a[href^="/training"], a[href^="/installieren"]')).toHaveCount(0);
  await page.getByTestId("chessfare-spielen").click();
  await expect(page).toHaveURL(/\/app\/$/);
  await expect(page.getByTestId("abenteuer")).toBeVisible();
});

test("/app/ ohne Parameter: gleich im Abenteuer, ohne Leiste und ohne „Zurück zur App“", async ({
  page,
}) => {
  await page.goto("/app/");
  await expect(page).toHaveTitle("Chessfare");
  await expect(page.getByTestId("abenteuer")).toBeVisible();
  await expect(leiste(page)).toHaveCount(0);
  await page.getByTestId("abenteuer-startbild").click();
  await page.getByTestId("abenteuer-menueknopf").click();
  const menue = page.getByTestId("abenteuer-menue");
  await expect(menue).toBeVisible();
  await expect(menue.getByRole("button", { name: "Zurück zur App" })).toHaveCount(0);
});

test("Manifest: Chessfare mit Chessfare-Symbolen", async ({ request }) => {
  const antwort = await request.get("/manifest.webmanifest");
  const manifest = (await antwort.json()) as { name: string; icons: { src: string }[] };
  expect(manifest.name).toMatch(/^Chessfare/);
  expect(manifest.icons.every((s) => s.src.startsWith("/symbole/chessfare-"))).toBe(true);
  for (const symbol of manifest.icons) {
    expect((await request.get(symbol.src)).ok(), symbol.src).toBe(true);
  }
});
