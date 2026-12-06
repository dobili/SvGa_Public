/**
 * Erinnerung an die Datensicherung (Wunsch des Autors, 6.12.2026): Mit alten Daten ohne Sicherung
 * erscheint sie oben auf der Startseite, nicht in einer Abbildung; „Später“ blendet sie aus, auch
 * nach dem Neuladen; nach der Ruhe kommt sie wieder, „Jetzt sichern“ lädt die Datei mit einem Tipp
 * und bestätigt mit Datum; danach bleibt sie still. Der Abstand „nie“ steht in den Einstellungen.
 */
import { expect, test } from "@playwright/test";
import { oeffneAbbildung, oeffneEinstellungsseite, starteImBrowser } from "./hilfen";
import { liesDaten, setzeDaten } from "./zustand";

const TAG_MS = 86_400_000;
/** Erster Start vor so vielen Tagen: weit über vier Wochen. */
const ALTER_TAGE = 40;

test("Erinnerung an die Sicherung: erscheint, „Später“ hält über das Neuladen, „Jetzt sichern“ lädt die Datei", async ({
  page,
}) => {
  await starteImBrowser(page, { sicherungserinnerung: true });
  const hinweis = page.getByTestId("sicherungshinweis");
  // Ohne eigene Daten gibt es nichts zu sichern.
  await expect(page.getByRole("heading", { name: "Buch" })).toBeVisible();
  await expect(hinweis).toHaveCount(0);

  const angelegt = new Date(Date.now() - ALTER_TAGE * TAG_MS).toISOString();
  await setzeDaten(page, { angelegt, fortschritt: { gesehen: { "1.26": angelegt } } });
  await expect(hinweis).toContainText("Deine Daten liegen nur auf diesem Gerät.");
  await expect(hinweis).toContainText("Noch nie gesichert.");

  // Nicht mitten in der Arbeit: In einer Abbildung ist das Band weg, zurück ist es wieder da.
  await oeffneAbbildung(page, "1.26", "1.26");
  await expect(hinweis).toHaveCount(0);
  await page.goBack();
  await expect(hinweis).toBeVisible();

  // „Später“: weg, und nach dem Neuladen bleibt es ruhig (eine Woche Ruhe als Merker).
  await hinweis.getByRole("button", { name: "Später" }).click();
  await expect(hinweis).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Buch" })).toBeVisible();
  await expect(hinweis).toHaveCount(0);

  // Die Woche ist um: Die Erinnerung kommt wieder.
  await page.evaluate(() =>
    localStorage.setItem("svga.sicherungsruhe", "2000-01-01T00:00:00.000Z"),
  );
  await page.reload();
  await expect(hinweis).toBeVisible();

  // „Jetzt sichern“ lädt die Datei mit einem Tipp und bestätigt mit Datum.
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    hinweis.getByRole("button", { name: "Jetzt sichern" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^schach-von-grund-auf-sicherung-.*\.json$/);
  await expect(page.getByTestId("sicherungshinweis-bestaetigt")).toContainText("Gesichert am");
  await expect(hinweis).toHaveCount(0);
  await expect.poll(async () => (await liesDaten(page)).letzteSicherung).not.toBeNull();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Buch" })).toBeVisible();
  await expect(hinweis).toHaveCount(0);

  // Abstand „nie“ auf der Seite „Deine Daten“.
  await oeffneEinstellungsseite(page, "Deine Daten");
  const wahl = page.getByRole("radiogroup", { name: "Erinnerung an die Sicherung" });
  await expect(wahl.getByRole("radio", { name: "4 Wochen" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await wahl.getByRole("radio", { name: "nie" }).click();
  await expect
    .poll(async () => {
      const einstellungen = (await liesDaten(page)).einstellungen as Record<string, unknown>;
      return einstellungen.sicherungserinnerung;
    })
    .toBe("nie");
});
