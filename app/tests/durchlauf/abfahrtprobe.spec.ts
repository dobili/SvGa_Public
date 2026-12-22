/**
 * Abfahrtprobe (Befund des Autors 22.12.2026, Foto „Ihr steigt ein“ ohne Bus; Vorgabe S2): an jeder
 * Haltestelle mit `#fahrzeug:ROUTE>abfahrt` das Fahrzeug ankommen lassen und dann einsteigen wie aus
 * dem Dialog (useBuehne.ts, `__fahre`). Gemessen: Zeit bis der Held eingestiegen ist, ob das
 * Fahrzeug eine Sekunde danach noch am Halt steht, und ob es mit der nächsten Zeile abfährt
 * (verkehrsschicht.ts abfahrt, wie loeseAbfahrt). Dazu ein Foto je Haltestelle.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs, etwa --akt 3):
 *   PROBE_STAND=DATEI.json ABFAHRT_ORDNER=ORDNER [ABFAHRT_NUR=cedarCreek.aussen] CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts abfahrtprobe
 * ABFAHRT_NEULADEN=1 lädt nach der Ankunft neu (das Story-Fahrzeug ist dann fort) und steigt danach ein.
 * Ergebnis: ORDNER/ergebnis.json und Fotos. Nicht in CI (Paketbilder).
 * Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, test, type Browser, type Page } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { standAus } from "./simstand";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const ORDNER = process.env.ABFAHRT_ORDNER ?? "/tmp/abfahrtprobe";
const NUR = process.env.ABFAHRT_NUR ?? "";
/** ABFAHRT_NEULADEN=1: nach der Ankunft neu laden, dann einsteigen (Fahrzeug fehlt, Punkt 5). */
const NEULADEN = process.env.ABFAHRT_NEULADEN === "1";
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const LADEN_MS = 4000;
const ANKUNFT_MS = 40_000;
const EINSTIEG_MS = 30_000;
const NACH_EINSTIEG_MS = 1000;
const POLL_MS = 100;
const PROBE_MS = 15 * 60_000;

/** Eine Haltestelle: Karte, Route, Einsteigende wie im Dialog, Feld des Helden einige Felder weg. */
interface Halt {
  readonly karte: string;
  readonly route: string;
  readonly personen: string;
  readonly x: number;
  readonly y: number;
  /** Dialogvariablen, mit denen das Fahrzeug schon steht (Route `steht`). */
  readonly vars?: Readonly<Record<string, unknown>>;
}

/** Alle Routen mit `>abfahrt` in den Dialogen (Stand 22.12.2026). */
const HALTE: readonly Halt[] = [
  { karte: "cedarCreek.aussen", route: "bus", personen: "held,kettering", x: 44, y: 28 },
  { karte: "mapleFalls.park", route: "bus", personen: "held", x: 32, y: 19 },
  { karte: "ironwood.aussen", route: "riverton", personen: "held", x: 20, y: 27 },
  { karte: "ironwood.aussen", route: "fernbus", personen: "held,juno", x: 20, y: 27 },
  { karte: "desertSprings.aussen", route: "morgenzug", personen: "held", x: 18, y: 2 },
  {
    karte: "desertSprings.aussen",
    route: "highwayFahrt",
    personen: "held,mutter,juno",
    x: 12,
    y: 16,
  },
  {
    karte: "portDelacroix.aussen",
    route: "wuestenzugFahrt",
    personen: "held",
    x: 4,
    y: 22,
    vars: { abschiedPortDelacroixGesehen: true },
  },
  {
    karte: "crossroads.aussen",
    route: "fernbusFahrt",
    personen: "held,mutter,juno",
    x: 8,
    y: 24,
  },
];

/** Zustand des Fahrzeugs der Route und des Helden (Felder, die TypeScript privat hält). */
function zustand(seite: Page, route: string) {
  return seite.evaluate((r) => {
    type F = { route: { name: string }; haltBei: number | null; strecke: number; tempo: number };
    type Schicht = { fahrzeuge(): readonly F[]; koerper: { held: { alpha: number } } };
    const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
    const f = v?.fahrzeuge().find((x) => x.route.name === r);
    const amHalt = !!f && f.haltBei !== null && f.strecke >= f.haltBei && f.tempo === 0;
    return {
      da: !!f,
      strecke: f?.strecke ?? 0,
      amHalt,
      faehrt: !!f && f.tempo > 0,
      held: v?.koerper.held.alpha ?? 1,
    };
  }, route);
}

