/**
 * Einstieg ohne Buch (Wunsch des Autors, 22.12.2026): Startwahl „Ich lerne Schach gerade erst“,
 * die erste Lektion am Brett, der Vorschlag auf „Heute“ und der Weg zur ersten Partie.
 * Regeln: training/ersteschritte/, Aufgaben in lektionen.ts.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";

// Sonst fragt die App auf einem englischen Browser zuerst nach der Sprache.
test.use({ locale: "de-DE" });

const LEKTIONEN = "turm,laeufer,dame,springer,bauer,koenig,schlagen,schach,matt,rochade,eroeffnen";

/** Tippt ein Feld an. */
async function tippe(seite: Page, ...felder: string[]): Promise<void> {
  for (const feld of felder)
    await seite.getByRole("button", { name: new RegExp(`^${feld}\\b`) }).click();
}

test("Startwahl öffnet den Kurs, die erste Lektion ist mit vier Zügen geschafft", async ({
  page,
}) => {
  await starteImBrowser(page, { tourAngebot: true });
  await page.getByRole("button", { name: "Ich lerne Schach gerade erst" }).click();
  await expect(page.getByTestId("ersteschritte")).toBeVisible();
  await page.getByRole("button", { name: "Los: Der Turm" }).click();
  await tippe(page, "a2", "a7", "a7", "g7");
  await expect(page.getByText("Richtig!")).toBeVisible();
  await page.getByRole("button", { name: "Weiter", exact: true }).click();
  await tippe(page, "d4", "f4", "f4", "f8");
  await page.getByRole("button", { name: "Weiter", exact: true }).click();
  await expect(page.getByTestId("lektion-ende")).toContainText("Lektion geschafft!");
  await expect(page.getByRole("button", { name: "Weiter: Der Läufer" })).toBeVisible();
  // „Heute“ schlägt die nächste Lektion vor, auch nach einem Neustart.
  await page.goto("/app/");
  await expect(page.getByTestId("heute-vorschlag")).toContainText("Der Läufer");
});

test("ein falscher Zug erklärt sich und lässt sich wiederholen", async ({ page }) => {
  await starteImBrowser(page, { tourAngebot: true });
  await page.getByRole("button", { name: "Ich lerne Schach gerade erst" }).click();
  await page.getByTestId("lektion-matt").click();
  await tippe(page, "c7", "c1");
  await expect(page.getByText(/noch nicht der gesuchte.*Der König kann noch ziehen/)).toBeVisible();
  await page.getByRole("button", { name: "Noch einmal" }).click();
  // Ein verbotener Zug sagt, warum nichts passiert; die Dame bleibt gewählt.
  await tippe(page, "c7", "b5");
  await expect(page.getByText(/So darf diese Figur nicht ziehen/)).toBeVisible();
  await tippe(page, "g7");
  await expect(page.getByText("Richtig!")).toBeVisible();
  const befunde = await new AxeBuilder({ page }).analyze();
  expect(befunde.violations).toEqual([]);
});

test("nach allen Lektionen wartet die erste Partie gegen den leichtesten Bot", async ({ page }) => {
  await page.addInitScript((lektionen) => {
    localStorage.setItem("svga.ersteSchritte", lektionen);
  }, LEKTIONEN);
  await starteImBrowser(page, { tourAngebot: true });
  await page.getByRole("button", { name: "Ich lerne Schach gerade erst" }).click();
  await page.getByRole("button", { name: "Zur ersten Partie" }).click();
  await expect(page.getByTestId("vorschlag-name")).toContainText("Frau Schulz");
  await expect(page.getByRole("button", { name: "Spielen", exact: true }).first()).toBeVisible();
  await expect(page.getByText(/ungewertet/).first()).toBeVisible();
});

test("die Webseite führt mit „?start=lernen“ gleich in den Kurs, auch beim zweiten Mal", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByTestId("einstiege")
    .getByRole("link", { name: /Ich lerne Schach/ })
    .click();
  await expect(page.getByTestId("ersteschritte")).toBeVisible();
  await expect(page).toHaveURL(/\/app\/$/);
  await page.goto("/app/?start=lernen");
  await expect(page.getByTestId("ersteschritte")).toBeVisible();
});

test("die Kurzwege der installierten App öffnen Tagesaufgabe und Spielen", async ({ page }) => {
  await starteImBrowser(page);
  await page.goto("/app/#tagesaufgabe");
  await expect(page.getByRole("heading", { name: "Tagesaufgabe", level: 1 })).toBeVisible();
  await page.goto("about:blank");
  await page.goto("/app/#spielen");
  await expect(page.getByRole("heading", { name: "Spielen", level: 1 })).toBeVisible();
});

test("Erinnerung: Die Einstellung legt eine Kalenderdatei mit der gewählten Zeit an", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page.getByRole("button", { name: "Profil", exact: true }).click();
  await page.getByRole("button", { name: /^Einstellungen/ }).click();
  await page.getByRole("tab", { name: "Bedienung" }).click();
  const zeile = page.getByTestId("erinnerung");
  await zeile.getByRole("radio", { name: "Mo–Fr" }).click();
  await zeile.getByLabel("Um").fill("19:30");
  const [datei] = await Promise.all([
    page.waitForEvent("download"),
    zeile.getByRole("button", { name: "In den Kalender" }).click(),
  ]);
  expect(datei.suggestedFilename()).toBe("schach-erinnerung.ics");
  await expect(zeile.getByRole("status")).toContainText("schach-erinnerung.ics");
});
