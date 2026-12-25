/**
 * Glasprobe (Hinweis des Verifizierers 22.12.2026, Auftrag des Hauptchats): Auf der Glasbrücke
 * (wegIronwoodSilicon.glasbruecke) fahren Autos senkrecht unter dem Deck durch. Beim Herausfahren
 * sprang ein Wagen kurz über Deck und Held. Die Probe stellt den Helden aufs Deck und protokolliert
 * alle GLAS_TAKT_MS die Tiefe des Helden und jedes Wagenbilds; gezählt wird jedes Bild, das eine
 * Brückenfläche berührt und dabei über dem Helden liegt (Erwartung: nie).
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs, etwa --akt 3):
 *   PROBE_STAND=DATEI.json GLAS_ORDNER=ORDNER [GLAS_STELLE=62,12] CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts glasprobe
 * Ergebnis: ORDNER/glas.json und Fotos der Fälle. Nicht in CI (Paketbilder).
 * Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, test } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { standAus } from "./simstand";
import { ladeSpieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const ORDNER = process.env.GLAS_ORDNER ?? "/tmp/glasprobe";
const [SX = "62", SY = "12"] = (process.env.GLAS_STELLE ?? "").split(",").filter(Boolean);
const KARTE = "wegIronwoodSilicon.glasbruecke";
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const LADEN_MS = 4000;
const TAKT_MS = 350;
const SCHRITTE = 120;
const FOTOS_HOECHSTENS = 6;

test("Glasprobe: kein Wagen springt über Deck und Held", async () => {
  test.skip(!STAND, "nur mit PROBE_STAND");
  test.setTimeout(5 * 60_000);
  mkdirSync(ORDNER, { recursive: true });
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ORDNER, "stand.json");
  writeFileSync(datei, JSON.stringify({ ...sim, karte: KARTE }));
  const stand = standAus(ladeSpieldaten(), datei);
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  const kontext = await browser.newContext({ ...devices["Pixel 7"], baseURL: ADRESSE });
  const seite = await kontext.newPage();
  await seite.addInitScript(() => {
    (globalThis as { __verkehrSofort?: boolean }).__verkehrSofort = true;
  });
  const position = { ...stand.position, karte: KARTE, x: Number(SX), y: Number(SY) };
  await starteMitStand(seite, { ...stand, position: { ...position, richtung: "unten" } });
  await seite.waitForTimeout(LADEN_MS);
  const protokoll: object[] = [];
  let falsch = 0;
  let fotos = 0;
  for (let i = 0; i < SCHRITTE; i++) {
    const p = await probe(seite);
    protokoll.push(p);
    if (p.falsch.length) {
      falsch += p.falsch.length;
      if (fotos++ < FOTOS_HOECHSTENS)
        await seite.screenshot({ path: join(ORDNER, `falsch-${String(i).padStart(3, "0")}.png`) });
    }
    await seite.waitForTimeout(TAKT_MS);
  }
  writeFileSync(join(ORDNER, "glas.json"), JSON.stringify(protokoll));
  const wagen = protokoll.reduce((n, p) => n + (p as { wagen: unknown[] }).wagen.length, 0);
  console.log(
    `Glasprobe: ${SCHRITTE} Takte, ${wagen} Wagenbilder, ${falsch} über dem Helden auf der Brücke`,
  );
  await browser.close();
  test.expect(wagen).toBeGreaterThan(0);
  test.expect(falsch).toBe(0);
});

/** Tiefe des Helden und der Wagenbilder; „falsch“: Bild berührt eine Brücke und liegt über dem Helden. */
function probe(seite: import("@playwright/test").Page) {
  return seite.evaluate(() => {
    type Bild = {
      x: number;
      y: number;
      depth: number;
      visible: boolean;
      alpha: number;
      getBounds(): { left: number; top: number; right: number; bottom: number };
    };
    type F = { links: number; oben: number; rechts: number; unten: number };
    type Schicht = {
      darstellungen: Map<number, { bilder: Bild[] }>;
      bruecken: { flaechen: readonly F[] };
      koerper: { held: { y: number; depth: number } };
    };
    const s = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
    if (!s) return { held: 0, wagen: [], falsch: [] };
    const held = s.koerper.held.depth;
    const wagen = [...s.darstellungen.values()]
      .flatMap((d) => d.bilder)
      .filter((b) => b.visible && b.alpha > 0);
    const falsch = wagen.filter((b) => {
      const r = b.getBounds();
      const aufBruecke = s.bruecken.flaechen.some(
        (f) => r.left <= f.rechts && r.right >= f.links && r.top <= f.unten && r.bottom >= f.oben,
      );
      return aufBruecke && b.depth > held;
    });
    const runde = (n: number) => Math.round(n * 10) / 10;
    return {
      held: runde(held),
      wagen: wagen.map((b) => [runde(b.x), runde(b.y), runde(b.depth)]),
      falsch: falsch.map((b) => [runde(b.x), runde(b.y), runde(b.depth)]),
    };
  });
}
