/**
 * Die Fassungen der Android-Apps (Wunsch des Autors, 3.12.2026, pwa/fassung.ts): Die Buch-App
 * „Schach von Grund auf“ startet mit /app/?fassung=buch und zeigt das Spiel nirgends; „Chessfare“
 * startet mit /app/?fassung=spiel gleich im Schach-Abenteuer, ohne Leiste und ohne Weg in die
 * Buch-App. Ohne Parameter bleibt alles wie bisher (abenteuer-reiter.spec.ts).
 * Im Spiel allein führt „Daten und Rechtliches“ (Hauptmenü und Spielmenü, 3.12.2026) zu den
 * Bildschirmen der Buch-App (Deine Daten, Lizenzen …); Zurück-Knopf und Zurück-Taste führen ins
 * Spiel. In der Fassung „voll“ gibt es den Eintrag nicht. Diese Bildschirme erscheinen im Spiel
 * allein im Spielstil (Wunsch des Autors, 6.12.2026: Merkmal data-app-fassung="spiel" am
 * Wurzelelement, abenteuer/spielstil-app.css), in der Buch-App wie bisher.
 * Abhängigkeiten: hilfen.ts, abenteuer-affe.ts (Spielstand), abenteuer-paket.ts (Paket laden).
 */
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, schreibeStandImBrowser } from "./abenteuer-affe";
import { ladeAbenteuerpaket } from "./abenteuer-paket";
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

/** Startbild weg und das Spielmenü öffnen (ohne Spielstand: über der Wahl für ein neues Spiel). */
async function oeffneSpielmenue(seite: Page): Promise<void> {
  await seite.getByTestId("abenteuer-startbild").click();
  await seite.getByTestId("abenteuer-menueknopf").click();
  await expect(seite.getByTestId("abenteuer-menue")).toBeVisible();
}

