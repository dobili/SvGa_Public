/**
 * Schrift 150 % auf einem schmalen Handy (360 px): Kein Bereich wird breiter als der Bildschirm
 * (Durchsicht 24.12.2026: Training, Spielen und „Name und Porträt“ ließen sich seitlich schieben).
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneProfil, starteImBrowser } from "./hilfen";

test.use({ viewport: { width: 360, height: 740 } });

async function ueberbreite(seite: Page): Promise<number> {
  return seite.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

test("150 % Schrift, 360 px: kein Bereich ist breiter als der Bildschirm", async ({
  page: seite,
}) => {
  await seite.addInitScript(() => window.localStorage.setItem("svga.schriftgroesse", "150"));
  await starteImBrowser(seite);
  const leiste = seite.getByRole("navigation", { name: "Hauptbereiche" });
  for (const bereich of ["Buch", "Training", "Spielen", "Nachschlagen", "Profil"]) {
    await leiste.getByRole("button", { name: bereich, exact: true }).click();
    await expect(seite.getByRole("heading", { name: bereich, exact: true }).first()).toBeVisible();
    await expect.poll(() => ueberbreite(seite), { message: bereich }).toBe(0);
  }
  await oeffneProfil(seite);
  await seite.getByRole("button", { name: "Name und Porträt" }).click();
  await expect(seite.getByRole("button", { name: "Abbrechen" })).toBeVisible();
  await expect.poll(() => ueberbreite(seite), { message: "Name und Porträt" }).toBe(0);
});
