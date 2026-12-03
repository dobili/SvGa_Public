/**
 * Die Fassungen der Android-Apps (Wunsch des Autors, 3.12.2026, pwa/fassung.ts): Die Buch-App
 * „Schach von Grund auf“ startet mit /app/?fassung=buch und zeigt das Spiel nirgends; „Chessfare“
 * startet mit /app/?fassung=spiel gleich im Schach-Abenteuer, ohne Leiste und ohne Weg in die
 * Buch-App. Ohne Parameter bleibt alles wie bisher (abenteuer-reiter.spec.ts).
 * Abhängigkeiten: hilfen.ts.
 */
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";

const leiste = (seite: Page) => seite.getByRole("navigation", { name: "Hauptbereiche" });

test("Fassung „buch“: kein Reiter „Abenteuer“, kein Sprung ins Spiel", async ({ page }) => {
  await starteImBrowser(page);
  await page.goto("/app/?fassung=buch");
  await expect(leiste(page)).toBeVisible();
  await expect(leiste(page).getByRole("button", { name: "Spielen", exact: true })).toBeVisible();
  await expect(page.getByTestId("leiste-abenteuer")).toHaveCount(0);
  // Der Sprung „#abenteuer“ öffnet in der Buch-App nichts.
  await page.goto("/app/?fassung=buch#abenteuer");
  await expect(leiste(page)).toBeVisible();
  await expect(page.getByTestId("abenteuer")).toHaveCount(0);
});

test("Fassung „spiel“: gleich im Abenteuer, ohne Leiste und ohne „Zurück zur App“", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page.goto("/app/?fassung=spiel");
  await expect(page.getByTestId("abenteuer")).toBeVisible();
  await expect(leiste(page)).toHaveCount(0);
  // Wie ein neuer Start des Spiels: zuerst das Startbild (Titelbildschirm), ein Tipp schließt es.
  await page.getByTestId("abenteuer-startbild").click();
  await expect(page.getByTestId("abenteuer-startbild")).toHaveCount(0);
  await page.getByTestId("abenteuer-menueknopf").click();
  const menue = page.getByTestId("abenteuer-menue");
  await expect(menue).toBeVisible();
  await expect(menue.getByRole("button", { name: "Zurück zur App" })).toHaveCount(0);
  // Der Tab merkt sich die Fassung: auch ohne Parameter (nach einem Sprung) bleibt es das Spiel.
  await page.goto("/app/");
  await expect(page.getByTestId("abenteuer")).toBeVisible();
  await expect(leiste(page)).toHaveCount(0);
});
