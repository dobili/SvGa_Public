/**
 * „Problem melden“ aus der Welt des Schach-Abenteuers (Auftrag 25.12.2026): Die Stelle im Spiel geht
 * mit dem Häkchen für die Angaben mit, ein Bild der Spielwelt nur mit eigenem Häkchen (Vorgabe
 * aus) und mit Vorschau. Den Server ersetzt Playwright.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { ROUTE_TRIFFT_ALLES } from "./offlinehilfen";

test.use(ROUTE_TRIFFT_ALLES);

const STAND = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.aussen", x: 47, y: 22, richtung: "oben" as const },
  dialogvariablen: { ...EINLEITUNG_GESEHEN },
};

type Gesendet = Record<string, string>;

/** Startet in Maple Falls und öffnet das Meldefenster; die Meldungen landen in der Liste. */
async function oeffneMeldefenster(page: Page): Promise<Gesendet[]> {
  const gesendet: Gesendet[] = [];
  await page.route("**/api/melden", (route) => {
    gesendet.push(route.request().postDataJSON() as Gesendet);
    return route.fulfill({ json: { ok: true, nummer: 7 } });
  });
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-menueknopf").click();
  await page.getByTestId("abenteuer-menue-hilfe").click();
  await page.getByTestId("abenteuer-menue-melden").click();
  await expect(page.getByTestId("melden-bild")).toBeVisible();
  return gesendet;
}

/** Zahl der verschiedenen Farben der Vorschau: eine leere Leinwand hätte eine. */
const farbzahl = (page: Page) =>
  page.getByTestId("melden-bild").evaluate((bild: HTMLImageElement) => {
    const flaeche = document.createElement("canvas");
    flaeche.width = bild.naturalWidth;
    flaeche.height = bild.naturalHeight;
    const stift = flaeche.getContext("2d");
    if (!stift) return 0;
    stift.drawImage(bild, 0, 0);
    const punkte = new Uint32Array(
      stift.getImageData(0, 0, flaeche.width, flaeche.height).data.buffer,
    );
    return new Set(punkte).size;
  });

test("ohne Bildhäkchen: Stelle im Spiel ja, Bild nein", async ({ page }) => {
  const gesendet = await oeffneMeldefenster(page);
  const melden = page.getByTestId("abenteuer-meldefenster");
  await expect(melden.getByRole("checkbox", { name: /Bild aus dem Spiel/ })).not.toBeChecked();
  // Es spielen auch Jüngere: Der Hinweis steht am Formular, nicht nur in der Datenschutzerklärung.
  await expect(melden).toContainText("frag vorher deine Eltern");
  await melden.getByText("Was wird gesendet?").click();
  await expect(melden.locator(".sendeangaben")).toContainText("mapleFalls.aussen 47,22 · Akt 1");
  await melden.getByLabel(/Was ist passiert/).fill("Ich komme nicht weiter");
  await melden.getByRole("button", { name: "Senden" }).click();
  await expect(melden.getByRole("status")).toContainText("Nr. 7");
  expect(gesendet[0]?.seite).toMatch(/^mapleFalls\.aussen 47,22 · Akt 1 · \d+ Uhr/);
  expect(gesendet[0]).not.toHaveProperty("foto");
});

test("nur Bildhäkchen: Bild der Welt ja, Stelle und Gerät nein", async ({ page }) => {
  const gesendet = await oeffneMeldefenster(page);
  const melden = page.getByTestId("abenteuer-meldefenster");
  expect(await farbzahl(page)).toBeGreaterThan(100);
  await melden.getByRole("checkbox", { name: /Stelle im Spiel/ }).uncheck();
  await melden.getByRole("checkbox", { name: /Bild aus dem Spiel/ }).check();
  await melden.getByLabel(/Was ist passiert/).fill("Der Baum steht schief");
  await page.screenshot({ path: "test-results/bilder/melden-spiel.png" });
  await melden.getByRole("button", { name: "Senden" }).click();
  await expect(melden.getByRole("status")).toContainText("Nr. 7");
  expect(Object.keys(gesendet[0] ?? {}).sort()).toEqual(["art", "foto", "text"]);
  expect(gesendet[0]?.foto).toMatch(/^data:image\/jpeg;base64,/);
  expect(gesendet[0]?.foto?.length).toBeLessThanOrEqual(90_000);
});
