/**
 * Oberflächentest des Monatsturniers gegen Bots (Wunsch des Autors, 6.12.2026): über die Kachel
 * anmelden, die erste Partie über „Nächste Partie“ beginnen und aufgeben (zählt als Niederlage),
 * danach Stand auf der Karte, eigene Zeile der Tabelle und die sichtbare erste Runde prüfen.
 * Mit TURNIER_FOTOS=ORDNER entstehen Fotos der Seite hell und dunkel im Handy-Maß.
 */
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";

/** Ordner für Fotos (nur lokal, für die Durchsicht); ohne Angabe keine Fotos. */
const FOTOS = process.env.TURNIER_FOTOS;

async function zuSpielen(page: Page): Promise<void> {
  await page
    .getByRole("navigation", { name: "Hauptbereiche" })
    .getByRole("button", { name: "Spielen" })
    .click();
}

async function fotografiere(page: Page, name: string): Promise<void> {
  if (!FOTOS) return;
  for (const schema of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: schema });
    await page.screenshot({ path: `${FOTOS}/${name}-${schema}.png`, fullPage: true });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

test("Monatsturnier: anmelden, Partie aufgeben, Tabelle zählt sie", async ({ page }) => {
  await starteImBrowser(page);
  await zuSpielen(page);
  await page.getByTestId("spielkachel-turnier").click();
  const anmeldung = page.getByTestId("turnier-anmeldung");
  await expect(anmeldung.getByRole("radio", { name: "Schnellschach" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(page.getByTestId("turnier-spanne")).toContainText("Deine Wertung: 600");
  await fotografiere(page, "anmeldung");
  await page.getByTestId("turnier-anmelden").click();

  const karte = page.getByTestId("turnierkarte");
  await expect(karte.getByTestId("turnier-stand")).toContainText("0 von 5 gespielt");
  await expect(page.getByTestId("turniertabelle").locator("tbody tr")).toHaveCount(6);
  await karte.getByRole("button", { name: /^Nächste Partie/ }).click();

  await page.getByRole("button", { name: "Aufgeben" }).click();
  await page.getByRole("button", { name: "Ja, aufgeben" }).click();
  await expect(page.getByTestId("partieende")).toContainText("Du hast aufgegeben.");

  await zuSpielen(page);
  const startkarte = page.getByTestId("turnierkarte");
  await expect(startkarte.getByTestId("turnier-stand")).toContainText("1 von 5 gespielt");
  await startkarte.getByTestId("turnier-zur-tabelle").click();
  const eigene = page.getByTestId("turnier-eigene-zeile");
  // Spalten: Platz, Bild, Name, Punkte, Partien, SB.
  await expect(eigene.locator("td").nth(2)).toHaveText("Du");
  await expect(eigene.locator("td").nth(3)).toHaveText("0");
  await expect(eigene.locator("td").nth(4)).toHaveText("1");
  // Runde 1 ist dran: die eigene Partie und beide Botpartien stehen mit Ergebnis da.
  const runde1 = page.getByTestId("turnier-paarungen").locator("section").first();
  await expect(runde1.locator(".turnier-ergebnis").filter({ hasText: ":" })).toHaveCount(3);
  // Nach dem Neuladen (Start auf „Buch“) bleibt der Stand.
  await page.reload();
  await zuSpielen(page);
  await page.getByTestId("turnier-zur-tabelle").click();
  await expect(page.getByTestId("turnier-eigene-zeile").locator("td").nth(4)).toHaveText("1");
  await fotografiere(page, "tabelle");
  await zuSpielen(page);
  // Warten, bis die Karte nach dem Wechsel fertig gezeichnet ist (scrollIntoViewIfNeeded traf
  // unter Last ein Element, das gerade neu gezeichnet wurde); das Foto nimmt die ganze Seite.
  await expect(page.getByTestId("turnierkarte").getByTestId("turnier-stand")).toContainText(
    "1 von 5 gespielt",
  );
  await fotografiere(page, "spielen");
});
