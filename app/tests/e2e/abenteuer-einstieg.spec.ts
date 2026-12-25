/**
 * Kurzer Einstieg (Messung „Einstieg“, 25.12.2026): von der Startseite gleich ins Abenteuer; Name und Figur
 * stehen schon da, während der erste Teil des Pakets lädt; ein Ort nach Akt 1 öffnet auch, bevor er im
 * Hintergrund geladen ist.
 */
import { expect, test } from "@playwright/test";
import { starteImBrowser } from "./hilfen";
import { ohneMaiaImHintergrund, PAKET_FRIST_MS, startbildWeg } from "./abenteuer-paket";

const FOTOS = process.env.EINSTIEG_FOTOS;

test("Startseite: „Ich will ein Abenteuer“ führt ohne Frage ins Spiel, Name schon beim Laden", async ({
  page,
}) => {
  test.info().setTimeout(test.info().timeout + PAKET_FRIST_MS);
  await starteImBrowser(page, { tourAngebot: true });
  // Ein Bild des ersten Teils wartet, bis der Name steht: So ist „Lädt …“ sicher zu sehen.
  let frei = (): void => undefined;
  const warte = new Promise<void>((loese) => (frei = loese));
  await page.context().route("**/abenteuer/daten/quests.json", async (weg) => {
    await warte;
    await weg.continue();
  });
  await page.goto("/");
  await page.getByRole("link", { name: /Ich will ein Abenteuer/ }).click();
  await expect(page.getByTestId("tour-angebot")).toHaveCount(0);
  await ohneMaiaImHintergrund(page, { mitHauptmenue: true });
  const laden = page.getByTestId("abenteuer-laden");
  await startbildWeg(page, laden);
  const karte = page.getByTestId("abenteuer-start");
  await expect(karte).toContainText(/nach den ersten \S+ MB/);
  if (FOTOS) await page.screenshot({ path: `${FOTOS}/vor-dem-laden.png` });
  await laden.click();
  await expect(laden).toContainText("Lädt");
  await page.getByTestId("abenteuer-name").fill("Kim");
  await page.getByTestId("abenteuer-figur-heldin-0").click();
  if (FOTOS) await page.screenshot({ path: `${FOTOS}/beim-laden.png` });
  frei();
  await page.getByTestId("abenteuer-spielen").click({ timeout: PAKET_FRIST_MS });
  await expect(page.getByTestId("abenteuer-dialog")).toBeVisible({ timeout: 30_000 });
});

test("Willkommensfenster: das Schach-Abenteuer ist eine eigene Wahl", async ({ page }) => {
  await starteImBrowser(page, { tourAngebot: true });
  await page.getByRole("button", { name: "Ich will das Schach-Abenteuer spielen" }).click();
  await expect(
    page.getByTestId("abenteuer-startbild").or(page.getByTestId("abenteuer-start")).first(),
  ).toBeVisible({ timeout: 20_000 });
});
