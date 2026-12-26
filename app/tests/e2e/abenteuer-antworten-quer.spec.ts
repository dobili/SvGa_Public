/**
 * Quer passen Frage und viele Antworten zugleich ins Dialogfenster (querformat.css, 26.12.2026): Bei
 * Ambroses Fragen lag „Weiß ich nicht“ unter dem Rand, und die Frage darüber war ausgeblendet.
 * Geprüft am Regelmenü auf dem Dachboden, das fünf Antworten hat.
 */
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

/** Vor dem Brett auf dem Dachboden, kurz vor dem ersten Gespräch mit Ambrose. */
const VOR_AMBROSE = {
  ...GRUNDSTAND,
  muenzen: 0,
  position: { karte: "mapleFalls.dachboden", x: 6, y: 7, richtung: "oben" },
  besuchteOrte: ["mapleFalls"],
  gegenstaende: [],
  dialogvariablen: { ...GRUNDSTAND.dialogvariablen, brettBeruehrt: true },
};
const MENUE = 5;
/** Kleinste Höhe, die der Daumen sicher trifft. */
const TIPPHOEHE = 44;

/**
 * Maße des Bildpakets, das im öffentlichen Bau fehlt: das große Porträt und der dicke Pixelrahmen um
 * Fenster und Knöpfe. Ohne sie war der Test grün, während im echten Spiel die letzte Antwort fehlte (N105).
 */
async function wieMitBildpaket(page: Page): Promise<void> {
  await page.addStyleTag({
    content: `.abenteuer-dialog { border-width: 20px !important; }
      .abenteuer-dialog-wahlen button { border-width: 10px; }`,
  });
  await page
    .locator(".abenteuer-dialog-kopf > .abenteuer-dialog-portraet")
    .evaluate((portraet) => portraet.classList.add("abenteuer-portraet-gross"));
}

for (const [breite, hoehe] of [
  [844, 390],
  [734, 343],
  [667, 375],
] as const)
  test(`Fünf Antworten quer bei ${breite} × ${hoehe}: Frage und alle Antworten im Bild`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: breite, height: hoehe });
    await starteMitStand(page, VOR_AMBROSE);
    await page.getByTestId("abenteuer-aktion").click();
    const dialog = page.getByTestId("abenteuer-dialog");
    const antworten = dialog.locator(".abenteuer-dialog-wahlen button");
    await expect(async () => {
      const nein = antworten.filter({ hasText: /^„Nein\.“$/ });
      if (await nein.isVisible()) await nein.click({ timeout: 500 });
      else if ((await antworten.count()) === 0)
        await dialog.locator(".abenteuer-dialog-weiter").click({ timeout: 500 });
      else if ((await antworten.count()) < MENUE) await antworten.first().click({ timeout: 500 });
      expect(await antworten.count()).toBe(MENUE);
    }).toPass({ timeout: 60_000, intervals: [150] });
    await expect(antworten.last()).toBeEnabled();
    await wieMitBildpaket(page);
    // Rollt das Fenster, verläuft die Frage ins Dunkle (rolltext.ts, data-fest).
    await expect(dialog).not.toHaveAttribute("data-fest", "ja");
    await expect(dialog.locator(".abenteuer-dialog-text")).toBeInViewport({ ratio: 0.99 });
    for (const antwort of await antworten.all()) {
      await expect(antwort).toBeInViewport({ ratio: 0.99 });
      expect((await antwort.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(TIPPHOEHE - 0.5);
    }
  });
