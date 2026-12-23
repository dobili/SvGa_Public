/**
 * Herdenprobe (Bedingungen des Hauptchats 22.12.2026): Seit jedes große Tier einer Herde sperrt
 * (grosstiere.ts), darf der Held nie eingesperrt sein. Die Probe stellt ihn mitten in jede Herde und
 * drängt in alle vier Richtungen; gemessen wird die Zeit, bis er DREI Felder weit weg ist oder an der
 * Karte (Zaun) nicht weiterkommt. Dazu die Bildrate neben der Herde bei gedrosselter CPU.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs --akt 3):
 *   PROBE_STAND=/tmp/akt3.json HERDE_ORDNER=/tmp/herde [HERDE_DROSSELUNG=6] [HERDE_NUR=bilder]
 *   CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts herdenprobe
 * Nicht in CI (Paketbilder). Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, test, type Browser, type Page } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { standAus } from "./simstand";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const ORDNER = process.env.HERDE_ORDNER ?? "";
const RATE = Number(process.env.HERDE_DROSSELUNG ?? "6");
const NUR = process.env.HERDE_NUR ?? "";
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const PROBE_MS = 40 * 60_000;
const LADEN_MS = 4000;
const DRAENGEN_MS = 7000;
const DREI = 3;
const POLL_MS = 100;
const BILDER_MS = 10_000;
const TASTEN = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"] as const;

/** Herden großer Tiere: Karte, Feld mitten in der Herde. */
const HERDEN: readonly (readonly [string, number, number])[] = [
  ["crossroads.aussen", 61, 24],
  ["crossroads.aussen", 12, 3],
  ["wegMapleCedar.landstrasse", 20, 21],
  ["wegMapleCedar.landstrasse", 25, 23],
  ["wegCedarRiverton.bahndamm", 65, 3],
];

async function oeffne(browser: Browser, daten: Spieldaten, [karte, x, y]: (typeof HERDEN)[number]) {
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ORDNER, `${karte}.stand.json`);
  writeFileSync(datei, JSON.stringify({ ...sim, karte }));
  const stand = standAus(daten, datei);
  const kontext = await browser.newContext({ ...devices["Pixel 7"], baseURL: ADRESSE });
  const seite = await kontext.newPage();
  await starteMitStand(seite, { ...stand, position: { ...stand.position, karte, x, y } });
  await seite.waitForTimeout(LADEN_MS);
  return { kontext, seite };
}

/** Feld des Helden aus der versteckten Anzeige („61,24“). */
async function feld(seite: Page): Promise<readonly [number, number]> {
  const text = (await seite.getByTestId("abenteuer-kachel").textContent()) ?? "";
  const [x = 0, y = 0] = text.split(",").map(Number);
  return [x, y];
}

/** Drängt in eine Richtung; ms bis DREI Felder weit weg, sonst das letzte Feld. */
async function draenge(seite: Page, taste: string) {
  const [x0, y0] = await feld(seite);
  const beginn = Date.now();
  await seite.keyboard.down(taste);
  try {
    while (Date.now() - beginn < DRAENGEN_MS) {
      const [x, y] = await feld(seite);
      if (Math.abs(x - x0) + Math.abs(y - y0) >= DREI) return { ms: Date.now() - beginn };
      await seite.waitForTimeout(POLL_MS);
    }
    return { ms: null, von: [x0, y0], bis: await feld(seite) };
  } finally {
    await seite.keyboard.up(taste);
  }
}

/** Bilder je Sekunde, während der Held neben der Herde hin und her geht. */
async function bildrate(seite: Page): Promise<number> {
  const cdp = await seite.context().newCDPSession(seite);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: RATE });
  const zaehlt = seite.evaluate(
    (dauer) =>
      new Promise<number>((fertig) => {
        const beginn = performance.now();
        let bilder = 0;
        const bild = () => {
          bilder += 1;
          const zeit = performance.now() - beginn;
          if (zeit >= dauer) fertig((bilder * 1000) / zeit);
          else requestAnimationFrame(bild);
        };
        requestAnimationFrame(bild);
      }),
    BILDER_MS,
  );
  for (const taste of [...TASTEN, ...TASTEN]) {
    await seite.keyboard.down(taste);
    await seite.waitForTimeout(BILDER_MS / 10);
    await seite.keyboard.up(taste);
  }
  return Math.round((await zaehlt) * 10) / 10;
}

test("Herdenprobe: aus jeder Herde kommt der Held hinaus", async () => {
  test.skip(!STAND || !ORDNER, "nur mit PROBE_STAND und HERDE_ORDNER");
  test.setTimeout(PROBE_MS);
  mkdirSync(ORDNER, { recursive: true });
  const daten = ladeSpieldaten();
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  try {
    for (const herde of HERDEN) {
      const name = herde.join("-");
      for (const taste of NUR === "bilder" ? [] : TASTEN) {
        const { kontext, seite } = await oeffne(browser, daten, herde);
        if (taste === "ArrowUp") await seite.screenshot({ path: join(ORDNER, `${name}.png`) });
        const ergebnis = await draenge(seite, taste);
        console.log(`Herdenprobe: ${JSON.stringify({ name, taste, ...ergebnis })}`);
        if (ergebnis.ms === null)
          await seite.screenshot({ path: join(ORDNER, `${name}-${taste}.png`) });
        await kontext.close();
      }
      const { kontext, seite } = await oeffne(browser, daten, herde);
      console.log(`Herdenprobe-Bilder: ${name} ${await bildrate(seite)} je Sekunde`);
      await kontext.close();
    }
  } finally {
    await browser.close();
  }
});
