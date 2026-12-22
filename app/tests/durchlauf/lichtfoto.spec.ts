/**
 * Lichtfotos: dieselbe Stelle zu mehreren Stunden der Spieluhr, im Hoch- und Querformat
 * (gleitendes Tageslicht und Sonnenstand, Wunsch des Autors, 30.11.2026).
 *
 * Warum: Ob man den Feierabend am Licht sieht und ob Figuren lesbar bleiben, lässt sich nur am
 * Bild beurteilen. Je Karte, Stunde und Format ein Foto in einem frischen Browserkontext; die
 * Uhr steht am zweiten Spieltag. Beim Betreten steht das Licht sofort (toenungsschicht.ts).
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs --akt 2):
 *   PROBE_STAND=/tmp/akt2.json LICHTFOTO_ORDNER=/tmp/licht [LICHTFOTO_KARTEN=mapleFalls.aussen,
 *   mapleFalls.diner] [LICHTFOTO_STUNDEN=12,16,17,18,21] CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts lichtfoto
 * Dateien: <karte>_<format>_<stunde>.png, dazu je Karte und Format ein Foto mit offener Blase
 * des Sonnenstands um 17 Uhr (…_blase.png); LICHTFOTO_FORMATE=hoch nur hoch.
 * LICHTFOTO_FELD=8,7 stellt den Helden auf dieses Feld (sonst auf den Eingang der Karte).
 * Nicht in CI (braucht das private Spielpaket).
 * Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts, e2e/abenteuer-quer.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, test, type Browser, type Page } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { geraet } from "../e2e/abenteuer-quer";
import { standAus } from "./simstand";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const ORDNER = process.env.LICHTFOTO_ORDNER ?? "";
const KARTEN = (process.env.LICHTFOTO_KARTEN ?? "mapleFalls.aussen,mapleFalls.diner").split(",");
const STUNDEN = (process.env.LICHTFOTO_STUNDEN ?? "12,16,17,18,21").split(",").map(Number);
const FELD = process.env.LICHTFOTO_FELD?.split(",").map(Number);
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const MINUTEN_JE_STUNDE = 60;
const ZWEITER_TAG = 24 * MINUTEN_JE_STUNDE;
/** So lange bauen sich Karte und Figuren auf, bevor ein Foto entsteht (ms). */
const AUFBAU_MS = 2500;
const HINWEISE_HOECHSTENS = 5;
const KURZ_MS = 400;
const FOTO_MS = 30 * 60_000;
const FORMATE = (process.env.LICHTFOTO_FORMATE ?? "hoch,quer").split(",") as Format[];
/** Zu dieser Stunde entsteht ein zweites Foto mit offener Blase des Sonnenstands (Feierabend). */
const BLASE_STUNDE = 17;
type Format = "hoch" | "quer";

/** Schließt Hinweise, die beim Laden aufgehen („Deine ersten Münzen!“). */
async function schliesseHinweise(seite: Page): Promise<void> {
  for (let i = 0; i < HINWEISE_HOECHSTENS; i++) {
    const weiter = seite.getByRole("button", { name: "Weiter" }).first();
    if (!(await weiter.isVisible().catch(() => false))) return;
    await weiter.click().catch(() => undefined);
    await seite.waitForTimeout(KURZ_MS);
  }
}

/** Ein Foto zu Karte, Format und Stunde; mit `blase` danach eines mit offener Blase. */
async function fotografiere(
  browser: Browser,
  daten: Spieldaten,
  ziel: { karte: string; format: Format; stunde: number; blase: boolean },
): Promise<void> {
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ORDNER, `${ziel.karte}.stand.json`);
  writeFileSync(datei, JSON.stringify({ ...sim, karte: ziel.karte }));
  const grund = standAus(daten, datei);
  const [x, y] = FELD ?? [];
  const position =
    x !== undefined && y !== undefined ? { ...grund.position, x, y } : grund.position;
  const stand = {
    ...grund,
    position,
    spieluhr: ZWEITER_TAG + ziel.stunde * MINUTEN_JE_STUNDE,
  };
  const format = ziel.format === "quer" ? geraet("iPhone 15 landscape") : devices["Pixel 7"];
  const kontext = await browser.newContext({ ...format, baseURL: ADRESSE });
  try {
    const seite = await kontext.newPage();
    await starteMitStand(seite, stand);
    await schliesseHinweise(seite);
    // Die Hinweistafel verdeckt sonst die Nordwand (Fenster auf dem Dachboden).
    const tafel = '[data-testid="abenteuer-steuerhinweis"] { visibility: hidden !important; }';
    await seite.addStyleTag({ content: tafel });
    await seite.waitForTimeout(AUFBAU_MS);
    const name = `${ziel.karte}_${ziel.format}_${String(ziel.stunde).padStart(2, "0")}`;
    await seite.screenshot({ path: join(ORDNER, `${name}.png`) });
    if (!ziel.blase) return;
    await seite.getByTestId("abenteuer-sonnenstand").click();
    await seite.waitForTimeout(KURZ_MS);
    await seite.screenshot({ path: join(ORDNER, `${name}_blase.png`) });
  } finally {
    await kontext.close();
  }
}

test("Licht: jede Karte zu jeder Stunde, hoch und quer", async () => {
  test.skip(!STAND || !ORDNER, "nur mit PROBE_STAND und LICHTFOTO_ORDNER");
  test.setTimeout(FOTO_MS);
  mkdirSync(ORDNER, { recursive: true });
  const daten = ladeSpieldaten();
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  try {
    for (const karte of KARTEN) {
      for (const format of FORMATE) {
        for (const stunde of STUNDEN) {
          const blase = stunde === BLASE_STUNDE;
          await fotografiere(browser, daten, { karte, format, stunde, blase });
        }
      }
    }
  } finally {
    await browser.close();
  }
});
