/**
 * Oberflächentests der Druckansicht (Funktion C, 5.12.2026): vom Kapitel und vom Taktiktrainer
 * zur Vorschau des Arbeitsblattes, dann im Druckmodus (emulateMedia „print“) nur das Blatt.
 *
 * Rolle im Gesamtbild: Prüft den Weg, den ein Vereinstrainer geht, und den Druckstil aus
 * src/ui/stil/druck.css: Leiste, Kopfzeile, Auswahl und Knöpfe verschwinden beim Drucken,
 * Diagramme, Quelle und Lösungsseite bleiben sichtbar.
 * Abhängigkeiten: tests/e2e/hilfen.ts.
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneTrainer, starteImBrowser } from "./hilfen";

/** Öffnet ein Kapitel aus dem Buch. */
async function oeffneKapitel(page: Page, kapitel: number): Promise<void> {
  await page
    .getByRole("button", { name: new RegExp(`Kapitel ${kapitel} ·`) })
    .first()
    .click();
  await expect(page.getByTestId("kapitel-druck")).toBeAttached();
}

/** Im Druckmodus: nur das Blatt, keine Leiste, keine Kopfzeile, keine Knöpfe. */
async function pruefeDruckmodus(page: Page): Promise<void> {
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("navigation", { name: "Hauptbereiche" })).toBeHidden();
  await expect(page.locator(".kopfzeile")).toBeHidden();
  await expect(page.getByTestId("druckwahl")).toBeHidden();
  await expect(page.getByTestId("druck-knopf")).toBeHidden();
  const sichtbareKnoepfe = page.locator("button:visible");
  await expect(sichtbareKnoepfe).toHaveCount(0);
  await expect(page.getByTestId("druckblatt")).toBeVisible();
  await expect(page.locator(".druckbrett").first()).toBeVisible();
  await expect(page.getByTestId("druckloesungen")).toBeVisible();
  await expect(page.getByTestId("druckquelle").first()).toContainText("Schach von Grund auf");
  await page.emulateMedia({ media: "screen" });
}

test("Abbildungen eines Kapitels als Arbeitsblatt mit Lösungsseite drucken", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneKapitel(page, 5);
  await page.getByRole("button", { name: "Abbildungen drucken" }).click();
  await expect(page.getByTestId("druckansicht")).toBeVisible();
  await expect(page.locator(".druckkopf-titel").first()).toHaveText("Abbildungen aus Kapitel 5");
  // Ganzes Kapitel zu vier je Seite: 48 Abbildungen auf 12 Seiten und die Lösungen (wie viele
  // Seiten die füllen, weiß erst der Druck).
  await page.getByTestId("druck-jeseite").locator("select").selectOption("4");
  await expect(page.getByTestId("druckseite").first().getByTestId("druckaufgabe")).toHaveCount(4);
  await expect(page.getByTestId("druck-umfang")).toHaveText(
    "Aufgaben: 48 · Seiten: 12 und die Lösungen",
  );
  // Nur Abschnitt 5.2: Abb. 5.3 bis 5.5.
  await page.getByTestId("druck-abschnitt").locator("select").selectOption("5.2");
  await expect(page.locator(".druckkopf-titel").first()).toHaveText(
    "Abbildungen aus Abschnitt 5.2",
  );
  await expect(page.getByRole("img", { name: "1. Abb. 5.3" })).toBeVisible();
  await expect(page.getByTestId("druckaufgabe")).toHaveCount(3);
  await expect(page.getByTestId("druckaufgabe").nth(1)).toContainText("Schwarz am Zug");
  await expect(page.getByTestId("druckloesungen")).toContainText("Abb. 5.4");
  // Der Knopf ruft den Druckdialog des Browsers.
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute("data-gedruckt", "ja");
  });
  await page.getByTestId("druck-knopf").click();
  await expect(page.locator("body")).toHaveAttribute("data-gedruckt", "ja");
  await pruefeDruckmodus(page);
});

test("Taktikaufgaben zum Motiv vom Taktiktrainer aus drucken", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneTrainer(page, "taktik");
  await page.getByTestId("drucklink").click();
  await expect(page.getByTestId("druckansicht")).toBeVisible();
  await expect(page.getByTestId("druck-quelle").locator("select")).toHaveValue("taktik");
  await expect(page.getByTestId("druckaufgabe")).toHaveCount(12);
  await expect(page.getByTestId("druckaufgabe").first()).toContainText(
    "Finde die beste Fortsetzung.",
  );
  await page.getByTestId("druck-anzahl").locator("select").selectOption("6");
  await expect(page.getByTestId("druckaufgabe")).toHaveCount(6);
  await expect(page.getByTestId("druck-umfang")).toHaveText(
    "Aufgaben: 6 · Seiten: 1 und die Lösungen",
  );
  await pruefeDruckmodus(page);
});
