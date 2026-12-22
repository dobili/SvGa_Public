/**
 * Gucklochprobe (guckloch.ts, Wunsch des Autors 22.12.2026): stellt den Helden hinter ein Haus und
 * fotografiert ihn; dabei misst sie die Bilder je Sekunde (GUCKLOCH_DROSSELUNG bremst die CPU).
 *
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs --akt 2):
 *   PROBE_STAND=/tmp/akt2.json GUCKLOCH_LISTE=stellen.json GUCKLOCH_ORDNER=/tmp/guck CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts gucklochprobe
 * GUCKLOCH_LISTE: [{karte, x, y, datei, stunde}] in Kacheln. Nicht in CI (braucht das Spielpaket).
 * Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, test, type Browser } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { standAus } from "./simstand";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const LISTE = process.env.GUCKLOCH_LISTE ?? "";
const ORDNER = process.env.GUCKLOCH_ORDNER ?? "";
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const MINUTEN_JE_STUNDE = 60;
const AUFBAU_MS = 1500;
const MESSUNG_MS = 3000;
const TEST_MS = 5 * 60_000;
const DROSSELUNG = Number(process.env.GUCKLOCH_DROSSELUNG ?? "1");

interface Stelle {
  readonly karte: string;
  readonly x: number;
  readonly y: number;
  readonly datei: string;
  readonly stunde: number;
}

async function pruefe(browser: Browser, daten: Spieldaten, s: Stelle): Promise<void> {
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ORDNER, `${s.datei}.stand.json`);
  writeFileSync(datei, JSON.stringify({ ...sim, karte: s.karte }));
  const stand = standAus(daten, datei);
  const kontext = await browser.newContext({ ...devices["Pixel 7"], baseURL: ADRESSE });
  const seite = await kontext.newPage();
  const fehler = new Set<string>();
  seite.on("pageerror", (e) => fehler.add(e.message));
  seite.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") fehler.add(m.text());
  });
  try {
    await starteMitStand(seite, {
      ...stand,
      position: { ...stand.position, x: s.x, y: s.y, richtung: "unten" },
      spieluhr: s.stunde * MINUTEN_JE_STUNDE,
    });
    await seite.waitForTimeout(AUFBAU_MS);
    if (DROSSELUNG > 1) {
      const cdp = await kontext.newCDPSession(seite);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: DROSSELUNG });
    }
    const bilder = await seite.evaluate(
      (ms) =>
        new Promise<number>((fertig) => {
          const start = performance.now();
          let n = 0;
          const zaehle = (): void => {
            n += 1;
            if (performance.now() - start < ms) requestAnimationFrame(zaehle);
            else fertig((n * 1000) / (performance.now() - start));
          };
          requestAnimationFrame(zaehle);
        }),
      MESSUNG_MS,
    );
    console.log(s.datei, `${bilder.toFixed(1)} Bilder je Sekunde`);
  } finally {
    await seite.screenshot({ path: join(ORDNER, `${s.datei}.png`) });
    if (fehler.size > 0) console.log(s.datei, [...fehler].slice(0, 5));
    await kontext.close();
  }
}

test("Guckloch: Held hinter Häusern", async () => {
  test.skip(!STAND || !LISTE || !ORDNER, "nur mit PROBE_STAND, GUCKLOCH_LISTE und GUCKLOCH_ORDNER");
  test.setTimeout(TEST_MS);
  const daten = ladeSpieldaten();
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  try {
    for (const s of JSON.parse(readFileSync(LISTE, "utf8")) as Stelle[]) {
      await pruefe(browser, daten, s);
    }
  } finally {
    await browser.close();
  }
});
