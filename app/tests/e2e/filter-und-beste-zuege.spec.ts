/**
 * Oberflächentests zu zwei Wünschen des Autors vom 1.1.2027: Filter nach Namen in den
 * Auswahllisten der Eröffnungen und „die drei besten Züge“ am Bildschirm „Variante“ (echte Engine).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { oeffneTrainer, starteImBrowser } from "./hilfen";
import { oeffneEroeffnungswahl, oeffneSpielen } from "./spielenhilfen";

const BILDER = process.env.FILTER_BILDER ?? "test-results/bilder";
/** So lange darf die Engine auf langsamen Prüfrechnern für eine Stellung brauchen. */
const ENGINE_FRIST = 60_000;

/** Kein waagrechtes Rollen und keine Verstöße gegen die Barrierefreiheit im Bereich. */
async function pruefeBild(seite: Page, bereich: string): Promise<void> {
  const ueberstand = await seite.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(ueberstand).toBeLessThanOrEqual(0);
  const ergebnis = await new AxeBuilder({ page: seite }).include(bereich).analyze();
  expect(ergebnis.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html}`))).toEqual([]);
}

test("Trainer: „London“ zeigt nur Eröffnungen mit London im Namen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await starteImBrowser(page);
  await oeffneTrainer(page, "repertoire");
  await page.getByTestId("repertoire-praxis").getByRole("checkbox").check();
  const klappe = page.getByTestId("staerkewahl");
  const filter = klappe.getByTestId("namensfeld");
  await filter.fill("London");
  const treffer = klappe.getByTestId("staerketreffer");
  await expect(treffer.getByRole("button", { name: /^London-System/ })).toBeVisible();
  await expect(treffer.getByRole("button", { name: /London Defense/ })).toBeVisible();
  await expect(klappe.getByText("Italienische Partie")).toBeHidden();
  await treffer.getByRole("button", { name: /London Defense/ }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${BILDER}/filter-praxis.png` });
  await pruefeBild(page, '[data-testid="staerkewahl"]');
  await treffer.getByRole("button", { name: /^London-System/ }).click();
  await expect(page.getByTestId("repertoire-praxisanzahl")).toHaveText("1 gewählt");
  await filter.fill("xyzxyz");
  await expect(klappe.getByText("Kein Name passt.")).toBeVisible();
  await filter.fill("");
  await expect(klappe.getByText("Italienische Partie").first()).toBeVisible();
});

test("Trainer: Zeile „Eröffnung“ aus dem Buch mit Filter", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await starteImBrowser(page);
  await oeffneTrainer(page, "abweichung");
  const zeile = page.getByTestId("zeile-eroeffnung");
  await zeile.click();
  await page.getByTestId("namensfeld").fill("span");
  const liste = page.locator(".namensliste");
  await expect(liste.getByRole("button")).toHaveCount(1);
  await page.screenshot({ path: `${BILDER}/filter-zeile.png` });
  await liste.getByRole("button").click();
  await expect(zeile).toContainText("Spanische Partie (Ruy Lopez)");
  await expect(page.getByTestId("namensfeld")).toHaveCount(0);
});

test("Partie: Filter über Buch und Praxis legt die Eröffnung fest", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneSpielen(page);
  await oeffneEroeffnungswahl(page);
  const wahl = page.getByTestId("eroeffnungswahl");
  await wahl.getByTestId("namensfeld").first().fill("caro");
  await wahl.locator(".namensliste").getByRole("button").first().click();
  await expect(page.locator("#eroeffnung")).toHaveValue(/Caro/);
});

test("Variante: die drei besten Züge ein- und ausblenden, ohne Varianten anzulegen", async ({
  page,
}) => {
  test.setTimeout(ENGINE_FRIST * 3);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await starteImBrowser(page);
  await page.getByRole("navigation").getByRole("button", { name: "Training" }).click();
  await page.getByTestId("kachel-varianten").getByRole("button").click();
  await page.getByRole("button", { name: "PGN einlesen" }).click();
  const feld = page.getByTestId("varianten-einfuegen");
  await feld.getByLabel("PGN oder FEN").fill("1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# *");
  await feld.getByRole("button", { name: "Einlesen und speichern" }).click();
  const schalter = page.getByTestId("kandidatenschalter");
  const zeile = page.getByTestId("kandidaten");
  await expect(schalter).toHaveAttribute("aria-pressed", "false");
  await expect(zeile).toHaveCount(0);
  const zuege = await page.getByTestId("variantenzeile").textContent();
  // Nach 4. Dxf7# gibt es keinen Zug; davor ist das Matt der beste von dreien.
  await page.getByRole("button", { name: "Zum Ende" }).click();
  await schalter.click();
  await expect(zeile).toHaveText("Hier gibt es keinen Zug mehr.");
  await page.getByRole("button", { name: "Einen Halbzug zurück" }).click();
  await expect(zeile.getByRole("listitem").first()).toHaveText("1.Dxf7##1", {
    timeout: ENGINE_FRIST,
  });
  await expect(zeile.getByRole("listitem")).toHaveCount(3);
  await zeile.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 200);
  await page.screenshot({ path: `${BILDER}/beste-zuege.png` });
  await pruefeBild(page, '[data-testid="variante"]');
  expect(await page.getByTestId("variantenzeile").textContent()).toBe(zuege);
  // Der Schalter bleibt nach dem Neuladen an, ein Tipp blendet die Zeile aus.
  await page.reload();
  await page.getByRole("navigation").getByRole("button", { name: "Training" }).click();
  await page.getByTestId("kachel-varianten").getByRole("button").click();
  await page.getByTestId("variantenkarte").getByRole("button").first().click();
  await expect(schalter).toHaveAttribute("aria-pressed", "true");
  await schalter.click();
  await expect(zeile).toHaveCount(0);
});
