/**
 * Luft unter dem Brett (Foto des Autors, 28.12.2026, Vorführung: „Hier noch etwas mehr Abstand zwischen
 * Text und Brett bitte.“): Der Pixelrahmen ragt mit Schatten elf Pixel über das Brett hinaus, die Zeile
 * „Schwarz am Zug“ klebte daran. Gemessen in Vorführung und Aufgabenrunde, hoch,
 * bei 320 Pixeln und quer: Zwischen Schatten und Zeile sowie Zeile und Satz bleibt mindestens ein
 * Raster, das Brett liegt ganz im Bild. Im Dunkelmodus ist die Zeile lesbar (sie war dort fast weiß).
 * Mit ABSTAND_FOTOS=ORDNER entstehen Fotos (mit Paket nur lokal).
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

/** Rahmen und Schatten außerhalb des Bretts (brett/brettstil.css). */
const RAHMEN_PX = 11;
const RASTER_PX = 8;
const FORMATE = [
  { width: 390, height: 844 },
  { width: 320, height: 568 },
  { width: 844, height: 390 },
] as const;

const AUFGABEN = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.dachboden", x: 2, y: 9, richtung: "unten" },
  laufendeAufgaben: {
    kennung: "mapleFalls.reiheSam#abstand",
    runde: "mapleFalls.reiheSam",
    steller: "figur.sam.name",
    kapitel: 0,
    buchuebungen: ["ueb:droh-ignorieren"],
    themen: ["haengend"],
    anzahl: 2,
    schwierigkeit: 1,
    versuch: 1,
    zaehltFuerApp: true,
  },
};
/** Vor dem Blitzspieler in Summit City, der Schirows Läuferopfer zeigt. */
const VORFUEHRUNG = {
  ...GRUNDSTAND,
  handlung: { akt: 4, szene: "akt4.summitCity", liga: null, durchlauf: 1 },
  position: { karte: "summitCity.aussen", x: 31, y: 34, richtung: "oben" },
  besuchteOrte: ["mapleFalls", "cedarCreek", "summitCity"],
  dialogvariablen: { ...EINLEITUNG_GESEHEN, summitCityAngekommen: true },
  spieluhr: 36 * 60,
};

async function oeffneAufgaben(seite: Page): Promise<void> {
  await starteMitStand(seite, AUFGABEN);
  await seite.getByRole("button", { name: "Weitermachen" }).click();
  await expect(seite.getByTestId("abenteuer-aufgaben")).toBeVisible({ timeout: 20_000 });
}

async function oeffneVorfuehrung(seite: Page): Promise<void> {
  await starteMitStand(seite, VORFUEHRUNG);
  const zeigen = seite.getByTestId("abenteuer-vorfuehrung-zeigen");
  await expect(async () => {
    if (!(await zeigen.isVisible())) await seite.getByTestId("abenteuer-aktion").click();
    await expect(zeigen).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 30_000 });
  await zeigen.click();
  await seite.getByTestId("abenteuer-vorfuehrung-vor").click();
}

/** Abstände in CSS-Pixeln: Brett bis Zeile, Zeile bis Satz (null ohne Satz darunter), Brettbreite. */
function miss(seite: Page): Promise<{ zeile: number; satz: number | null; brett: number }> {
  return seite.evaluate(() => {
    const kasten = (wahl: string) => document.querySelector(wahl)?.getBoundingClientRect();
    const brett = kasten(".brettbereich .brett");
    const zeile = kasten(".brettbereich .am-zug");
    const satz = kasten("[data-testid='abenteuer-vorfuehrung-satz']");
    if (!brett || !zeile) throw new Error("Brett oder Zugzeile fehlt");
    return {
      zeile: zeile.top - brett.bottom,
      satz: satz && satz.top > zeile.top ? satz.top - zeile.bottom : null,
      brett: brett.width,
    };
  });
}

for (const [name, oeffne] of [
  ["aufgabenrunde", oeffneAufgaben],
  ["vorfuehrung", oeffneVorfuehrung],
] as const)
  test(`Luft zwischen Brett, Zugzeile und Satz: ${name}`, async ({ page }) => {
    test.slow();
    await page.setViewportSize(FORMATE[0]);
    await oeffne(page);
    for (const format of FORMATE) {
      await page.setViewportSize(format);
      await page.waitForTimeout(500);
      const lage = await miss(page);
      const wo = `${name} ${String(format.width)}×${String(format.height)}`;
      expect(lage.zeile - RAHMEN_PX, wo).toBeGreaterThanOrEqual(RASTER_PX);
      if (lage.satz !== null) expect(lage.satz, wo).toBeGreaterThanOrEqual(RASTER_PX);
      if (process.env.ABSTAND_FOTOS) {
        console.log(wo, JSON.stringify(lage));
        const datei = `${process.env.ABSTAND_FOTOS}/${wo.replace(/\W+/g, "_")}.png`;
        await page.screenshot({ path: datei });
      }
    }
  });

test("Vorführung im Dunkelmodus: „… am Zug“ steht dunkel auf dem hellen Fenster", async ({
  page,
}) => {
  test.slow();
  await page.emulateMedia({ colorScheme: "dark" });
  await oeffneVorfuehrung(page);
  const farbe = await page
    .locator(".abenteuer-vorfuehrung .am-zug")
    .evaluate((e) => getComputedStyle(e).color);
  expect(farbe).toBe("rgb(74, 85, 104)");
});
