/**
 * Oberflächentests des Blindschach-Trainers: alle drei Übungen. „Feld sehen“ rechnet jede Antwort
 * nach (ganze Runde richtig), „Stellung merken“ prüft Merkzeit, Ausblenden und die drei Fragen,
 * „Blind ziehen“ die Eingabe ohne Brett: unmöglicher Zug, Lösung zeigen, dann dieselbe Aufgabe
 * mit der Lösung blind ziehen (mit Antwort der Gegenseite bei zwei Zügen) und die Bausteine.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";
import { oeffneTrainer, starteImBrowser, starteUebung, waehleInZeile } from "./hilfen";

const LINIEN = "abcdefgh";
const FELDFRAGEN = 12;

/** Farbe eines Feldes wie im Buch (Kapitel 0): a1 dunkel. */
function farbe(feld: string): "hell" | "dunkel" {
  const summe = LINIEN.indexOf(feld.charAt(0)) + Number(feld.charAt(1)) - 1;
  return summe % 2 === 0 ? "dunkel" : "hell";
}

/** Die richtige Antwort auf eine Frage „Feld sehen“, aus ihrem Wortlaut. */
function feldantwort(frage: string): string {
  const felder = frage.match(/[a-h][1-8]/g) ?? [];
  const [a = "", b = ""] = felder;
  if (frage.startsWith("Welche Farbe")) return farbe(a);
  if (frage.includes("dieselbe Farbe")) return farbe(a) === farbe(b) ? "ja" : "nein";
  const linien = Math.abs(LINIEN.indexOf(a.charAt(0)) - LINIEN.indexOf(b.charAt(0)));
  return linien === Math.abs(Number(a.charAt(1)) - Number(b.charAt(1))) ? "ja" : "nein";
}

async function oeffneBlindschach(page: Page, uebung: string, stufe?: string): Promise<Locator> {
  await starteImBrowser(page);
  await oeffneTrainer(page, "blindschach");
  await expect(page.getByTestId("blindschach-wahl")).toBeVisible();
  if (stufe) await waehleInZeile(page, "zeile-stufe", stufe);
  await starteUebung(page, uebung);
  return page.getByTestId("trainerrunde");
}

test("Feld sehen: zwölf Fragen ohne Brett, alle richtig beantwortet", async ({ page }) => {
  const runde = await oeffneBlindschach(page, "Feld sehen");
  for (let i = 0; i < FELDFRAGEN; i += 1) {
    await expect(runde).toContainText(`Aufgabe ${i + 1} von ${FELDFRAGEN}`);
    const wahl = runde.getByTestId("blind-wahl");
    await expect(page.getByTestId("blind-merkbrett")).toHaveCount(0);
    const frage = (await wahl.locator("legend").textContent()) ?? "";
    await expect(wahl.getByRole("button").first()).toBeFocused();
    await wahl.getByRole("button", { name: feldantwort(frage), exact: true }).click();
    await expect(runde.locator(".meldung.gut")).toBeVisible();
    await expect(runde.getByRole("img", { name: /gefragten Feldern/ })).toBeVisible();
    await runde.getByRole("button", { name: /^(Weiter|Runde auswerten)$/ }).click();
  }
  await expect(page.getByTestId("runde-ende")).toContainText(
    `${FELDFRAGEN} von ${FELDFRAGEN} Aufgaben richtig`,
  );
});

test("Stellung merken: Merkzeit, Ausblenden, drei Fragen, dann die Stellung", async ({ page }) => {
  const runde = await oeffneBlindschach(page, "Stellung merken", "leicht");
  await expect(runde).toContainText("Aufgabe 1 von 5");
  await expect(page.getByTestId("blind-merkbrett")).toBeVisible();
  await expect(page.getByTestId("blind-uhr")).toContainText(/Noch \d+ Sekunden?/);
  // Für Bildschirmleser steht die Stellung als Liste da (das Brett ist nur ein Bild).
  await expect(runde.locator(".nur-vorlesen")).toContainText(/Weiß: K[a-h][1-8]/);
  await page.getByRole("button", { name: "Mehr Zeit" }).click();
  await page.getByTestId("blind-ausblenden").click();
  await expect(page.getByTestId("blind-merkbrett")).toHaveCount(0);
  for (let i = 0; i < 3; i += 1) {
    const wahl = runde.getByTestId("blind-wahl").nth(i);
    await expect(wahl).toBeVisible();
    await wahl.getByRole("button").first().click();
  }
  await expect(runde).toContainText(/Aus dem Buch: Abb\. \d+\.\d+/);
  await expect(runde.getByRole("img", { name: "Stellung zum Einprägen" })).toBeVisible();
  await runde.getByRole("button", { name: "Weiter" }).click();
  await expect(runde).toContainText("Aufgabe 2 von 5");
});

