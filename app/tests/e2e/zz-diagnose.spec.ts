import { createServer, request, type Server } from "node:http";
import { expect, test } from "@playwright/test";
import { starteImBrowser } from "./hilfen";
const TEIL = /\/assets\/AbenteuerAnsicht-[^/]+\.js/;
const ZIEL = Number(process.env.PLAYWRIGHT_PORT ?? "4173");
for (const [nr, sw] of (["block", "allow"] as const).entries())
  test.describe(sw, () => {
    test.use({ serviceWorkers: sw });
    for (const [i, art] of ["kappen", "503", "404"].entries())
      for (const [k, weg] of ["neuladen", "nochmal", "route"].entries()) {
        if (weg === "route" && art !== "kappen") continue;
        if (sw === "allow" && (weg !== "neuladen")) continue;
        const port = 5200 + nr * 100 + i * 10 + k;
        test.describe(`${art} ${weg}`, () => {
          test.use({ baseURL: `http://localhost:${port}` });
          test("Diagnose", async ({ page }) => {
            const log: string[] = []; const t0 = Date.now(); const z = () => Date.now() - t0;
            let zu = weg !== "route";
            const server: Server = createServer((a, b) => {
              const teil = TEIL.test(a.url ?? "");
              if (teil) log.push(`${z()} SERVER ${zu ? art : "ok"} ${a.headers["cache-control"] ?? ""}`);
              if (teil && zu) { if (art === "kappen") return void a.socket.destroy(); b.writeHead(Number(art), { "cache-control": "no-store" }); return void b.end("weg"); }
              const r = request({ port: ZIEL, path: a.url, method: a.method, headers: { ...a.headers, host: `localhost:${ZIEL}` } }, (x) => { b.writeHead(x.statusCode ?? 500, { ...x.headers, ...(/assets/.test(a.url ?? "") ? { "cache-control": "public, max-age=31536000, immutable" } : {}) }); x.pipe(b); });
              r.on("error", () => b.destroy()); a.pipe(r);
            });
            await new Promise<void>((f) => server.listen(port, f));
            page.on("console", (m) => { if (/zweiter Versuch/.test(m.text())) log.push(`${z()} zweiter Versuch`); });
            const sieht = async (n: string) => log.push(`${z()} ${n}: ${(await page.locator("body").innerText()).replace(/\n+/g, " / ").slice(0, 60)}`);
            const auf = () => page.evaluate(() => { location.hash = ""; location.hash = "#abenteuer"; });
            await starteImBrowser(page);
            if (weg === "route") { await page.route(TEIL, (w) => w.abort()); }
            await auf(); await page.waitForTimeout(2500); await sieht("geoeffnet"); zu = false;
            if (weg === "route") await page.unroute(TEIL);
            if (weg === "nochmal") { await auf(); await page.waitForTimeout(2500); await sieht("nochmal"); }
            else { await page.getByTestId("absturzseite").getByRole("button", { name: "Neu laden" }).click(); await page.waitForTimeout(3000); await auf(); await page.waitForTimeout(3000); await sieht("nach Neuladen geoeffnet"); }
            console.log(`DIAG sw=${sw} ${art} ${weg}\n  ${log.join("\n  ")}`);
            server.closeAllConnections(); server.close(); expect(1).toBe(1);
          });
        });
      }
  });
