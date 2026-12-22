/**
 * Übergangsprobe (Auftrag des Hauptchats 22.12.2026): Kommt der Held an jedem Übergang hinaus, den
 * eine Route kreuzt, auch wenn dort ein Fahrzeug steht? Anlass war die Wegsperre S17 am Diner: Ein
 * Wagen hielt vor dem Helden halb hinter dem Rand und gab den Übergang nie frei.
 * Je Übergang bei gedrosselter CPU (CDP) zwei Lagen:
 * - „geht“: Der Held läuft von innen zum Übergang, während auf allen Routen sofort Wagen kommen.
 * - „steht“: Er steht erst STEHEN_MS auf der Fahrbahn kurz vor dem Übergang, bis Wagen vor ihm
 *   halten (auch solche, die schon im Bild sind), dann geht er los.
 * Gemessen wird, nach wie vielen Millisekunden die Karte wechselt oder ein Gespräch aufgeht; sonst
 * stehen die Fahrzeuge nahe dem Helden im Bericht und ein Foto liegt im Ordner.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs --akt 3):
 *   PROBE_STAND=/tmp/akt3.json UEBERGANG_ORDNER=/tmp/ueb [UEBERGANG_DROSSELUNG=6] [UEBERGANG_NUR=
 *   wegDesertSummit.diner] CHROMIUM_PFAD=… npx playwright test --config
 *   playwright.durchlauf.config.ts uebergangsprobe
 * Nicht in CI. Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, expect, test, type Browser, type Page } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { standAus } from "./simstand";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const ORDNER = process.env.UEBERGANG_ORDNER ?? "";
const NUR = (process.env.UEBERGANG_NUR ?? "").split(",").filter(Boolean);
const RATE = Number(process.env.UEBERGANG_DROSSELUNG ?? "6");
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const PROBE_MS = 90 * 60_000;
const LADEN_MS = 4000;
const STEHEN_MS = 12_000;
const HALTEN_MS = 30_000;
const NACHSCHUB_MS = 4000;
const POLL_MS = 250;
/** So viele Felder vor dem Übergang beginnt er zu gehen oder steht er. */
const ANLAUF = 7;
const DAVOR = 2;

type Taste = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown";
const SCHRITT: Readonly<Record<Taste, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Übergänge, deren Felder eine Route (Fahrbahn ± 1 Feld) trifft: Karte, Feld, Richtung hinaus. */
const STELLEN: readonly (readonly [string, number, number, Taste])[] = [
  ["mapleFalls.aussen", 63, 26, "ArrowRight"],
  ["mapleFalls.park", 0, 16, "ArrowLeft"],
  ["mapleFalls.park", 43, 16, "ArrowRight"],
  ["cedarCreek.aussen", 0, 20, "ArrowLeft"],
  ["wegMapleCedar.landstrasse", 0, 16, "ArrowLeft"],
  ["wegMapleCedar.landstrasse", 119, 16, "ArrowRight"],
  ["wegMapleCedar.flussweg", 0, 16, "ArrowLeft"],
  ["wegMapleCedar.flussweg", 119, 16, "ArrowRight"],
  ["riverton.aussen", 6, 22, "ArrowUp"],
  ["siliconBay.altstadt", 71, 21, "ArrowRight"],
  ["portDelacroix.aussen", 19, 25, "ArrowUp"],
  ["desertSprings.aussen", 0, 19, "ArrowLeft"],
  ["wegDesertSummit.diner", 0, 16, "ArrowLeft"],
  ["wegDesertSummit.diner", 149, 16, "ArrowRight"],
  ["wegDesertSummit.bergstrasse", 39, 121, "ArrowRight"],
  ["wegDesertSummit.bergstrasse", 19, 0, "ArrowUp"],
  ["ghostTown.aussen", 0, 21, "ArrowLeft"],
  ["ghostTown.aussen", 55, 21, "ArrowRight"],
  ["capitalArena.aussen", 0, 40, "ArrowLeft"],
  ["capitalArena.aussen", 79, 37, "ArrowRight"],
  ["capitalArena.innenstadt", 0, 34, "ArrowLeft"],
];

/** Auf jeder Route kommt das nächste Fahrzeug sofort (verkehrsschicht.ts, sofort). */
const nachschub = (seite: Page) =>
  seite.evaluate(() => {
    const g = globalThis as { __verkehrsschicht?: { sofort(): void } };
    g.__verkehrsschicht?.sofort();
  });

