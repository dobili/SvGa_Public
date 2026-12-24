/**
 * Tipps ungeübter Leser (Durchsicht 24.12.2026): Ein Doppeltipp auf „Weiter“ verbraucht nicht den
 * Hinweis der nächsten Aufgabe, die Eingabetaste speichert den Namen, die Rückfrage beim Aufgeben
 * liegt auch auf kleinen Handys im Bild. Regeln: src/app/doppeltipp.ts.
 */
import { expect, test } from "@playwright/test";
import { oeffneProfil, starteImBrowser } from "./hilfen";

test.use({ viewport: { width: 360, height: 740 } });

test("Doppeltipp auf „Weiter“ im Taktiktrainer trifft nichts in der nächsten Aufgabe", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page
    .getByRole("navigation", { name: "Hauptbereiche" })
    .getByRole("button", { name: "Training" })
    .click();
  await page.getByRole("button", { name: /Taktiktrainer/ }).click();
  await page.getByRole("button", { name: /^Runde starten/ }).click();
  const runde = page.getByTestId("trainerrunde");
  await runde.getByRole("button", { name: "Lösung zeigen" }).click();
  const weiter = runde.getByRole("button", { name: "Weiter", exact: true });
  await weiter.scrollIntoViewIfNeeded();
  const kasten = await weiter.boundingBox();
  if (!kasten) throw new Error("„Weiter“ ist nicht zu sehen");
  await page.mouse.dblclick(kasten.x + kasten.width / 2, kasten.y + kasten.height / 2, {
    delay: 40,
  });
  await expect(runde).toContainText("Aufgabe 2 von");
  await expect(runde.getByRole("button", { name: "Hinweis 1", exact: true })).toBeVisible();
});

test("Name: Die Eingabetaste speichert", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneProfil(page);
  await page.getByRole("button", { name: "Name und Porträt" }).click();
  await page.getByLabel("Dein Name (freiwillig)").fill("Mia");
  await page.getByLabel("Dein Name (freiwillig)").press("Enter");
  await expect(page.getByTestId("profileditor")).toBeHidden();
  await expect(page.getByText("Mia").first()).toBeVisible();
});

test("Aufgeben: Die Rückfrage liegt ganz im Bild und hat den Fokus", async ({ page }) => {
  await starteImBrowser(page);
  await page
    .getByRole("navigation", { name: "Hauptbereiche" })
    .getByRole("button", { name: "Spielen", exact: true })
    .click();
  await page.getByRole("button", { name: /^Spielen gegen/ }).click();
  await page.getByRole("button", { name: "Aufgeben" }).click();
  const nein = page.locator(".nachfrage").getByRole("button", { name: "Abbrechen" });
  await expect(nein).toBeFocused();
  const [knopf, leiste] = await Promise.all([
    nein.boundingBox(),
    page.getByRole("navigation", { name: "Hauptbereiche" }).boundingBox(),
  ]);
  expect((knopf?.y ?? 0) + (knopf?.height ?? 0)).toBeLessThanOrEqual(leiste?.y ?? 0);
});
