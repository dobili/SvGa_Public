/**
 * Oberflächentests der Ordenkunst (Wunsch des Autors, 30.10.2026): Ein seit dem letzten Start neu
 * verdienter Orden erscheint in der Startanimation unter dem Titel, fliegt zu „Profil“ und lässt
 * dort einen goldenen Punkt, der beim Öffnen des Profils verschwindet. Im Profil stehen die
 * Abzeichen in Reihen; ein Tipp zeigt die Bedingung.
 */
import { expect, test, type Page } from "@playwright/test";
import { ladeMitSprung, starteImBrowser } from "./hilfen";

const leiste = (page: Page) => page.getByRole("navigation", { name: "Hauptbereiche" });

/** Setzt den Ring „Übungen gelöst“ über die Aufgabenseite zur Probe auf voll. */
async function uebungenVoll(page: Page): Promise<void> {
  await ladeMitSprung(page, "/app/#aufgaben");
  const probe = page.getByTestId("orden-probe");
  await probe.locator("summary").click();
  await probe
    .getByRole("button", { name: "Übungen gelöst: auf 100 % setzen", exact: true })
    .click();
  await page.getByTestId("ringfeier").getByRole("button", { name: "Weiter" }).click();
}

test("Neuer Orden: Startanimation zeigt ihn, er fliegt zu „Profil“, der Punkt bleibt bis zum Profil", async ({
  page,
}) => {
  // Die Startanimation unterdrückt hier niemand per Startskript: Mehrere Startskripte laufen in
  // keiner festen Reihenfolge, und in WebKit galt der Orden so gelegentlich schon als bekannt
  // (Wackler seit 0.3.17, beim Übernehmen von Welle 2 am 31.10.2026 behoben).
  await starteImBrowser(page, { startanimation: true });
  await uebungenVoll(page);
  // Beim letzten Start war nichts verdient, und dieser Start ist der erste der Sitzung.
  await page.evaluate(() => {
    window.localStorage.setItem("svga.ordenBekannt", "");
    window.sessionStorage.removeItem("svga.startanimation.sitzung");
  });
  await page.goto("/app/");
  const stueck = page.getByTestId("startstueck");
  await expect(stueck).toContainText("Neuer Orden");
  await expect(stueck).toContainText("Übungen gelöst");
  await page.waitForTimeout(2200);
  await page.screenshot({ path: "test-results/bilder/ordenkunst-start.png" });
  await expect(page.getByTestId("leiste-orden-neu")).toBeVisible({ timeout: 6000 });
  await expect(page.getByTestId("startanimation")).toHaveCount(0);
  await expect(
    leiste(page).getByRole("button", { name: "Profil: Neues in deiner Sammlung" }),
  ).toBeVisible();
  await leiste(page).getByRole("button", { name: "Profil: Neues in deiner Sammlung" }).click();
  await expect(page.getByTestId("leiste-orden-neu")).toHaveCount(0);
});

test("Profil: Abzeichen im Regal mit eigenem Bild, ein Tipp zeigt die Bedingung", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page.goto("/app/");
  await leiste(page).getByRole("button", { name: "Profil", exact: true }).click();
  await page.getByTestId("profilzeile-erfolge").click();
  // Seit dem Profil neu (31.10.2026) ein Regal zum Wischen in „Deine Erfolge“.
  const gitter = page.getByTestId("erfolge-regal-abzeichen");
  const matt = page.getByTestId("abzeichen-erstesMatt");
  const partie = page.getByTestId("abzeichen-erstePartie");
  await expect(matt.locator('[data-ordenkunst="erstesMatt"]')).toBeVisible();
  // Nebeneinander: dieselbe Höhe, verschiedene Spalten.
  const a = await partie.boundingBox();
  const b = await page.getByTestId("abzeichen-ersterSieg").boundingBox();
  expect(a && b && Math.abs(a.y - b.y) < 2 && b.x > a.x).toBe(true);
  // Seit dem 31.10.2026 öffnet ein Tipp das Infofenster statt einer Zeile unter der Reihe.
  await matt.getByRole("button").click();
  const fenster = page.getByRole("dialog", { name: "Erstes Matt" });
  await expect(fenster.getByTestId("infofenster-bedingung")).toHaveText(
    "Eine Partie durch Matt gewonnen.",
  );
  await page.keyboard.press("Escape");
  await expect(fenster).toHaveCount(0);
  await expect(matt.getByRole("button")).toBeFocused();
  await gitter.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/bilder/ordenkunst-profil.png", fullPage: true });
});