/** Wartet, bis `pruefe` gilt; Ausgabe die vergangene Zeit oder null nach der Frist. */
async function bis(pruefe: () => Promise<boolean>, frist: number): Promise<number | null> {
  const beginn = Date.now();
  while (Date.now() - beginn < frist) {
    if (await pruefe()) return Date.now() - beginn;
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  return null;
}

/** Ein `#fahrzeug:`-Wert über den Weg des Dialogs (useBuehne.ts, nur mit __verkehrSofort). */
const fahre = (seite: Page, wert: string) =>
  seite.evaluate((w) => (globalThis as { __fahre?: (w: string) => void }).__fahre?.(w), wert);

async function probe(browser: Browser, daten: Spieldaten, h: Halt): Promise<object> {
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ORDNER, `${h.karte}-${h.route}.stand.json`);
  const vars = { ...(sim.vars as Record<string, unknown>), ...h.vars };
  writeFileSync(datei, JSON.stringify({ ...sim, vars, karte: h.karte }));
  const stand = standAus(daten, datei);
  const kontext = await browser.newContext({ ...devices["Pixel 7"], baseURL: ADRESSE });
  const seite = await kontext.newPage();
  await seite.addInitScript(() => {
    (globalThis as { __verkehrSofort?: boolean }).__verkehrSofort = true;
  });
  await starteMitStand(seite, {
    ...stand,
    position: { ...stand.position, karte: h.karte, x: h.x, y: h.y, richtung: "oben" },
  });
  await seite.waitForTimeout(LADEN_MS);
  if (!(await zustand(seite, h.route)).amHalt) await fahre(seite, `${h.route}>ankunft`);
  const ankunft = await bis(async () => (await zustand(seite, h.route)).amHalt, ANKUNFT_MS);
  if (NEULADEN) {
    // Neu laden mitten in der Szene: Das Story-Fahrzeug ist danach fort, die Zeile kommt wieder.
    await seite.reload();
    await seite.locator(".abenteuer-welt canvas").waitFor({ timeout: ANKUNFT_MS });
    await seite.waitForTimeout(LADEN_MS);
  }
  await fahre(seite, `${h.route}>abfahrt:${h.personen}`);
  const einstieg = await bis(async () => (await zustand(seite, h.route)).held === 0, EINSTIEG_MS);
  await seite.waitForTimeout(NACH_EINSTIEG_MS);
  const danach = await zustand(seite, h.route);
  await seite.screenshot({ path: join(ORDNER, `${h.karte}-${h.route}.png`) });
  // Nächste Zeile: das Fahrzeug fährt ab (wie loeseAbfahrt).
  await seite.evaluate((r) => {
    type Schicht = { abfahrt(r: string): unknown };
    (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht?.abfahrt(r);
  }, h.route);
  const ab = await bis(async () => {
    const z = await zustand(seite, h.route);
    return z.faehrt || !z.da;
  }, NACH_EINSTIEG_MS * 3);
  await seite.waitForTimeout(NACH_EINSTIEG_MS);
  const spaeter = await zustand(seite, h.route);
  // Felder, die es wirklich fuhr (Morgenzug 22.12.2026: rollte an und hielt vor seinem Fahrgast).
  const gefahren = spaeter.da ? Math.round(spaeter.strecke - danach.strecke) : "aus dem Bild";
  await kontext.close();
  const ergebnis = { stehtNachEinstieg: danach.amHalt, faehrtMitNaechsterZeile: ab, gefahren };
  return { ...h, ankunft, einstieg, ...ergebnis };
}

test("Abfahrtprobe: Einsteigen an jeder Haltestelle", async () => {
  test.skip(!STAND, "nur mit PROBE_STAND");
  test.setTimeout(PROBE_MS);
  mkdirSync(ORDNER, { recursive: true });
  const daten = ladeSpieldaten();
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  const ergebnis: object[] = [];
  for (const h of HALTE.filter((x) => !NUR || x.karte === NUR)) {
    const e = await probe(browser, daten, h).catch((f: Error) => ({ ...h, fehler: f.message }));
    console.log(JSON.stringify(e));
    ergebnis.push(e);
  }
  await browser.close();
  writeFileSync(join(ORDNER, "ergebnis.json"), JSON.stringify(ergebnis, null, 2));
});
