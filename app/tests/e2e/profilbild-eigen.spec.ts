/**
 * Oberflächentest: eigenes Profilbild (Wunsch des Autors vom 7.12.2026). Ein Foto wählen, im
 * Zuschneider schieben und vergrößern, die Vorschau oben zeigt es gleich im Rahmen; nach
 * „Speichern“ und Neuladen steht es im Profil. Eine Datei, die kein Bild ist, ergibt einen Hinweis.
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneProfil, starteImBrowser } from "./hilfen";

/** Ein Testfoto 400 × 300 (links rot, rechts blau) als PNG, im Browser gezeichnet. */
async function testfoto(page: Page): Promise<Buffer> {
  const daten = await page.evaluate(() => {
    const leinwand = document.createElement("canvas");
    leinwand.width = 400;
    leinwand.height = 300;
    const stift = leinwand.getContext("2d");
    if (!stift) throw new Error("kein Canvas");
    stift.fillStyle = "#c0392b";
    stift.fillRect(0, 0, 200, 300);
    stift.fillStyle = "#2c6fbb";
    stift.fillRect(200, 0, 200, 300);
    return leinwand.toDataURL("image/png").split(",")[1] ?? "";
  });
  return Buffer.from(daten, "base64");
}

async function oeffneEigenesBild(page: Page) {
  await starteImBrowser(page);
  await oeffneProfil(page);
  await page.getByRole("button", { name: "Name und Porträt" }).click();
  await page.getByRole("radio", { name: "Eigenes Bild" }).click();
}

const vorschau = (page: Page) =>
  page.getByTestId("profileditor").getByTestId("spielerbild").locator("img").first();

test("Profil: eigenes Bild wählen, zuschneiden, speichern, nach Neuladen da", async ({ page }) => {
  await oeffneEigenesBild(page);
  const foto = await testfoto(page);
  await page
    .getByTestId("eigenesbild-datei")
    .setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: foto });
  await expect(page.getByTestId("zuschneider")).toBeVisible();
  await expect(vorschau(page)).toHaveAttribute("src", /^data:image\/jpeg;base64,/);
  const erst = await vorschau(page).getAttribute("src");
  // Vergrößern und nach rechts ziehen: der Ausschnitt ändert sich, die Vorschau folgt.
  await page.getByTestId("zuschneider-zoom").fill("3");
  const bild = page.getByTestId("zuschneider-bild");
  const box = await bild.boundingBox();
  if (!box) throw new Error("Zuschneider ohne Fläche");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => vorschau(page).getAttribute("src")).not.toBe(erst);
  await page.getByRole("button", { name: "Speichern" }).click();
  await page.reload();
  await oeffneProfil(page);
  await expect(page.getByTestId("profilkarte").locator("img").first()).toHaveAttribute(
    "src",
    /^data:image\/jpeg;base64,/,
  );
});

test("Profil: eine Datei, die kein Bild ist, ergibt einen Hinweis", async ({ page }) => {
  await oeffneEigenesBild(page);
  await page
    .getByTestId("eigenesbild-datei")
    .setInputFiles({ name: "notiz.txt", mimeType: "text/plain", buffer: Buffer.from("Hallo") });
  await expect(page.getByRole("alert")).toContainText("Das ist kein Bild");
  await expect(page.getByTestId("zuschneider")).toHaveCount(0);
});
