/**
 * Oberflächentest der Bedienung des Wikis im Dashboard (Wunsch des Autors 20.12.2026, Bedienung
 * zuerst): Seitenleiste mit Baum, Verlauf zugeklappt, „Hier anfangen“ mit Diagramm, interner Link
 * und Zurück über den Browserverlauf, Inhaltsverzeichnis und Brotkrumen, breite Tabellen und Code
 * zum Wischen auf dem Handy. Playwright beantwortet /api/admin/* selbst (wie admin.spec.ts).
 *
 * Fotos für den Autor: Mit WIKI_FOTOS=ORDNER entstehen Bilder bei 390 × 844 und 1280 × 800; mit
 * WIKI_DATEN=DATEI.json (Seiten beider Wikis aus pipeline.wiki, Form { app: [...], spiel: [...] })
 * zeigen sie die echten Seiten statt der kleinen Testseiten. Die Fotos bleiben lokal.
 */
import { readFileSync } from "node:fs";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { FOTOSTELLEN, TESTSEITEN, type Testseite } from "./wikitestseiten";

const DATEN: Record<string, Testseite[]> = process.env.WIKI_DATEN
  ? (JSON.parse(readFileSync(process.env.WIKI_DATEN, "utf8")) as Record<string, Testseite[]>)
  : TESTSEITEN;

/** Beantwortet Übersicht, Meldungen, Liste, Seite und Suche aus `daten`. */
async function bildeNach(page: Page, daten: Record<string, Testseite[]>): Promise<void> {
  await page.route("**/api/admin/uebersicht", (route) =>
    route.fulfill({
      json: {
        wer: "autor@example.org",
        neuesterBericht: null,
        laeufe: [],
        zahlen: [],
        eingerichtet: { mail: true, turnstile: true, bericht: true },
      },
    }),
  );
  await page.route("**/api/admin/meldungen**", (route) =>
    route.fulfill({ json: { meldungen: [] } }),
  );
  await page.route("**/api/admin/wiki**", (route) => {
    const url = new URL(route.request().url());
    const seiten = daten[url.searchParams.get("wiki") ?? "app"] ?? [];
    if (url.pathname.endsWith("/seite")) {
      const seite = seiten.find((s) => s.pfad === url.searchParams.get("pfad"));
      return seite ? route.fulfill({ json: { seite } }) : route.fulfill({ status: 404, json: {} });
    }
    if (url.pathname.endsWith("/suche")) {
      const begriff = (url.searchParams.get("q") ?? "").toLowerCase();
      const treffer = seiten
        .filter((s) => s.inhalt.toLowerCase().includes(begriff))
        .slice(0, 8)
        .map((s) => {
          const stelle = s.inhalt.toLowerCase().indexOf(begriff);
          return {
            ...s,
            ausschnitt: `… ${s.inhalt.slice(Math.max(0, stelle - 40), stelle + 60)} …`,
          };
        });
      return route.fulfill({ json: { treffer } });
    }
    // Die Liste trägt keinen Inhalt (wie worker/wiki.ts).
    const liste = seiten.map((s) =>
      Object.fromEntries(Object.entries(s).filter(([k]) => k !== "inhalt")),
    );
    return route.fulfill({ json: { seiten: liste } });
  });
}

test("Wiki: Baum, interner Link, Zurück, Tabelle und Code zum Wischen", async ({ page }) => {
  await bildeNach(page, TESTSEITEN);
  await page.goto("/admin/?wiki=app");
  const leiste = page.getByTestId("wiki-leiste");
  await expect(leiste.getByRole("link", { name: "Regelwerk" })).toBeVisible();
  // Verlauf ist zugeklappt, der Baum hängt Unterseiten unter ihre Übersicht.
  await expect(leiste.getByRole("link", { name: "Fortschritt" })).toBeHidden();
  await expect(leiste.getByRole("link", { name: "Wege" })).toBeHidden();
  await leiste.getByRole("button", { name: "Regelwerk", exact: true }).click();
  await expect(leiste.getByRole("link", { name: "Wege" })).toBeVisible();
  // „Hier anfangen“ mit Diagramm (mermaid, erst bei Bedarf geladen).
  await page.getByTestId("wiki-hier-anfangen").click();
  await expect(page.getByTestId("wiki-diagramm").locator("svg")).toBeVisible({ timeout: 15_000 });
  // Interner Link öffnet die Seite im selben Tab, Zurück im Browser führt zurück.
  await page.getByTestId("wiki-seite").getByRole("link", { name: "Regelwerk" }).click();
  await expect(page).toHaveURL(/seite=projekt%2Fregelwerk/);
  const seite = page.getByTestId("wiki-seite");
  await expect(seite.getByRole("navigation", { name: "Inhalt" })).toBeVisible();
  await expect(seite.getByRole("navigation", { name: "Du bist hier" })).toContainText("Projekt");
  // Breite Tabelle und Code laufen waagrecht weiter statt umzubrechen.
  const tabelle = seite.locator(".admin-tabelle").first();
  expect(await tabelle.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
  const code = seite.locator("pre.admin-code").first();
  expect(await code.evaluate((e) => getComputedStyle(e).whiteSpace)).toBe("pre");
  await page.goBack();
  await expect(page).toHaveURL(/seite=start%2Fhier-anfangen/);
  await seite.getByRole("button", { name: "Zurück", exact: true }).click();
  await expect(page).toHaveURL(/\?wiki=app$/);
});

/** Fotos einer Größe nach FOTOSTELLEN. */
async function fotos(browser: Browser, breite: number, hoehe: number, ordner: string) {
  const kontext = await browser.newContext({
    viewport: { width: breite, height: hoehe },
    deviceScaleFactor: 2,
  });
  const page = await kontext.newPage();
  await bildeNach(page, DATEN);
  for (const stelle of FOTOSTELLEN) {
    await page.goto(stelle.adresse);
    await expect(page.getByTestId("wiki")).toBeVisible();
    await stelle.vorher?.(page);
    await page.waitForTimeout(stelle.warten ?? 400);
    await page.screenshot({ path: `${ordner}/${breite}x${hoehe}-${stelle.name}.png` });
  }
  await kontext.close();
}

test("Wiki: Fotos für den Autor", async ({ browser }) => {
  const ordner = process.env.WIKI_FOTOS;
  test.skip(!ordner, "nur mit WIKI_FOTOS");
  test.setTimeout(180_000);
  await fotos(browser, 390, 844, ordner as string);
  await fotos(browser, 1280, 800, ordner as string);
});
