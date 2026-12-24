import { expect, test } from "@playwright/test";
import { starteImBrowser } from "./hilfen";
test.use({ serviceWorkers: "block" });
const TEIL = /\/assets\/AbenteuerAnsicht-[^/]+\.js$/;
for (const art of ["ohne-sperre", "hash", "neuladen", "goto"])
  test(`Diagnose ${art}`, async ({ page }) => {
    const log: string[] = []; const t0 = Date.now(); const z = () => Date.now() - t0;
    page.on("request", (r) => { if (TEIL.test(r.url()) || r.isNavigationRequest()) log.push(`${z()} anfrage ${r.url().slice(-40)}`); });
    page.on("requestfailed", (r) => log.push(`${z()} fehl ${r.url().slice(-40)} ${r.failure()?.errorText}`));
    page.on("response", (r) => { if (TEIL.test(r.url())) log.push(`${z()} antwort ${r.status()}`); });
    page.on("console", (m) => { if (m.type() !== "log") log.push(`${z()} ${m.type()} ${m.text().slice(0, 140)}`); });
    page.on("pageerror", (e) => log.push(`${z()} ausnahme ${e.message.slice(0, 140)}`));
    const sieht = async (n: string) => log.push(`${z()} ${n}: ${page.url().slice(21)} ${(await page.locator("body").innerText()).replace(/\n+/g, " / ").slice(0, 110)}`);
    const auf = () => page.evaluate(() => { location.hash = ""; location.hash = "#abenteuer"; });
    await starteImBrowser(page);
    let zu = art !== "ohne-sperre";
    await page.route(TEIL, (w) => (zu ? w.abort() : w.continue()));
    await auf(); await page.waitForTimeout(3000); await sieht("geoeffnet"); zu = false;
    if (art === "hash") { await auf(); await page.waitForTimeout(3000); await sieht("nochmal"); }
    if (art === "neuladen") { await page.getByTestId("absturzseite").getByRole("button", { name: "Neu laden" }).click(); await page.waitForTimeout(4000); await sieht("nach Neuladen"); await auf(); await page.waitForTimeout(4000); await sieht("danach geoeffnet"); }
    if (art === "goto") { await page.goto("/app/?x=1#abenteuer"); await page.waitForTimeout(4000); await sieht("nach goto"); }
    console.log(`DIAG ${art}\n  ${log.join("\n  ")}`);
    expect(1).toBe(1);
  });
