/**
 * Szenenbild über der Karte (Befund des Autors 29.11.2026, dialog/Szenenbild.tsx, `#szenenbild`):
 * Erzählt der Dialog eine Szene an einem anderen Ort, deckt ein Bild die ganze Welt, über mehrere
 * Zeilen, und das Dialogfenster bleibt darüber lesbar. Beispiel: die Nacht im Hotelzimmer in Silicon
 * Bay (silicon-bay-aussen.hotel_nacht), gestartet am Hotel auf der Außenkarte.
 * Geprüft: Das Bild deckt die Welt, der Text liegt darüber und ist zu tippen, das Bild bleibt über
 * „Weiter“ stehen, und nach dem Neuladen mitten im Gespräch beginnt die Szene samt Bild von vorn
 * (offenesgespraech.ts). Ohne Bild im Testpaket deckt der dunkle Grund; geprüft wird die Fläche.
 */
import { expect, test } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { rechteck } from "./abenteuer-quer";

/** Das Zimmer mit Ambrose am Fenster (seit 0.3.179, `#szenenbild:hotelzimmerNachtAmbrose`). */
const NACHTBILD = "bilder/hotelzimmer-nacht-ambrose.webp";

/** Vor dem Hotel (Auslöser „hotel“ auf 50 bis 52, 31), nach der Partie gegen Dr. Lin. */
const HOTEL = {
  ...GRUNDSTAND,
  handlung: { akt: 2, szene: "akt2.start", liga: null, durchlauf: 1 },
  position: { karte: "siliconBay.aussen", x: 51, y: 32, richtung: "oben" },
  besuchteOrte: ["mapleFalls", "cedarCreek", "riverton", "ironwood", "siliconBay"],
  dialogvariablen: { ...EINLEITUNG_GESEHEN, nadelSiliconBay: 1 },
};

test("Die Nacht im Hotelzimmer deckt die Karte über mehrere Zeilen", async ({ page }) => {
  test.slow();
  await starteMitStand(page, HOTEL);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 15000 });
  const zeile = page.locator(".abenteuer-dialog-text");
  // Erst der Weg ins Bett (Bild vom Abend, seit 25.12.2026), dann die Nacht.
  await expect(zeile).toContainText("zwölften Stock", { timeout: 15000 });
  await page.locator(".abenteuer-dialog-weiter").click({ timeout: 8000 });
  await expect(zeile).toContainText("Zehn nach drei", { timeout: 15000 });
  const bild = page.getByTestId("abenteuer-szenenbild");
  await expect(bild).toBeVisible();
  await expect(bild).toHaveAttribute("data-szenenbild", NACHTBILD);

  // Das Bild deckt die ganze Welt; der Text liegt darüber und nimmt den Tipp an.
  const welt = await rechteck(page, "[data-testid='abenteuer-welt']");
  const flaeche = await rechteck(page, "[data-testid='abenteuer-szenenbild']");
  expect(welt && flaeche).toBeTruthy();
  if (!welt || !flaeche) return;
  expect(flaeche.links).toBeLessThanOrEqual(welt.links + 1);
  expect(flaeche.rechts).toBeGreaterThanOrEqual(welt.rechts - 1);
  expect(flaeche.oben).toBeLessThanOrEqual(welt.oben + 1);
  expect(flaeche.unten).toBeGreaterThanOrEqual(welt.unten - 1);
  const oben = await page.evaluate(() => {
    const text = document.querySelector(".abenteuer-dialog-text");
    if (!text) return false;
    const r = text.getBoundingClientRect();
    const ziel = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return ziel !== null && text.contains(ziel);
  });
  expect(oben).toBe(true);

  // Über „Weiter“ bleibt das Bild stehen.
  for (const naechste of ["flackerndes Licht", "gegen sich selbst"]) {
    await page.locator(".abenteuer-dialog-weiter").click({ timeout: 8000 });
    await expect(zeile).toContainText(naechste);
    await expect(bild).toHaveAttribute("data-szenenbild", NACHTBILD);
  }

  // Neuladen mitten im Gespräch: Die Szene beginnt von vorn, mit ihrem Bild.
  await page.reload();
  await page.goto("/app/#abenteuer");
  // Erst der Weg ins Bett (Bild vom Abend, seit 25.12.2026), dann die Nacht.
  await expect(zeile).toContainText("zwölften Stock", { timeout: 40000 });
  await page.locator(".abenteuer-dialog-weiter").click({ timeout: 8000 });
  await expect(zeile).toContainText("Zehn nach drei", { timeout: 40000 });
  await expect(bild).toHaveAttribute("data-szenenbild", NACHTBILD);
});
