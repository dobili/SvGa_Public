/**
 * Oberflächentests von „App weitergeben“ (Wunsch des Autors, 8.11.2026): Der Knopf im Profil
 * öffnet das Blatt mit QR-Code, „Link kopieren“ legt die Adresse der Installationsseite in die
 * Zwischenablage, WhatsApp- und Mail-Link tragen Satz und Adresse, das Teilen-Menü des Geräts
 * bekommt Titel, Satz und Adresse. Auch „Über die App“ hat den Knopf.
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneEinstellungsseite, oeffneProfil, starteImBrowser } from "./hilfen";

const ADRESSE = "https://schach-von-grund-auf.com/installieren/";
const SATZ = "Lern Schach mit mir! Die kostenlose App „Schach von Grund auf“:";

/** Öffnet das Blatt über den Knopf im Profil. */
async function oeffneBlatt(page: Page) {
  await oeffneProfil(page);
  await page.getByTestId("app-weitergeben").click();
  const blatt = page.getByTestId("weitergeben-blatt");
  await expect(blatt.getByRole("heading", { name: "App weitergeben" })).toBeVisible();
  return blatt;
}

test("App weitergeben: QR-Code, Link kopieren, WhatsApp und Mail", async ({ page }) => {
  // Ohne Teilen-Menü (wie Firefox am Rechner): nur WhatsApp, Mail und Kopieren. Die
  // Init-Skripte stehen vor dem ersten Laden, damit sie schon beim Start gelten. Die
  // Zwischenablage ist eine Attrappe: WebKit kennt die Berechtigung „clipboard-write“ nicht.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    let inhalt = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (text: string) => {
          inhalt = text;
          return Promise.resolve();
        },
        readText: () => Promise.resolve(inhalt),
      },
    });
  });
  await starteImBrowser(page);
  const blatt = await oeffneBlatt(page);
  const qr = blatt.getByTestId("qr-bild");
  await expect(qr).toBeVisible();
  await expect(qr).toHaveAttribute("aria-label", `QR-Code mit der Adresse ${ADRESSE}`);
  await expect(qr).toHaveAttribute("data-qr-version", "4");
  const breite = (await qr.boundingBox())?.width ?? 0;
  expect(breite).toBeGreaterThan(200);
  await expect(blatt.getByRole("button", { name: /^Teilen/ })).toHaveCount(0);
  await expect(blatt.getByTestId("weitergeben-adresse")).toHaveText(ADRESSE);

  await blatt.getByRole("button", { name: "Link kopieren" }).click();
  await expect(blatt.getByRole("status")).toHaveText(
    "Link kopiert. Füge ihn in eine Nachricht ein.",
  );
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(ADRESSE);

  const whatsapp = await blatt.getByTestId("weitergeben-whatsapp").getAttribute("href");
  expect(whatsapp).toBe(`https://wa.me/?text=${encodeURIComponent(`${SATZ} ${ADRESSE}`)}`);
  const mail = await blatt.getByTestId("weitergeben-mail").getAttribute("href");
  expect(mail).toContain(`&body=${encodeURIComponent(`${SATZ} ${ADRESSE}`)}`);
  await page.screenshot({ path: "test-results/bilder/app-weitergeben.png" });

  await blatt.getByRole("button", { name: "Schließen" }).click();
  await expect(blatt).toHaveCount(0);
});

test("App weitergeben: das Teilen-Menü bekommt Titel, Satz und Adresse", async ({ page }) => {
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
  await starteImBrowser(page);
  const blatt = await oeffneBlatt(page);
  await blatt.getByRole("button", { name: "Teilen (WhatsApp, Signal, Telegram …)" }).click();
  const geteilt = await page.evaluate(
    () => (window as unknown as { geteilt: ShareData[] }).geteilt,
  );
  expect(geteilt).toEqual([
    { title: "Schach von Grund auf – die kostenlose Schach-App", text: SATZ, url: ADRESSE },
  ]);
});

test("App weitergeben: auch unter Einstellungen › Über die App", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneEinstellungsseite(page, "Über die App");
  await page.getByTestId("app-weitergeben").click();
  await expect(page.getByTestId("weitergeben-blatt").getByTestId("qr-bild")).toBeVisible();
});

test("die App aus dem Store gibt ihre Store-Seite weiter, nicht die kostenlose Webseite", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page.goto("/app/?fassung=buch");
  await oeffneProfil(page);
  await page.getByTestId("app-weitergeben").first().click();
  await expect(page.getByTestId("weitergeben-adresse")).toHaveText(
    "https://play.google.com/store/apps/details?id=com.schachvongrundauf.app",
  );
});

test("Trainingsseiten: Link zur Startseite auf der Webseite, nicht in der App aus dem Store", async ({
  page,
}) => {
  await page.goto("/training/");
  const startseite = page.locator('footer a[href="/"]');
  await expect(startseite).toHaveCount(1);
  await starteImBrowser(page);
  await page.goto("/app/?fassung=buch");
  await oeffneProfil(page);
  await page.goto("/training/");
  await expect(page.locator('footer a[href="/app/"]')).toBeVisible();
  await expect(startseite).toHaveCount(0);
});
