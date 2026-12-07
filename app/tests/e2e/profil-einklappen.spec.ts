/**
 * Oberflächentest: Karten im Profil zuklappen (Wunsch des Autors vom 7.12.2026). „Dein Aussehen“
 * per Pfeil zuklappen, nach dem Neuladen bleibt es zu, ein Tipp auf die schmale Karte öffnet es
 * wieder. Die anderen Karten bleiben dabei offen.
 */
import { expect, test } from "@playwright/test";
import { oeffneProfil, starteImBrowser } from "./hilfen";

test("Profil: Karte zuklappen, nach Neuladen zu, wieder aufklappen", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneProfil(page);
  await expect(page.getByTestId("extras")).toBeVisible();
  await page.getByRole("button", { name: "Dein Aussehen einklappen" }).click();
  await expect(page.getByTestId("extras")).toHaveCount(0);
  await expect(page.getByTestId("klappkarte-zu-extras")).toBeVisible();
  // Andere Karten bleiben offen.
  await expect(page.getByTestId("rekordtafel")).toBeVisible();

  await page.reload();
  await oeffneProfil(page);
  await expect(page.getByTestId("klappkarte-zu-extras")).toBeVisible();
  await expect(page.getByTestId("extras")).toHaveCount(0);

  const zeile = page.getByRole("button", { name: "Dein Aussehen aufklappen" });
  await expect(zeile).toHaveAttribute("aria-expanded", "false");
  await zeile.click();
  await expect(page.getByTestId("extras")).toBeVisible();
  await expect(page.getByRole("button", { name: "Dein Aussehen einklappen" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

test("Profil: jede Kategorie hat einen Pfeil zum Zuklappen", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneProfil(page);
  for (const titel of ["Deine Wertung", "Deine Partien", "Dein Aussehen"])
    await expect(page.getByRole("button", { name: `${titel} einklappen` })).toBeVisible();
});
