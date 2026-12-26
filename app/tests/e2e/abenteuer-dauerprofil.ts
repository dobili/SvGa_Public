/**
 * Ein Playwright-Test mit einem Profil auf der Platte wie auf einem echten Gerät. Warum: In
 * Playwrights flüchtigem Profil verliert WebKit ohne Service Worker den Cache-Speicher beim Neuladen
 * (gemessen in CI, Lauf 51398761122: mit dauerhaftem Profil oder mit Service Worker bleibt er), das
 * Spielpaket wäre dann weg. Für Tests, die ohne Service Worker neu laden
 * (abenteuer-fassungswechsel.spec.ts, abenteuer-einstieg.spec.ts).
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "@playwright/test";

/** Wie der gewöhnliche Test, aber mit einem Profil auf der Platte; `use`-Einstellungen gelten weiter. */
export const dauertest = test.extend({
  context: async (
    {
      playwright,
      browserName,
      launchOptions,
      baseURL,
      deviceScaleFactor,
      hasTouch,
      isMobile,
      userAgent,
      viewport,
      serviceWorkers,
    },
    nutze,
  ) => {
    const profil = mkdtempSync(join(tmpdir(), "svga-profil-"));
    const kontext = await playwright[browserName].launchPersistentContext(profil, {
      ...launchOptions,
      baseURL,
      deviceScaleFactor,
      hasTouch,
      isMobile,
      userAgent,
      viewport,
      serviceWorkers,
    });
    await nutze(kontext);
    await kontext.close();
    rmSync(profil, { recursive: true, force: true });
  },
});
