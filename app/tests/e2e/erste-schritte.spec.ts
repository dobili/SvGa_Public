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
  await expect(page.getByText(/noch nicht der gesuchte/)).toBeVisible();
  await page.getByRole("button", { name: "Noch einmal" }).click();
  await tippe(page, "c7", "g7");
  await expect(page.getByText("Richtig!")).toBeVisible();
  const befunde = await new AxeBuilder({ page }).analyze();
  expect(befunde.violations).toEqual([]);
});

test("375 × 667: In jeder Lektion ist das ganze Brett zu sehen, nach der Lösung „Weiter“", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await starteImBrowser(page);
  const leiste = page.getByRole("navigation", { name: "Hauptbereiche" });
  const verdeckt: string[] = [];
  for (const lektion of LEKTIONEN.split(",")) {
    await page.goto("/app/?start=lernen");
    await page.getByTestId(`lektion-${lektion}`).click();
    const brett = await page.getByTestId("lektion").locator(".brettbereich").boundingBox();
    const oben = (await leiste.boundingBox())?.y ?? 0;
    if (!brett || brett.y + brett.height > oben) verdeckt.push(lektion);
  }
  expect(verdeckt, "unterste Reihe hinter der Leiste").toEqual([]);
  await page.goto("/app/?start=lernen");
  await page.getByTestId("lektion-matt").click();
  await tippe(page, "c7", "g7");
  const weiter = page.getByRole("button", { name: "Weiter", exact: true });
  await expect(async () => {
    const knopf = await weiter.boundingBox();
    const oben = (await leiste.boundingBox())?.y ?? 0;
    expect((knopf?.y ?? oben) + (knopf?.height ?? 1)).toBeLessThanOrEqual(oben);
  }).toPass({ timeout: 5000 });
  await weiter.click();
  await expect(page.getByTestId("lektion-auftrag")).toBeInViewport({ ratio: 1 });
});

test("nach allen Lektionen wartet die erste Partie gegen den leichtesten Bot", async ({ page }) => {
  await page.addInitScript((lektionen) => {
    localStorage.setItem("svga.ersteSchritte", lektionen);
  }, LEKTIONEN);
  await starteImBrowser(page, { tourAngebot: true });
  await page.getByRole("button", { name: "Ich lerne Schach gerade erst" }).click();
  await page.getByRole("button", { name: "Zur ersten Partie" }).click();
  await expect(page.getByTestId("vorschlag-name")).toContainText("Kiki");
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
