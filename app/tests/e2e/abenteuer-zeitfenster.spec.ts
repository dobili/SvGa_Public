/**
 * Zeitfenster des Sonnenstands (oberwelt/Warteauswahl.tsx, Wunsch des Autors, 28.12.2026): Es passt
 * hoch, quer, bei 320 Pixeln, mit großer Schrift und auf Englisch, jeder Knopf ist groß genug, das
 * Spielmenü hat kein „Warten“ mehr, und Zurück schließt das Fenster.
 * Mit ZEIT_FOTOS=ORDNER entstehen Fotos.
 */
import { expect, test } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { textfehler } from "./abenteuer-textlage";

const STAND = {
  ...GRUNDSTAND,
  spieluhr: 17 * 60 + 20,
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
  },
};
const FORMATE = [
  [320, 568],
  [390, 844],
  [568, 320],
  [844, 390],
] as const;
const TIPPFLAECHE = 44;

for (const [sprache, schrift] of [
  ["de", "100"],
  ["de", "150"],
  ["en", "150"],
] as const)
  test(`Zeitfenster passt und ist bedienbar: ${sprache}, Schrift ${schrift} %`, async ({
    page,
  }) => {
    test.slow();
    await page.addInitScript((g) => localStorage.setItem("svga.schriftgroesse", g), schrift);
    await starteMitStand(page, STAND);
    if (sprache === "en") {
      await page.evaluate(() => localStorage.setItem("svga.sprache", "en"));
      await page.reload();
    }
    await page.getByTestId("abenteuer-sonnenstand").click({ timeout: 40_000 });
    const fenster = page.getByTestId("abenteuer-warteauswahl");
    await expect(fenster.getByTestId("abenteuer-warten").getByRole("button")).toHaveCount(6);
    for (const [width, height] of FORMATE) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(200);
      const name = `${sprache}${schrift}_${String(width)}×${String(height)}`;
      const rahmen = await fenster.boundingBox();
      if (!rahmen) throw new Error("Fenster ohne Lage");
      expect(rahmen.x, name).toBeGreaterThanOrEqual(0);
      expect(rahmen.y, name).toBeGreaterThanOrEqual(0);
      expect(rahmen.x + rahmen.width, name).toBeLessThanOrEqual(width);
      expect(rahmen.y + rahmen.height, name).toBeLessThanOrEqual(height);
      expect(await fenster.evaluate((e) => e.scrollWidth <= e.clientWidth), name).toBe(true);
      for (const knopf of await fenster.getByRole("button").all())
        expect((await knopf.boundingBox())?.height ?? 0, name).toBeGreaterThanOrEqual(TIPPFLAECHE);
      if (process.env.ZEIT_FOTOS)
        await page.screenshot({ path: `${process.env.ZEIT_FOTOS}/${name}.png` });
      expect(await textfehler(fenster), name).toEqual([]);
      // Flach quer stehen alle Ziele ohne Rollen im Bild (N151).
      if (height === 320)
        for (const ziel of await fenster.locator("[data-ziel]").all())
          await expect(ziel, name).toBeInViewport({ ratio: 1 });
    }
    await page.goBack();
    await expect(fenster).toHaveCount(0);
    await page.getByTestId("abenteuer-menueknopf").click();
    await expect(page.getByTestId("abenteuer-menue")).toBeVisible();
    await expect(page.getByTestId("abenteuer-menue").locator("[data-ziel]")).toHaveCount(0);
  });
