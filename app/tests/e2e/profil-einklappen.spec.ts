/**
 * Oberflächentest: Karten im Profil zuklappen (Wunsch des Autors vom 7.12.2026). Seit dem Umbau vom
 * 22.12.2026 klappen die Karten der Seiten mit mehreren Karten (Erfolge, Rekorde und Rückblicke):
 * „Deine Themen“ zuklappen, nach dem Neuladen bleibt sie zu, ein Tipp öffnet sie wieder. Eine
 * allein stehende Karte („Dein Aussehen“) ist immer offen, auch wenn sie früher zugeklappt war.
 */
import { expect, test } from "@playwright/test";
import { oeffneProfilseite, starteImBrowser } from "./hilfen";

test("Profil: Karte zuklappen, nach Neuladen zu, wieder aufklappen", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneProfilseite(page, "erfolge");
  await expect(page.getByTestId("themenkarte")).toBeVisible();
  await page.getByRole("button", { name: "Deine Themen einklappen" }).click();
  await expect(page.getByTestId("themenkarte")).toHaveCount(0);
  await expect(page.getByTestId("klappkarte-zu-themen")).toBeVisible();
  // Andere Karten bleiben offen.
  await expect(page.getByTestId("erfolge")).toBeVisible();

  await page.reload();
  await oeffneProfilseite(page, "erfolge");
  await expect(page.getByTestId("klappkarte-zu-themen")).toBeVisible();
  await expect(page.getByTestId("themenkarte")).toHaveCount(0);

  const zeile = page.getByRole("button", { name: "Deine Themen aufklappen" });
  await expect(zeile).toHaveAttribute("aria-expanded", "false");
  await zeile.click();
  await expect(page.getByTestId("themenkarte")).toBeVisible();
  await expect(page.getByRole("button", { name: "Deine Themen einklappen" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

test("Profil: jede Karte der Sammelseiten hat einen Pfeil, eine einzelne steht offen", async ({
  page,
}) => {
  await starteImBrowser(page);
  await oeffneProfilseite(page, "erfolge");
  for (const titel of ["Deine Erfolge", "Deine Themen"])
    await expect(page.getByRole("button", { name: `${titel} einklappen` })).toBeVisible();
  await oeffneProfilseite(page, "aussehen");
  await expect(page.getByTestId("extras")).toBeVisible();
  await expect(page.getByRole("button", { name: "Dein Aussehen einklappen" })).toHaveCount(0);
});
