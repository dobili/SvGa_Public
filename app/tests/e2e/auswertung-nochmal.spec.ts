/**
 * Oberflächentest „Nochmal versuchen“ an den Fehlerkarten der Zeitleiste (Empfehlung Q5-1a).
 * Eingespielt wird die ausgewertete Opernpartie gegen Derya (auswertungpartie.ts): Am Patzer
 * 12. O-O-O?? öffnet der Knopf ein Brett mit der Stellung davor. Wer den Fehler wiederholt, bekommt
 * erst einen Hinweis aus der Denkroutine (Kapitel 12), beim zweiten Mal die Lösung 12. Lxd7+ mit
 * goldenem Pfeil; „Von vorn“ und 12. Lxd7+ gilt als gefunden. Die Partie bleibt unverändert. An
 * 8. Sc3? kommt der Hinweis der Finde-Kategorie F4 (Kapitel 1, Angreifer und Verteidiger zählen).
 * Alle Züge hier urteilt die App ohne Engine (bester Zug oder gespielter Fehlerzug).
 */
import { expect, test, type Locator, type Page } from "@playwright/test";
import { oeffnePartie } from "./auswertungpartie";
import { starteImBrowser } from "./hilfen";

/** Ein Feld auf dem Brett des Versuchs. */
const feld = (bereich: Locator, name: string) =>
  bereich.locator(".brett-tasten").getByRole("button", { name: new RegExp(`^${name}(,|$)`) });

async function ziehe(bereich: Locator, von: string, nach: string): Promise<void> {
  await feld(bereich, von).click();
  await feld(bereich, nach).click();
}

async function oeffne(page: Page, zug: string, art: string): Promise<Locator> {
  await page.setViewportSize({ width: 393, height: 851 });
  await starteImBrowser(page);
  await oeffnePartie(page, "dunkel");
  const karte = page.getByTestId(`moment-${art}`).filter({ hasText: zug });
  await karte.getByRole("button", { name: "Nochmal versuchen" }).click();
  const bereich = page.getByTestId("nochmal");
  await expect(bereich).toBeVisible();
  await expect(bereich).toContainText(`Die Stellung vor ${zug}`);
  return bereich;
}

test("Nochmal versuchen an 12. O-O-O??: Hinweis, Lösung, gefunden", async ({ page }) => {
  const bereich = await oeffne(page, "12. O-O-O??", "fehler");
  const pfeile = bereich.locator(".brett svg polygon");
  await ziehe(bereich, "e1", "c1");
  await expect(bereich.getByTestId("nochmal-falsch")).toContainText("O-O-O ist nicht besser");
  const hinweis = bereich.getByTestId("nochmal-hinweis");
  await expect(hinweis).toContainText("Schachs, Schläge, Drohungen");
  await expect(hinweis).toContainText("(Kapitel 12, Denkroutine)");
  await expect(pfeile).toHaveCount(1);
  await ziehe(bereich, "e1", "c1");
  await expect(bereich.getByTestId("nochmal-loesung")).toContainText("Die Lösung ist Lxd7+");
  await expect(pfeile).toHaveCount(2);
  await bereich.getByRole("button", { name: "Von vorn" }).click();
  await expect(pfeile).toHaveCount(0);
  await ziehe(bereich, "b5", "d7");
  await expect(bereich.getByTestId("nochmal-gefunden")).toHaveText(
    "Gefunden! Lxd7+ ist der beste Zug.",
  );
  await expect(pfeile).toHaveCount(1);
  // Die Partie bleibt: dieselben Karten, 12. O-O-O?? steht weiter als Patzer da.
  await expect(page.getByTestId("zeitleiste").locator("li[data-testid^='moment-']")).toHaveCount(7); // mit Mittelspielkarte (Q15-1) und „Partie entschieden“ (N3411)
  await expect(page.getByTestId("moment-fehler").filter({ hasText: "12. O-O-O??" })).toHaveCount(1);
  await bereich.getByRole("button", { name: "Schließen" }).click();
  await expect(bereich).toBeHidden();
});

test("Nochmal versuchen an 8. Sc3?: Hinweis der Finde-Kategorie F4", async ({ page }) => {
  // Bei den Fehlern der Engine gibt es keinen Knopf: Nur eigene Fehler lohnen den zweiten Versuch.
  await page.setViewportSize({ width: 393, height: 851 });
  const bereich = await oeffne(page, "8. Sc3?", "abweichung");
  await expect(
    page.getByTestId("moment-engine").getByRole("button", { name: "Nochmal versuchen" }),
  ).toHaveCount(0);
  await ziehe(bereich, "b1", "c3");
  const hinweis = bereich.getByTestId("nochmal-hinweis");
  await expect(hinweis).toHaveAttribute("data-kennung", "F4");
  await expect(hinweis).toContainText("Zähle Angreifer und Verteidiger");
  await expect(hinweis).toContainText("(Kapitel 1, Angreifer und Verteidiger zählen)");
});