test("Stellung merken: Die Merkzeit läuft ab und blendet von selbst aus", async ({ page }) => {
  await page.clock.install();
  const runde = await oeffneBlindschach(page, "Stellung merken", "leicht");
  await expect(page.getByTestId("blind-merkbrett")).toBeVisible();
  await page.clock.runFor(31_000);
  await expect(page.getByTestId("blind-merkbrett")).toHaveCount(0);
  await expect(runde.getByTestId("blind-wahl").first()).toBeVisible();
});

/**
 * Stellt die Eingabe auf das Textfeld (auf Geräten mit Finger sind die Bausteine Standard) und
 * gibt das Feld zurück.
 */
async function textfeld(page: Page): Promise<Locator> {
  await expect(page.getByTestId("blind-umschalten")).toBeVisible();
  if ((await page.getByTestId("notationstastatur").count()) > 0)
    await page.getByTestId("blind-umschalten").click();
  return page.getByTestId("blind-eingabe");
}

/** Die Züge der Lösung aus der Meldung „Lösung: Td8+ Kxd8 Txd8#“. */
async function loesungszuege(runde: Locator): Promise<string[]> {
  const text = (await runde.locator(".meldung").filter({ hasText: "Lösung:" }).textContent()) ?? "";
  return text
    .replace(/^.*Lösung:\s*/, "")
    .trim()
    .split(/\s+/);
}

test("Blind ziehen: unmöglicher Zug, Lösung zeigen, dann blind lösen und Bausteine", async ({
  page,
}) => {
  const runde = await oeffneBlindschach(page, "Blind ziehen", "leicht");
  await expect(runde).toContainText(/am Zug (gewinnt|setzt matt|rettet sich)/);
  await page.getByTestId("blind-ausblenden").click();
  const eingabe = await textfeld(page);
  await expect(eingabe).toBeFocused();
  await eingabe.fill("Ka9");
  await page.getByTestId("blind-pruefen").click();
  await expect(page.getByTestId("blind-hinweis")).toContainText("gibt es in der Stellung nicht");
  await runde.getByRole("button", { name: "Lösung zeigen" }).click();
  const zuege = await loesungszuege(runde);
  expect(zuege.length).toBeGreaterThan(0);
  await runde.getByRole("button", { name: "Aufgabe wiederholen" }).click();
  await page.getByTestId("blind-ausblenden").click();
  await textfeld(page);
  for (let i = 0; i < zuege.length; i += 2) {
    await page.getByTestId("blind-eingabe").fill(zuege[i] ?? "");
    await page.getByTestId("blind-pruefen").click();
    const antwort = (zuege[i + 1] ?? "").replace(/[+#]$/, "");
    if (antwort) await expect(page.getByTestId("blind-antwort")).toContainText(antwort);
  }
  await expect(runde.locator(".meldung.gut").last()).toContainText("Lösung:");
  await expect(page.getByTestId("blind-eingabe")).toHaveCount(0);
  // Nächste Aufgabe: die Bausteine (Figur, dann Feld) statt des Textfeldes.
  await runde.getByRole("button", { name: "Weiter" }).click();
  await expect(runde).toContainText("Aufgabe 2 von 5");
  await page.getByTestId("blind-ausblenden").click();
  await expect(page.getByTestId("blind-umschalten")).toBeVisible();
  if ((await page.getByTestId("notationstastatur").count()) === 0)
    await page.getByTestId("blind-umschalten").click();
  const tastatur = page.getByTestId("notationstastatur");
  await tastatur.getByRole("button", { name: "e", exact: true }).click();
  await tastatur.getByRole("button", { name: "4", exact: true }).click();
  await expect(tastatur.locator("output")).toHaveText("e4");
});