test("Fassung „spiel“: „Daten und Rechtliches“ im Spielmenü, Zurück führt ins Spiel", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page.goto("/app/?fassung=spiel");
  await oeffneSpielmenue(page);
  await page.getByTestId("abenteuer-menue-hilfe").click();
  await page.getByTestId("abenteuer-menue-rechtliches").click();
  const fenster = page.getByTestId("abenteuer-rechtliches");
  await expect(fenster).toBeVisible();
  await expect(page.getByTestId("abenteuer-menue")).toHaveCount(0);
  await expect(fenster.getByRole("link", { name: "Impressum" })).toHaveAttribute(
    "href",
    "/impressum/",
  );
  await expect(fenster.getByRole("link", { name: "Datenschutz" })).toHaveAttribute(
    "href",
    "/datenschutz/",
  );
  // Deine Daten: der Bildschirm der Buch-App, ohne Leiste; der Knopf „Zurück“ führt ins Spiel.
  await fenster.getByRole("button", { name: "Deine Daten" }).click();
  await expect(
    page.getByRole("heading", { name: "Deine Daten", exact: true, level: 1 }),
  ).toBeVisible();
  await expect(page.getByTestId("abenteuer")).toHaveCount(0);
  await expect(leiste(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Zurück", exact: true }).click();
  await expect(page.getByTestId("abenteuer")).toBeVisible();
  await expect(fenster).toBeVisible();
  // Lizenzen, zurück mit der Zurück-Taste des Browsers (wie die Android-Taste).
  await fenster.getByRole("button", { name: "Lizenzen" }).click();
  await expect(
    page.getByRole("heading", { name: "Lizenzen", exact: true, level: 1 }),
  ).toBeVisible();
  await page.goBack();
  await expect(fenster).toBeVisible();
  // Die Zurück-Taste im Fenster schließt es; das Spiel bleibt.
  await page.goBack();
  await expect(fenster).toHaveCount(0);
  await expect(page.getByTestId("abenteuer")).toBeVisible();
});

test("Fassung „spiel“: „Daten und Rechtliches“ im Hauptmenü", async ({ page }) => {
  await starteImBrowser(page, { weitermachen: true });
  await expect.poll(() => page.evaluate(schreibeStandImBrowser, GRUNDSTAND)).toBe(true);
  await page.goto("/app/?fassung=spiel");
  await page.getByTestId("abenteuer-startbild").click();
  await ladeAbenteuerpaket(page, undefined, { mitHauptmenue: true });
  const hauptmenue = page.getByTestId("abenteuer-hauptmenue");
  await expect(hauptmenue).toBeVisible({ timeout: 30000 });
  await expect(page.getByTestId("abenteuer-hauptmenue-zurapp")).toHaveCount(0);
  await page.getByTestId("abenteuer-hauptmenue-rechtliches").click();
  const fenster = page.getByTestId("abenteuer-rechtliches");
  await fenster.getByRole("button", { name: "Deine Daten" }).click();
  await expect(
    page.getByRole("heading", { name: "Deine Daten", exact: true, level: 1 }),
  ).toBeVisible();
  await page.goBack();
  await expect(fenster).toBeVisible();
  await fenster.getByRole("button", { name: "Zurück", exact: true }).click();
  await expect(fenster).toHaveCount(0);
  await expect(hauptmenue).toBeVisible();
});

test("Fassung „voll“: kein Eintrag „Daten und Rechtliches“", async ({ page }) => {
  await starteImBrowser(page);
  await page.goto("/app/?fassung=voll#abenteuer");
  await oeffneSpielmenue(page);
  await expect(
    page.getByTestId("abenteuer-menue").getByRole("button", { name: "Zurück zur App" }),
  ).toBeVisible();
  await page.getByTestId("abenteuer-menue-hilfe").click();
  await expect(page.getByTestId("abenteuer-menue-melden")).toBeVisible();
  await expect(page.getByTestId("abenteuer-menue-rechtliches")).toHaveCount(0);
});

/** Schrift der Überschrift und Grund des ersten Fensters auf dem offenen Bildschirm der App. */
async function aussehenDerSeite(seite: Page): Promise<{ schrift: string; grund: string }> {
  return seite.evaluate(() => {
    const titel = document.querySelector(".kopfzeile-titel");
    const fenster = document.querySelector(".rahmen .karte");
    return {
      schrift: titel ? getComputedStyle(titel).fontFamily : "",
      grund: fenster ? getComputedStyle(fenster).backgroundColor : "",
    };
  });
}

/** Creme des Spiels (--spiel-creme, #f5f0e6). */
const SPIELCREME = "rgb(245, 240, 230)";

for (const schema of ["light", "dark"] as const) {
  test(`Fassung „spiel“: Lizenzen im Spielstil (${schema})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: schema });
    await starteImBrowser(page);
    await page.goto("/app/?fassung=spiel");
    await expect(page.locator("html")).toHaveAttribute("data-app-fassung", "spiel");
    await oeffneSpielmenue(page);
    await page.getByTestId("abenteuer-menue-hilfe").click();
    await page.getByTestId("abenteuer-menue-rechtliches").click();
    const fenster = page.getByTestId("abenteuer-rechtliches");
    await fenster.getByRole("button", { name: "Lizenzen" }).click();
    await expect(
      page.getByRole("heading", { name: "Lizenzen", exact: true, level: 1 }),
    ).toBeVisible();
    const aussehen = await aussehenDerSeite(page);
    expect(aussehen.schrift).toContain("Pixelify Sans");
    expect(aussehen.grund).toBe(SPIELCREME);
    // Der Zurück-Knopf ist ein Pixelknopf (eckig, Rahmen aus Schatten) und führt ins Spiel.
    const zurueckKnopf = page.getByRole("button", { name: "Zurück", exact: true });
    await expect(zurueckKnopf).toHaveCSS("border-radius", "0px");
    await zurueckKnopf.click();
    await expect(fenster).toBeVisible();
  });
}

test("Fassung „voll“: Lizenzen im Stil der Buch-App", async ({ page }) => {
  await starteImBrowser(page);
  await page.goto("/app/?fassung=voll#lizenzen");
  await expect(page.locator("html")).toHaveAttribute("data-app-fassung", "voll");
  await expect(
    page.getByRole("heading", { name: "Lizenzen", exact: true, level: 1 }),
  ).toBeVisible();
  const aussehen = await aussehenDerSeite(page);
  expect(aussehen.schrift).not.toContain("Pixelify Sans");
  expect(aussehen.grund).not.toBe(SPIELCREME);
});
