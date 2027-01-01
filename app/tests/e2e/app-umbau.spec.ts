/**
 * Oberflächentest zum Umbau vom 22.12.2026: Das Profil ist eine Übersicht, alles bisherige steht
 * auf Unterseiten; neue Seiten beginnen oben, „Zurück“ findet die alte Stelle; die Suche über die
 * Bildunterschriften; der Weg von der Taktikwertung zum Trainer (die Rechnung prüft taktikwertung.test.ts).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { oeffneProfil, oeffneProfilseite, starteImBrowser } from "./hilfen";

const BILDER = process.env.FILTER_BILDER ?? "test-results/bilder";

const leiste = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Hauptbereiche" })
    .getByRole("button", { name, exact: true });

const hoehe = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

test("Profil: Jede Zeile führt auf ihre Seite und zurück, keine Karte ging verloren", async ({
  page,
}) => {
  await starteImBrowser(page);
  await oeffneProfil(page);
  for (const zeile of ["wertung", "erfolge", "rekorde", "weg", "aussehen", "botalbum", "partien"])
    await expect(page.getByTestId(`profilzeile-${zeile}`)).toBeVisible();
  const inhalt = {
    wertung: ["wertung", "taktikwertung"],
    erfolge: ["erfolge", "themenkarte"],
    rekorde: ["rekordtafel"],
    weg: ["lernpfad-knopf-profil", "ich-fortschritt"],
    aussehen: ["extras"],
    partien: [],
  } as const;
  for (const [seite, karten] of Object.entries(inhalt)) {
    await oeffneProfilseite(page, seite as keyof typeof inhalt);
    for (const karte of karten) await expect(page.getByTestId(karte)).toBeVisible();
    if (seite === "partien")
      await expect(page.getByRole("heading", { name: "Deine Partien" }).last()).toBeVisible();
    await page.locator(".kopfzeile").getByRole("button", { name: "Profil", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Profil", level: 1 })).toBeVisible();
  }
});

test("Neue Seite beginnt oben, „Zurück“ steht wieder an der alten Stelle", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await starteImBrowser(page);
  await leiste(page, "Spielen").click();
  const kachel = page.getByTestId("spielkachel-varianten");
  await kachel.scrollIntoViewIfNeeded();
  const vorher = await hoehe(page);
  expect(vorher).toBeGreaterThan(100);
  await kachel.click();
  await expect(page.getByRole("heading", { name: "Schachvarianten", level: 1 })).toBeVisible();
  await expect.poll(() => hoehe(page)).toBe(0);
  await page.goBack();
  await expect(kachel).toBeVisible();
  await expect.poll(() => hoehe(page)).toBe(vorher);
  // Ein anderer Bereich beginnt ebenfalls oben.
  await leiste(page, "Training").click();
  await expect.poll(() => hoehe(page)).toBe(0);
});

test("Freie Partie: „Mensch“ vorgewählt, mit eigener Stellung spielt wieder der Gegner", async ({
  page,
}) => {
  await starteImBrowser(page);
  await leiste(page, "Spielen").click();
  await page.getByTestId("spielkachel-frei").click();
  const schalter = page.getByRole("switch", { name: /^Mensch/ });
  await expect(schalter).toBeChecked();
  await page.getByText("Eigene Stellung eingeben (FEN)").click();
  await page.getByLabel("Stellung als FEN").fill("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1");
  await page.getByRole("button", { name: "Stellung übernehmen" }).click();
  await expect(schalter).not.toBeChecked();
  await schalter.click();
  await expect(schalter).toBeChecked();
});

test("Freie Partie: Gegner nach dem Aufbauen wechseln, die Stellung bleibt", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await starteImBrowser(page);
  await leiste(page, "Spielen").click();
  await expect(page.getByTestId("spielkachel-frei")).toBeVisible();
  // Das Spiel steht unten in der Leiste; die Kachel dazu wäre doppelt (Wunsch des Autors, 1.1.2027).
  await expect(page.getByTestId("abenteuer-karte-knopf")).toHaveCount(0);
  await page.getByTestId("spielkachel-frei").click();
  await page.getByText("Eigene Stellung eingeben (FEN)").click();
  await page.getByLabel("Stellung als FEN").fill("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1");
  await page.getByRole("button", { name: "Stellung übernehmen" }).click();

  // Über die Zeile auf der Seite: erst die eigene Stufe, dann ein Bot.
  await page.getByTestId("gegnerzeile").click();
  const wahl = page.getByTestId("gegnerwahl");
  await wahl.getByRole("radio", { name: "Eigene Stufe", exact: true }).click();
  await page.screenshot({ path: `${BILDER}/gegnerwahl-stufe.png` });
  const pruefung = await new AxeBuilder({ page }).include('[data-testid="gegnerwahl"]').analyze();
  expect(pruefung.violations.map((v) => v.id)).toEqual([]);
  await wahl.getByRole("button", { name: "Fertig" }).click();
  await expect(page.getByTestId("startleiste")).toContainText("Eigene Stufe");

  // Über „Partie einstellen“ (Tipp auf die Leiste unten), wo der Autor sie gesucht hat.
  await page.getByTestId("startleiste").getByRole("button").first().click();
  const blatt = page.getByTestId("partie-einstellen");
  await blatt.getByTestId("gegnerzeile").click();
  await blatt.getByRole("radio", { name: "Bots", exact: true }).click();
  await blatt.locator("summary").filter({ hasText: "Stufe 3" }).click();
  await blatt.locator(".gegnerstufe[open] .gegnerkachel").first().click();
  await expect(blatt.getByTestId("gegnerzeile")).not.toContainText("Eigene Stufe");
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("startleiste")).not.toContainText("Eigene Stufe");
  await expect(page.locator(".startbrett")).toBeVisible();
  await page.screenshot({ path: `${BILDER}/freie-partie-gegner.png` });
  await page.getByTestId("startleiste").getByRole("button").last().click();
  await expect(page.getByTestId("partie")).toBeVisible();
  // Dieselbe Stellung: zwei Könige und ein Bauer.
  await expect(page.getByTestId("partie").getByRole("img").first()).toBeVisible();
});

test("Suche in den Bildunterschriften: Treffer, Nummer, nichts gefunden", async ({ page }) => {
  await starteImBrowser(page);
  await leiste(page, "Nachschlagen").click();
  await page.getByRole("button", { name: /^Abbildung suchen/ }).click();
  const feld = page.getByRole("searchbox");
  await feld.fill("Fesselung");
  await expect(page.getByText(/^\d+ Abbildungen$/)).toBeVisible();
  await feld.fill("xyzunsinn");
  await expect(page.getByText(/^\d+ Abbildungen$/)).toHaveCount(0);
  await feld.fill("1.26");
  await page.getByRole("button", { name: /Abb\. 1\.26/ }).click();
  await expect(page.getByRole("heading", { name: /Abb\. 1\.26/ })).toBeVisible();
});

test("Taktikwertung: Karte im Profil führt zum Taktiktrainer, erst danach steht dort eine Zahl", async ({
  page,
}) => {
  await starteImBrowser(page);
  await oeffneProfilseite(page, "wertung");
  const karte = page.getByTestId("taktikwertung");
  await expect(karte.getByTestId("taktikwertung-zahl")).toHaveCount(0);
  await karte.getByRole("button", { name: "Zum Taktiktrainer" }).click();
  await expect(page.getByRole("heading", { name: /Taktik/, level: 1 })).toBeVisible();
  await expect(page.getByTestId("taktikwertung-zeile")).toHaveCount(0);
});
