/**
 * Oberflächentest „Mit Ziel ausspielen“ (Empfehlung Q5-1c): Eine Abbildung mit Ziel zeigt den
 * Knopf, die Zielpartie nennt den Auftrag, ein Matt erreicht das Ziel, ein anderer Zug verfehlt es.
 *
 * Rolle im Gesamtbild: Prüft Abbildung → Zielpartie (ui/bildschirme/Zielpartie.tsx) mit echter
 * Engine. Abb. 8.6 (Dame gegen König, Weiß am Zug) ist laut Tablebase gewonnen und matt in einem
 * Zug (Dg7#), so bleibt der Test kurz. Abb. 1.1 (Grundstellung) hat kein Ziel und keinen Knopf.
 * Abhängigkeiten: tests/e2e/hilfen.ts, inhalte/de/trainer/abbildungsziele.json.
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneAbbildung, starteImBrowser } from "./hilfen";

/** Die Engine rechnet ihre Antwort etwa 1,2 Sekunden; auf langsamen Rechnern länger. */
const ENGINE_FRIST_MS = 30_000;

const feld = (seite: Page, name: string) =>
  seite.locator(".brett-tasten").getByRole("button", { name: new RegExp(`^${name}(,|$)`) });

async function ziehe(seite: Page, von: string, nach: string): Promise<void> {
  await feld(seite, von).click();
  await feld(seite, nach).click();
}

/** Öffnet Abb. 8.6 und von dort die Zielpartie. */
async function oeffneZielpartie(seite: Page): Promise<void> {
  await starteImBrowser(seite);
  await oeffneAbbildung(seite, "8.6", "8.6");
  await seite.getByTestId("mit-ziel").click();
  await expect(seite.getByTestId("zielpartie-auftrag")).toHaveText(
    "Weiß: Setze matt in einem Zug.",
  );
  await expect(seite.getByTestId("zielpartie")).toContainText("Tablebase");
  await expect(seite.getByTestId("zielpartie")).toContainText("Zählt nicht zur Wertung.");
}

test("Mit Ziel ausspielen: Matt in einem Zug erreicht das Ziel", async ({ page }) => {
  await oeffneZielpartie(page);
  await ziehe(page, "c7", "g7");
  const ergebnis = page.getByTestId("zielpartie-ergebnis");
  await expect(ergebnis).toContainText("Matt! Ziel erreicht.");
  await expect(ergebnis).toHaveClass(/gut/);
  await page.getByRole("button", { name: "Noch einmal" }).click();
  await expect(page.getByTestId("zielpartie-status")).toHaveText("Du bist am Zug.");
});

test("Mit Ziel ausspielen: ohne Matt ist das Ziel verfehlt", async ({ page }) => {
  await oeffneZielpartie(page);
  await ziehe(page, "c7", "c8");
  const ergebnis = page.getByTestId("zielpartie-ergebnis");
  await expect(ergebnis).toContainText("Kein Matt", { timeout: ENGINE_FRIST_MS });
  await expect(ergebnis).toHaveClass(/schlecht/);
});

test("Mit Ziel ausspielen: kein Knopf an einer Abbildung ohne Ziel", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneAbbildung(page, "1.1", "1.1");
  await expect(page.getByRole("button", { name: "Gegen die Engine spielen" })).toBeVisible();
  await expect(page.getByTestId("mit-ziel")).toHaveCount(0);
});
