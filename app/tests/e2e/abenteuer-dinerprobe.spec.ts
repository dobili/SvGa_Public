/**
 * Dinerprobe (Auftrag des Hauptchats 22.12.2026): Bleibt an der Wegsperre S17 ein Auto auf dem
 * Übergang stehen, kommt der Held nicht hinaus. Die Probe misst, wie oft das bei gedrosselter CPU
 * geschieht, warum (Lage, Tempo, Wartezeit des Fahrzeugs) und ob es sich von selbst löst.
 * Ablauf je Lauf: Stand vor der Sperre, CPU-Drosselung (CDP Emulation.setCPUThrottlingRate), zur
 * Randkachel gehen (geheZumRand), dann bis zu HALTEN_MS nach links halten; alle STICHPROBE_MS die
 * Fahrzeuge am linken Rand (Feld, Strecke, Tempo, sichtbar) und ob das Gespräch offen ist.
 * Aufruf (gegen npm run build, ohne Paket):
 *   DINERPROBE=1 [ABENTEUER_DROSSELUNG=1,4,6] [DINERPROBE_LAEUFE=4] CHROMIUM_PFAD=… \
 *   PLAYWRIGHT_GRUPPE=abenteuer PLAYWRIGHT_NUR_CHROMIUM=1 npx playwright test abenteuer-dinerprobe
 * Ergebnis: Zeilen „Dinerprobe:“ in der Ausgabe (je Lauf JSON). Nicht in CI.
 */
import { test } from "@playwright/test";
import { starteMitStand } from "./abenteuer-affe";
import { geheZumRand, SPERREN, standVor } from "./abenteuer-wegsperren";

const AN = process.env.DINERPROBE === "1";
const DROSSELUNG = (process.env.ABENTEUER_DROSSELUNG ?? "1,4,6").split(",").map(Number);
const LAEUFE = Number(process.env.DINERPROBE_LAEUFE ?? "4");
const HALTEN_MS = 40_000;
const STICHPROBE_MS = 500;
/** Fahrzeuge bis zu dieser Spalte zählen als „am Übergang“. */
const RAND_SPALTE = 8;

/** Fahrzeuge nahe dem linken Rand und ob das Gespräch offen ist. */
function lage(seite: import("@playwright/test").Page) {
  return seite.evaluate((spalte) => {
    type F = {
      route: { name: string; punkte: readonly { x: number; y: number }[] };
      strecke: number;
      tempo: number;
      laenge: number;
    };
    type Schicht = { fahrzeuge(): readonly F[] };
    const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
    // Die Highway-Routen am Diner sind gerade: Spalte der Mitte = Anfang + Strecke (vorwärts).
    const nah = (v?.fahrzeuge() ?? [])
      .map((f) => {
        const [a, b] = f.route.punkte;
        const richtung = a && b && b.x < a.x ? -1 : 1;
        return { f, x: (a?.x ?? 0) + richtung * f.strecke, y: a?.y ?? 0 };
      })
      .filter((e) => e.x < spalte)
      .map((e) => ({
        route: e.f.route.name,
        strecke: Number(e.f.strecke.toFixed(2)),
        tempo: Number(e.f.tempo.toFixed(2)),
        laenge: Number(e.f.laenge.toFixed(2)),
        x: Number(e.x.toFixed(1)),
        y: e.y,
      }));
    const kachel = document.querySelector("[data-testid='abenteuer-kachel']")?.textContent ?? "";
    const dialog = document.querySelector("[data-testid='abenteuer-dialog']") !== null;
    return { nah, kachel, dialog };
  }, RAND_SPALTE);
}

/** Im Fehlerfall: Fahrzeugliste, Darstellungen und Körper der Schicht, Platzhalterbilder der Szene. */
function innen(seite: import("@playwright/test").Page) {
  return seite.evaluate(() => {
    type Bild = {
      x: number;
      y: number;
      visible: boolean;
      alpha: number;
      texture?: { key: string };
    };
    type Schicht = {
      fahrzeuge(): readonly {
        id: number;
        route: { name: string };
        strecke: number;
        tempo: number;
      }[];
      darstellungen: Map<number, { bilder: Bild[] }>;
      koerper: { rechtecke: Map<number, { x: number; y: number }[]> };
      szene: { children: { list: Bild[] } };
    };
    const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
    if (!v) return null;
    const runde = (n: number) => Math.round(n);
    return {
      fahrzeuge: v.fahrzeuge().map((f) => [f.id, f.route.name, runde(f.strecke), f.tempo]),
      darstellungen: [...v.darstellungen.keys()],
      koerper: [...v.koerper.rechtecke.entries()].map(([id, r]) => [
        id,
        r.map((q) => [runde(q.x), runde(q.y)]),
      ]),
      platzhalter: v.szene.children.list
        .filter((k) => k.texture?.key === "verkehr:platzhalter")
        .map((k) => [runde(k.x), runde(k.y), k.visible, k.alpha]),
    };
  });
}

test.describe("Dinerprobe", () => {
  test.skip(!AN, "nur mit DINERPROBE=1");
  for (const rate of DROSSELUNG) {
    for (let lauf = 0; lauf < LAEUFE; lauf++) {
      test(`Diner S17, Drosselung ${rate}, Lauf ${lauf + 1}`, async ({ page, browserName }) => {
        test.skip(browserName !== "chromium", "CDP nur in Chromium");
        test.setTimeout(5 * 60_000);
        const sperre = SPERREN.s17;
        await starteMitStand(page, standVor(sperre));
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate });
        const beginn = Date.now();
        await geheZumRand(page, sperre).catch(() => undefined);
        const amRand = Date.now() - beginn;
        await page.keyboard.down(sperre.taste);
        const proben: object[] = [];
        let offen: number | null = null;
        const start = Date.now();
        while (Date.now() - start < HALTEN_MS) {
          const l = await lage(page);
          if (l.dialog) {
            offen = Date.now() - start;
            break;
          }
          if (l.nah.length) proben.push({ t: Date.now() - start, ...l });
          await page.waitForTimeout(STICHPROBE_MS);
        }
        await page.keyboard.up(sperre.taste);
        const zuletzt = await lage(page);
        if (offen === null) {
          await page.screenshot({ path: test.info().outputPath(`diner-${rate}-${lauf}.png`) });
          console.log(`Dinerprobe-Innen: ${JSON.stringify(await innen(page))}`);
        }
        const bericht = {
          rate,
          lauf,
          amRand,
          offen,
          blockiert: proben.length,
          zuletzt,
          proben: proben.slice(0, 3),
        };
        console.log(`Dinerprobe: ${JSON.stringify(bericht)}`);
      });
    }
  }
});
