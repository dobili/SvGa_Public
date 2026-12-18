/**
 * Oberflächentest „Varianten in der App“ (Freigabe des Autors 14.12.2026): Seite „Varianten“ unter
 * Spielen mit Schlössern, aufklappbarer Regelerklärung, Spiel gegen einen zweiten Spieler und
 * Blindschach gegen die Engine.
 *
 * Rolle im Gesamtbild: prüft den Weg eines Lesers ohne Spielstand. Blindschach und Schach960 sind
 * immer frei, Drei-Schach trägt sein Schloss mit dem Freischaltziel. Gegen einen zweiten Spieler
 * zieht kein Bot: Nach dem Zug von Weiß kann Schwarz am selben Brett ziehen. Im Blindschach sind
 * die Figuren verborgen (App.tsx, rahmen-blindschach).
 * Abhängigkeiten: tests/e2e/hilfen.ts, tests/e2e/spielenhilfen.ts.
 */
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";
import { oeffneSpielen, oeffneSpielseite } from "./spielenhilfen";

test.use({ viewport: { width: 390, height: 844 } });

/** Öffnet Spielen → Varianten. */
async function oeffneVarianten(seite: Page): Promise<void> {
  await starteImBrowser(seite);
  await oeffneSpielen(seite);
  await oeffneSpielseite(seite, "varianten");
  await expect(seite.getByTestId("spielvarianten")).toBeVisible();
}

/** Tippt einen Zug (UCI ohne Umwandlung) auf dem Brett der Partie. */
async function tippeZug(seite: Page, uci: string): Promise<void> {
  const brett = seite.getByTestId("partie");
  const feld = (name: string) => brett.getByRole("button", { name: new RegExp(`^${name}(,|$)`) });
  await feld(uci.slice(0, 2)).click();
  await feld(uci.slice(2, 4)).click();
}

test("Schlösser und Regelerklärung zum Aufklappen", async ({ page: seite }) => {
  await oeffneVarianten(seite);
  await expect(seite.getByTestId("variante-blind")).toHaveAttribute("aria-checked", "true");
  const drei = seite.getByTestId("variante-dreischach");
  await expect(drei).toHaveAttribute("aria-disabled", "true");
  await expect(drei).toContainText("Matt");
  const regeln = seite.getByTestId("variantenregeln");
  await expect(regeln).toContainText("Regeln ansehen: Blindschach");
  await expect(regeln.getByText(/keine Figuren/)).toBeHidden();
  await regeln.locator("summary").click();
  await expect(regeln.getByText(/keine Figuren/)).toBeVisible();
  await seite.getByTestId("variante-schach960").click();
  await expect(regeln).toContainText("Schach960");
});

test("Schach960 gegen einen zweiten Spieler: beide ziehen am selben Brett", async ({
  page: seite,
}) => {
  await oeffneVarianten(seite);
  await seite.getByTestId("variante-schach960").click();
  await seite.getByTestId("variantengegner-mensch").click();
  await expect(seite.getByTestId("variantenstaerke-mittel")).toBeHidden();
  await seite.getByRole("button", { name: /Schach960 zu zweit spielen/ }).click();
  await expect(seite.getByTestId("partie")).toBeVisible();
  await expect(seite.getByTestId("variantenregeln")).toBeVisible();
  await tippeZug(seite, "e2e4");
  await tippeZug(seite, "e7e5");
  await tippeZug(seite, "d2d4");
  await expect(seite.getByTestId("partie").getByRole("button", { name: /^d4,/ })).toBeVisible();
});

test("Blindschach gegen die Engine verbirgt die Figuren", async ({ page: seite }) => {
  await oeffneVarianten(seite);
  await seite.getByTestId("variantenstaerke-leicht").click();
  await seite.getByTestId("variantenfarbe-white").click();
  await seite
    .getByRole("button", { name: /Blindschach/ })
    .last()
    .click();
  await expect(seite.getByTestId("partie")).toBeVisible();
  await expect(seite.locator(".rahmen-blindschach")).toBeVisible();
  await expect(seite.locator(".brett-figur").first()).toBeHidden();
});

/** Öffnet die Tour und liest alle Texte bis „Fertig“ (Tourprüfung 18.12.2026). */
async function tourtexte(seite: Page): Promise<string[]> {
  await seite
    .getByRole("button", { name: /Tour zu diesem Bildschirm/ })
    .first()
    .click();
  const karte = seite.getByTestId("tour").getByRole("dialog");
  await expect(karte).toBeVisible();
  const texte: string[] = [];
  for (;;) {
    texte.push((await karte.locator(".tour-text").innerText()).trim());
    const fertig = karte.getByRole("button", { name: "Fertig" });
    if (await fertig.isVisible()) {
      await fertig.click();
      return texte;
    }
    await karte.getByRole("button", { name: "Weiter" }).click();
  }
}

test("Tour auf der Variantenseite und in der Variantenpartie", async ({ page: seite }) => {
  await oeffneVarianten(seite);
  const seitentexte = await tourtexte(seite);
  expect(seitentexte.join(" ")).toContain("Schach mit anderen Regeln");
  expect(seitentexte.join(" ")).toContain("zu zweit am selben Gerät");
  await seite.getByTestId("variante-schach960").click();
  await seite.getByTestId("variantengegner-mensch").click();
  await seite.getByRole("button", { name: /Schach960 zu zweit spielen/ }).click();
  await expect(seite.getByTestId("partie")).toBeVisible();
  const partietexte = (await tourtexte(seite)).join(" ");
  expect(partietexte).toContain("besonderer Bedeutung in dieser Variante");
  expect(partietexte).toContain("Regeln dieser Variante zum Nachlesen");
  expect(partietexte).not.toContain("im Rückblick");
});