/** Karte, Gespräch und die Fahrzeuge der Karte (Route, Strecke, Tempo, Grundriss in Feldern). */
function lage(seite: Page) {
  return seite.evaluate(() => {
    type F = { id: number; route: { name: string }; strecke: number; tempo: number };
    type R = { x: number; y: number; breite: number; hoehe: number };
    type Schicht = { fahrzeuge(): readonly F[]; koerper: { rechtecke: Map<number, R[]> } };
    const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
    const KACHEL = 16;
    const feld = (n: number) => Math.round((n / KACHEL) * 10) / 10;
    return {
      szene: document.querySelector("canvas")?.getAttribute("data-szene") ?? "",
      kachel: document.querySelector("[data-testid='abenteuer-kachel']")?.textContent ?? "",
      dialog: document.querySelector("[data-testid='abenteuer-dialog']") !== null,
      wagen: (v?.fahrzeuge() ?? []).map((f) => ({
        route: f.route.name,
        tempo: Math.round(f.tempo * 10) / 10,
        felder: (v?.koerper.rechtecke.get(f.id) ?? []).map((r) =>
          [r.x, r.y, r.x + r.breite, r.y + r.hoehe].map(feld),
        ),
      })),
    };
  });
}

/** Geht in Richtung `taste`, bis die Karte wechselt oder ein Gespräch aufgeht; ms oder null. */
async function gehHinaus(seite: Page, taste: Taste, szene: string): Promise<number | null> {
  const beginn = Date.now();
  let naechster = 0;
  await seite.keyboard.down(taste);
  try {
    while (Date.now() - beginn < HALTEN_MS) {
      const l = await lage(seite);
      if (l.dialog || l.szene !== szene) return Date.now() - beginn;
      if (Date.now() > naechster) {
        await nachschub(seite);
        naechster = Date.now() + NACHSCHUB_MS;
      }
      await seite.waitForTimeout(POLL_MS);
    }
    return null;
  } finally {
    await seite.keyboard.up(taste);
  }
}

/** Eine Stelle in einer Lage: Ergebnis als Zeile. */
async function pruefe(
  browser: Browser,
  daten: Spieldaten,
  [karte, x, y, taste]: (typeof STELLEN)[number],
  steht: boolean,
): Promise<{ hinaus: number | null } & Record<string, unknown>> {
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ORDNER, `${karte}.stand.json`);
  writeFileSync(datei, JSON.stringify({ ...sim, karte }));
  const stand = standAus(daten, datei);
  const [dx, dy] = SCHRITT[taste];
  const ab = steht ? DAVOR : ANLAUF;
  const kontext = await browser.newContext({ ...devices["Pixel 7"], baseURL: ADRESSE });
  const seite = await kontext.newPage();
  const position = { ...stand.position, karte, x: x - dx * ab, y: y - dy * ab };
  await starteMitStand(seite, { ...stand, position });
  await seite.waitForTimeout(LADEN_MS);
  const cdp = await kontext.newCDPSession(seite);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: RATE });
  const { szene } = await lage(seite);
  await nachschub(seite);
  if (steht) await seite.waitForTimeout(STEHEN_MS);
  const vorher = await lage(seite);
  const hinaus = await gehHinaus(seite, taste, szene);
  const nachher = await lage(seite);
  const name = `${karte}-${x}-${y}-${steht ? "steht" : "geht"}`;
  if (hinaus === null) await seite.screenshot({ path: join(ORDNER, `${name}.png`) });
  await kontext.close();
  const ende = hinaus === null ? { nachher } : { danach: nachher.szene, gespraech: nachher.dialog };
  return { name, hinaus, von: vorher.kachel, wagenVorher: vorher.wagen, ...ende };
}

test("Übergangsprobe: hinaus trotz Fahrzeug auf der Fahrbahn", async () => {
  test.skip(!STAND || !ORDNER, "nur mit PROBE_STAND und UEBERGANG_ORDNER");
  test.setTimeout(PROBE_MS);
  mkdirSync(ORDNER, { recursive: true });
  const daten = ladeSpieldaten();
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  const haengt: string[] = [];
  try {
    for (const stelle of STELLEN) {
      if (NUR.length > 0 && !NUR.includes(stelle[0])) continue;
      for (const steht of [false, true]) {
        const e = await pruefe(browser, daten, stelle, steht);
        console.log(`Übergangsprobe: ${JSON.stringify(e)}`);
        if (e.hinaus === null) haengt.push(String(e.name));
      }
    }
  } finally {
    await browser.close();
  }
  expect(haengt).toEqual([]);
});
