/**
 * Oberflächentests für AP 2: alle Kapitel sind da, Lehrbilder ohne König bieten keine Engine an.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  klappeAbschnittAuf,
  ladeMitSprung,
  oeffneAbbildung,
  oeffneAussehen,
  starteImBrowser,
} from "./hilfen";

test("Lehrbild ohne König (Abb. 0.3): Zählen ja, Engine nein", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneAbbildung(page, "0.3", "0.3");
  await expect(page.getByRole("button", { name: "Zählen" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Engine", exact: true })).toHaveCount(0);
  await expect(page.getByText("Lehrbild ohne König")).toBeVisible();
});

test("Abbildungen aus späteren Kapiteln öffnen (Abb. 7.13, 12.1)", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneAbbildung(page, "7.13", "7.13");
  await page.getByRole("button", { name: "Zurück", exact: true }).click();
  await oeffneAbbildung(page, "12,1", "12.1");
});

test("Kapitelübersicht: Kapitel 2 mit kleinen Brettern, Tipp öffnet die Abbildung", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page.getByRole("button", { name: /Klassische Eröffnungssysteme/ }).click();
  await expect(page.getByRole("heading", { name: "Kapitel 2" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /2\.2 Die Spanische Partie/ })).toBeVisible();
  await page.screenshot({ path: "test-results/bilder/kapitel-2.png" });
  await klappeAbschnittAuf(page, "2.3");
  // Ohne das Kästchen „als angesehen abhaken“ daneben (0.2.27).
  await page.getByRole("button", { name: /^Abb\. 2\.20(?!.*abhaken)/ }).click();
  await expect(page.getByRole("heading", { name: "Abb. 2.20" })).toBeVisible();
  await page.getByRole("button", { name: "Zurück", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Kapitel 2" })).toBeVisible();
});

test("Nachschlagen: Glossar suchen, Stelle öffnen; Denkroutine; Abhakliste mit Lernzielen", async ({
  page,
}) => {
  await starteImBrowser(page);
  const leiste = page.getByRole("navigation", { name: "Hauptbereiche" });
  await leiste.getByRole("button", { name: "Nachschlagen" }).click();
  await page.getByRole("button", { name: /^Glossar/ }).click();
  await page.getByRole("searchbox", { name: "Begriff suchen" }).fill("abschneid");
  await page.getByRole("button", { name: "Abschneiden", exact: true }).click();
  await expect(page.getByText("Im Turmendspiel: Der Turm sperrt")).toBeVisible();
  await page.getByRole("button", { name: "Abschnitt 9.1", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Abb. 9.1" })).toBeVisible();
  await leiste.getByRole("button", { name: "Nachschlagen" }).click();
  await page.getByRole("button", { name: /^Denkroutine/ }).click();
  await expect(page.getByText("Stellung erfassen.")).toBeVisible();
  await expect(page.getByText("Sicherheitsblick.")).toBeVisible();
  await page.getByText("Mittelspiel").click();
  await expect(page.getByText("den Plan des Gegners (Kap. 6)")).toBeVisible();
  await page.screenshot({ path: "test-results/bilder/denkroutine.png", fullPage: true });
  await leiste.getByRole("button", { name: "Nachschlagen" }).click();
  await page.getByRole("button", { name: /^Gesamt-Checkliste/ }).click();
  // Kapitel 1 aufklappen, einen Punkt aus dem Buch abhaken; der Haken übersteht ein Neuladen.
  const karte = page.getByTestId("lernkarte-1");
  await karte.getByText("Was passiert jetzt?").click();
  const punkt = karte.getByRole("checkbox", {
    name: "die drei Eröffnungsziele an einer Stellung prüfen",
  });
  await punkt.check();
  await expect(karte).toContainText("1/6");
  await expect(page.getByTestId("lernstand-gesamt")).toContainText("1 von");
  await page.screenshot({ path: "test-results/bilder/checkliste.png", fullPage: true });
  await page.reload();
  await leiste.getByRole("button", { name: "Nachschlagen" }).click();
  await page.getByRole("button", { name: /^Gesamt-Checkliste/ }).click();
  await expect(page.getByTestId("lernkarte-1")).toContainText("1/6");
  await page.getByTestId("lernkarte-1").getByText("Was passiert jetzt?").click();
  await page.getByRole("button", { name: "Zu Kapitel 1" }).click();
  await expect(page.getByRole("heading", { name: "Kapitel 1" })).toBeVisible();
  // Die Trainingsseite des Kapitels steht seit „Training neu“ (31.10.2026) in der Kapitelübersicht.
  await expect(
    page.getByTestId("kapitel-training").getByRole("link", {
      name: "Training zu diesem Kapitel (Website)",
    }),
  ).toHaveAttribute("href", "/training/kap01/");
});

test("Training zeigt alle Trainer, „Dein Aussehen“ ändert die Brettfarben", async ({ page }) => {
  await starteImBrowser(page);
  const leiste = page.getByRole("navigation", { name: "Hauptbereiche" });
  await leiste.getByRole("button", { name: "Training" }).click();
  // Seit „Training neu“ (Entwurf C2, 31.10.2026): je Teil des Buches eine Wischreihe mit Karten.
  await expect(page.getByTestId("trainerreihe-grundlagen")).toContainText(
    "Kapitel 0–1 · 3 Trainer",
  );
  const zaehltrainer = page.getByTestId("trainer-zaehlen");
  await expect(zaehltrainer).toContainText("Zähltrainer");
  await expect(zaehltrainer).toContainText("neu · Kap. 1");
  await expect(zaehltrainer.getByRole("button", { name: /^Zähltrainer/ })).toBeVisible();
  // Ein Trainer für zwei Kapitel steht einmal, mit beiden Kapiteln.
  await expect(page.getByTestId("trainer-abweichung")).toHaveCount(1);
  await expect(page.getByTestId("trainer-abweichung")).toContainText("Kap. 2–3");
  await expect(page.getByTestId("trainer-dreissigMinuten").getByRole("button")).toBeVisible();
  await expect(page.getByText("folgt mit einem Update")).toHaveCount(0);
  await expect(page.getByTestId("trainer-denkroutine")).toContainText("Denkroutine-Trainer");
  await expect(page.getByTestId("kachel-kapitel").locator('a[href="/training/"]')).toBeVisible();
  // Brett und Figuren wählt man seit 7.11.2026 in der Profilkarte „Dein Aussehen“.
  let karte = await oeffneAussehen(page, "Brett");
  await karte.getByRole("button", { name: "Ahorn & Nussbaum: antippen zum Anlegen" }).click();
  await expect(karte.getByTestId("wahl-brett-holz")).toHaveAttribute("aria-pressed", "true");
  await leiste.getByRole("button", { name: "Buch" }).click();
  await oeffneAbbildung(page, "1.26", "1.26");
  await expect(
    page.locator('.brett pattern image[href$="holz/dunkel.webp"]').first(),
  ).toBeAttached();
  // Materialbretter (seit 0.2.84) liegen als ganzes Brettbild unter den Figuren.
  karte = await oeffneAussehen(page, "Brett");
  await karte.getByTestId("wahl-brett-marmor-gruen").click();
  await leiste.getByRole("button", { name: "Buch" }).click();
  await oeffneAbbildung(page, "1.26", "1.26");
  await expect(
    page.locator('.brett image[href$="bretter/marmor-gruen.webp"]').first(),
  ).toBeAttached();
});

test("Barrierefreiheit: Training, Nachschlagen, Einstellungen, Kapitelübersicht", async ({
  page,
}) => {
  await starteImBrowser(page);
  const leiste = page.getByRole("navigation", { name: "Hauptbereiche" });
  const schwer = async () =>
    (await new AxeBuilder({ page }).analyze()).violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
  for (const bereich of ["Training", "Nachschlagen", "Profil"]) {
    await leiste.getByRole("button", { name: bereich }).click();
    expect(await schwer()).toEqual([]);
  }
  await leiste.getByRole("button", { name: "Buch" }).click();
  await page.getByRole("button", { name: /Grundprinzipien des Schachs/ }).click();
  expect(await schwer()).toEqual([]);
});

test("Sprung auf eine Abbildung aus einem Kapitel, das es nicht gibt, nennt die falsche Nummer", async ({
  page,
}) => {
  // Bug-Test 1.11.2026: #abb-99.99 meldete „Die Buchdaten konnten nicht geladen werden“, als wäre
  // die Installation kaputt.
  await starteImBrowser(page);
  await ladeMitSprung(page, "/app/#abb-99.99");
  await expect(page.getByText("Abbildung 99.99 gibt es nicht.")).toBeVisible();
  await expect(page.getByTestId("ladefehler")).toHaveCount(0);
});

test("Kapiteldaten fehlen (erster Start ohne Netz): Satz mit nächstem Schritt und „Neu laden“", async ({
  page,
  context,
}) => {
  // Politur 12/2026: vorher nur „… konnten nicht geladen werden: TypeError: Failed to fetch“.
  await context.route("**/daten/de/a1/kap01.json", (route) => route.abort());
  await starteImBrowser(page);
  await page.getByLabel("Abbildung öffnen").fill("1.26");
  await page.getByRole("button", { name: "Öffnen", exact: true }).click();
  const meldung = page.getByTestId("ladefehler");
  await expect(meldung).toContainText("Internetverbindung");
  await expect(meldung.getByRole("button", { name: "Neu laden" })).toBeVisible();
  await expect(meldung).toContainText("Technische Angabe");
});
