/**
 * Tagebuchfotos (Buch mit Lesezeichen, Wunsch des Autors, 29.11.2026): öffnet das Tagebuch mit
 * einem simulierten Stand und fotografiert jede Seite, im Hoch- oder Querformat.
 * Warum: Das Aussehen des Buchs (Lesezeichen, Blatt, Rollen) lässt sich nur am Bild beurteilen;
 * ein später Stand füllt alle Seiten.
 * Aufruf (nach npm run build):
 *   PROBE_STAND=/tmp/akt3.json PROBE_KARTE=siliconBay.aussen TAGEBUCH_FOTOS=/tmp/fotos \
 *   [PROBE_FORMAT=quer] CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts tagebuchfoto
 * Abhängigkeiten: probe.ts, src/abenteuer/oberwelt/tagebuchseiten.ts.
 */
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { TAGEBUCHSEITEN } from "../../src/abenteuer/oberwelt/tagebuchseiten";
import { STAND, starteProbe } from "./probe";

const ORDNER = process.env.TAGEBUCH_FOTOS ?? "";

test("Tagebuch: jede Seite als Foto", async () => {
  test.skip(!STAND || !ORDNER, "nur mit PROBE_STAND und TAGEBUCH_FOTOS");
  test.setTimeout(180_000);
  const { lauf, browser } = await starteProbe("tagebuchfoto");
  const seite = lauf.seite;
  try {
    await seite.getByTestId("abenteuer-tagebuchknopf").click({ timeout: 30_000 });
    const buch = seite.getByTestId("abenteuer-tagebuch");
    await expect(buch).toBeVisible();
    for (const name of TAGEBUCHSEITEN) {
      await seite.getByTestId(`abenteuer-tagebuch-reiter-${name}`).click();
      await expect(seite.getByTestId(`abenteuer-tagebuch-seite-${name}`)).toBeVisible();
      await seite.waitForTimeout(200);
      await seite.screenshot({ path: join(ORDNER, `${name}.png`) });
    }
  } finally {
    await browser.close();
  }
});
