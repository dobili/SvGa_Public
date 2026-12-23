import { expect, test, webkit, devices } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
/** Überlebt der Cache-Speicher das Neuladen? Flüchtiges und dauerhaftes Profil, Service Worker an und aus. */
for (const sw of ["allow", "block"] as const)
  for (const dauerhaft of [false, true])
    test(`speicher sw=${sw} dauerhaft=${dauerhaft}`, async ({ browser, baseURL }) => {
      const o = { ...devices["iPhone 15"], baseURL, serviceWorkers: sw };
      const k = dauerhaft
        ? await webkit.launchPersistentContext(mkdtempSync(join(tmpdir(), "wk-")), o)
        : await browser.newContext(o);
      const s = await k.newPage();
      await s.goto("/app/");
      await s.waitForTimeout(sw === "allow" ? 25000 : 2000);
      await s.evaluate(async () => { await (await caches.open("probe")).put("/x", new Response("da")); });
      await s.reload();
      await s.waitForTimeout(2000);
      const da = await s.evaluate(async () => (await caches.has("probe")) && (await (await (await caches.open("probe")).match("/x"))?.text()));
      console.log(`ERGEBNIS sw=${sw} dauerhaft=${dauerhaft}: ${String(da)}`);
      await k.close();
    });
