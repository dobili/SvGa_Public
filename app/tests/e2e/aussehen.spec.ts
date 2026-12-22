/**
 * Oberflächentests „Aussehen im Profilkopf“ (Wunsch des Autors, 4.12.2026): Der Kopf des Profils
 * zeigt das Aussehen wie die Vorschau „So siehst du gerade aus“ (Titel als Band, „Stufe 4 ·
 * Rochade“-Zeile, Rahmen, Hintergrund). Auf Stufe 4 (Probe der Aufgabenseite) werden der Rahmen
 * „Schachbrettkante“ und der Hintergrund „Holzbrett“ frei; ihre Wahl erscheint im Profilkopf.
 * Dazu Bildschirmfotos in 393 px Breite, hell und dunkel (test-results/bilder/).
 */
import { expect, test, type Page } from "@playwright/test";
import { ladeMitSprung, oeffneProfil, oeffneProfilseite, starteImBrowser } from "./hilfen";

/** Stufe des Probestands: Schachbrettkante und Holzbrett sind ab Stufe 4 frei. */
const PROBESTUFE = 4;

/** Merker vor dem Start: Farbschema und ein Titel (bleibt gewählt, „nie wegnehmen“). */
async function setzeMerker(page: Page, schema: "hell" | "dunkel"): Promise<void> {
  await page.addInitScript((farbschema) => {
    try {
      window.localStorage.setItem("svga.farbschema", farbschema);
      window.localStorage.setItem("svga.profiltitel", "taktiker");
    } catch (fehler) {
      console.warn("Merker nicht schreibbar:", fehler);
    }
  }, schema);
}

/** Hebt die Stufe über die Probe der Aufgabenseite bis zur Probestufe. */
async function hebeStufe(page: Page): Promise<void> {
  await ladeMitSprung(page, "/app/#aufgaben");
  const probe = page.getByTestId("abzeichen-probe");
  await probe.locator("summary").click();
  const knopf = probe.getByRole("button", { name: "Nächste Stufe erreichen" });
  for (let stufe = 1; stufe < PROBESTUFE; stufe += 1) await knopf.click();
}

/** Legt Namen „Dana“ im Editor fest. */
async function setzeName(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Name und Porträt" }).click();
  await page.getByLabel("Dein Name (freiwillig)").fill("Dana");
  await page.getByRole("button", { name: "Speichern" }).click();
}

for (const schema of ["hell", "dunkel"] as const) {
  test(`Profilkopf zeigt das gewählte Aussehen (${schema})`, async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 900 });
    await starteImBrowser(page);
    await setzeMerker(page, schema);
    await hebeStufe(page);
    await page.goto("/app/");
    await page.reload();
    await oeffneProfil(page);
    await setzeName(page);
    const kopf = page.getByTestId("profilkarte");
    await expect(kopf.getByTestId("profiltitel")).toHaveText("Taktiker");
    await expect(kopf).toContainText("Stufe 4 · Rochade");
    // Ohne Wahl: Konfetti wie bisher hinter dem Kopf.
    await expect(kopf.locator("[data-hintergrund]")).toHaveAttribute(
      "data-hintergrund",
      "konfetti",
    );

    await oeffneProfilseite(page, "aussehen");
    const karte = page.getByTestId("extras");
    await karte.getByTestId("extra-rahmen-schachbrett").click();
    await karte.getByRole("tab", { name: "Hintergrund" }).click();
    await karte.getByTestId("extra-hintergrund-holzbrett").click();
    // Gesperrtes bleibt gesperrt: der Sternenhimmel kommt erst ab Stufe 7.
    await expect(karte.getByTestId("extra-hintergrund-sternenhimmel")).toContainText("Ab Stufe 7");
    await expect(karte.getByTestId("extras-zaehler")).toContainText(/\d+ von \d+/);

    await karte.scrollIntoViewIfNeeded();
    await karte.screenshot({ path: `test-results/bilder/aussehen-karte-${schema}.png` });
    await karte.getByRole("tab", { name: "Rahmen" }).click();
    await karte.screenshot({ path: `test-results/bilder/aussehen-rahmen-${schema}.png` });
    await karte.getByRole("tab", { name: "Anstecker" }).click();
    await karte.screenshot({ path: `test-results/bilder/aussehen-anstecker-${schema}.png` });

    // Zurück im Profil trägt der Kopf die Wahl.
    await page.goBack();
    await expect(kopf.getByTestId("spielerbild")).toHaveAttribute("data-rahmen", "schachbrett");
    await expect(kopf.locator(".spielerbild-schmuck")).toBeVisible();
    await expect(kopf.locator("[data-hintergrund]")).toHaveAttribute(
      "data-hintergrund",
      "holzbrett",
    );
    await kopf.screenshot({ path: `test-results/bilder/aussehen-kopf-${schema}.png` });

    // Nach dem Neuladen bleibt alles gewählt.
    await page.reload();
    await oeffneProfil(page);
    await expect(kopf.getByTestId("spielerbild")).toHaveAttribute("data-rahmen", "schachbrett");
    await expect(kopf.locator("[data-hintergrund]")).toHaveAttribute(
      "data-hintergrund",
      "holzbrett",
    );
  });
}
