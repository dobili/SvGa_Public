/**
 * Schrift 150 % auf einem schmalen Handy (360 px) und normale Schrift bei 320 px: Kein Bereich wird breiter als der Bildschirm
 * (Durchsicht 24.12.2026: Training, Spielen und „Name und Porträt“ ließen sich seitlich schieben).
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneProfil, starteImBrowser } from "./hilfen";

async function ueberbreite(seite: Page): Promise<number> {
  return seite.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

for (const [breite, schrift] of [
  [360, "150"],
  [320, "100"],
] as const)
  test(`${schrift} % Schrift, ${breite} px: kein Bereich ist breiter als der Bildschirm`, async ({
    page: seite,
  }) => {
    await seite.setViewportSize({ width: breite, height: 740 });
    await seite.addInitScript(
      (g) => window.localStorage.setItem("svga.schriftgroesse", g),
      schrift,
    );
    await starteImBrowser(seite);
    const leiste = seite.getByRole("navigation", { name: "Hauptbereiche" });
    for (const bereich of ["Buch", "Training", "Spielen", "Nachschlagen", "Profil"]) {
      await leiste.getByRole("button", { name: bereich, exact: true }).click();
      await expect(
        seite.getByRole("heading", { name: bereich, exact: true }).first(),
      ).toBeVisible();
      await expect.poll(() => ueberbreite(seite), { message: bereich }).toBe(0);
    }
    await oeffneProfil(seite);
    await seite.getByRole("button", { name: "Name und Porträt" }).click();
    await expect(seite.getByRole("button", { name: "Abbrechen" })).toBeVisible();
    await expect.poll(() => ueberbreite(seite), { message: "Name und Porträt" }).toBe(0);
  });
