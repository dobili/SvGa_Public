/**
 * Züge im Brettbeispiel gleiten (Wunsch des Autors, 16.12.2026: „hier ein Läufer zieht von hier
 * nach da und dann bewegt sich der Läufer auch mit einer Animation dahin“; dialog/Brettbeispiel.tsx).
 * Szene: Mama erzählt im Wohnzimmer von ihrem Finale (maple-falls-wohnzimmer.mama_foto); drei Zeilen
 * hintereinander zeigen das Beispiel mamaspiess vor dem Zug, nach Tc3 und nach Sg4. Geprüft: Beim
 * Übergang gleitet genau der Zug (Fotos davor, mitten im Zug, danach), die Pfeile erscheinen erst im
 * Ziel; mit „Bewegung reduzieren“ springt die Figur.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { foto } from "./abenteuer-quer";

/** Im Wohnzimmer neben Mama, das Foto aus Ironwood ist gefunden (Akt 2). */
const STAND = {
  ...GRUNDSTAND,
  handlung: { akt: 2, szene: "akt2.start", liga: null, durchlauf: 1 },
  position: { karte: "mapleFalls.wohnzimmer", x: 15, y: 7, richtung: "rechts" },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    brettBeruehrt: true,
    ambroseErwachtGesehen: true,
    ersteLektionBesprochen: true,
    treppeAbendGesehen: true,
    ersterAbendGesehen: true,
    aufbruchGesehen: true,
    fotoGefunden: true,
  },
};
const VERSUCHE = 120;
/** Mitten im Gleiten (600 ms) und sicher danach (ms). */
const MITTE_MS = 120;
const DANACH_MS = 1000;

/** „Weiter“ tippen oder die einzige Antwort wählen, bis die Zeile mit `text` steht (Pausen abwarten). */
async function bisZurZeile(seite: Page, text: string): Promise<void> {
  const zeile = seite.locator(".abenteuer-dialog-text");
  const weiter = seite.locator(".abenteuer-dialog-weiter");
  const wahl = seite.locator(".abenteuer-dialog-wahlen button");
  for (let i = 0; i < VERSUCHE; i++) {
    if ((await zeile.textContent())?.includes(text)) break;
    if (await wahl.first().isVisible()) await wahl.first().click({ timeout: 8000 });
    else if ((await weiter.isVisible()) && (await weiter.isEnabled()))
      await weiter.click({ timeout: 8000 });
    else await seite.waitForTimeout(300);
  }
  await expect(zeile).toContainText(text);
}

async function zuMama(seite: Page): Promise<void> {
  await starteMitStand(seite, STAND);
  await seite.getByTestId("abenteuer-aktion").click({ timeout: 15000 });
  await bisZurZeile(seite, "Ich ziehe den Turm vor");
  await expect(seite.getByTestId("abenteuer-brettbeispiel")).toHaveAttribute(
    "data-beispiel",
    "mamaspiess.0",
    { timeout: 8000 },
  );
}

test("Brettbeispiel: der Zug gleitet, Fotos davor, mitten im Zug und danach", async ({ page }) => {
  test.slow();
  await zuMama(page);
  const brett = page.getByTestId("abenteuer-brettbeispiel");
  await page.waitForTimeout(DANACH_MS);
  await foto(page, "brettzug-davor", "hochkant");
  await page.locator(".abenteuer-dialog-weiter").click();
  await expect(brett).toHaveAttribute("data-beispiel", "mamaspiess.1");
  // Mitten im Zug: der Turm gleitet von c1 nach c3.
  const gleiten = brett.getByTestId("zuganimation");
  await expect(gleiten.first()).toHaveAttribute("data-zug", "c1c3", { timeout: 2000 });
  // Während des Gleitens noch keine Pfeile; im Ziel kommen sie dazu (Brettmarken.tsx data-pfeil).
  const pfeile = brett.locator("[data-pfeil]");
  await expect(pfeile).toHaveCount(0);
  await page.waitForTimeout(MITTE_MS);
  await foto(page, "brettzug-mitte", "hochkant");
  await page.waitForTimeout(DANACH_MS);
  await expect(gleiten).toHaveCount(0);
  await expect(pfeile.first()).toBeVisible();
  await foto(page, "brettzug-danach", "hochkant");
  // Der nächste Zug (Sg4) gleitet ebenso, ein Springer von e5 nach g4.
  await page.locator(".abenteuer-dialog-weiter").click();
  await expect(brett).toHaveAttribute("data-beispiel", "mamaspiess.2");
  await expect(gleiten.first()).toHaveAttribute("data-zug", "e5g4", { timeout: 2000 });
});

test("Brettbeispiel: mit „Bewegung reduzieren“ springt die Figur", async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await zuMama(page);
  const brett = page.getByTestId("abenteuer-brettbeispiel");
  await page.locator(".abenteuer-dialog-weiter").click();
  await expect(brett).toHaveAttribute("data-beispiel", "mamaspiess.1");
  await page.waitForTimeout(MITTE_MS);
  await expect(brett.getByTestId("zuganimation")).toHaveCount(0);
});
