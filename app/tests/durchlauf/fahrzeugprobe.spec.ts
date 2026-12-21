/**
 * Fahrzeugprobe (Befund des Autors 21.12.2026, Foto 6: Juno stand mitten im fahrenden Bus; „von
 * keiner Richtung durch ein Fahrzeug, egal ob es steht oder fährt“): Der Held läuft eine Weile
 * zufällig auf und neben einer Straße mit Verkehr, in alle acht Richtungen, zu Fuß. Alle 100 ms
 * hält die Probe fest, ob sein Körper in einem Fahrzeug steckt (fahrzeugkoerper.ts,
 * heldImFahrzeug). Erwartung: nie. Dazu Fotos alle 5 Sekunden.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs):
 *   PROBE_STAND=DATEI.json FAHRZEUGPROBE_STELLE="riverton.aussen,30,25" FAHRZEUGPROBE_ORDNER=ORDNER \
 *   [FAHRZEUGPROBE_SEKUNDEN=90] [FAHRZEUGPROBE_STUNDE=12] CHROMIUM_PFAD=… npx playwright test \
 *   --config playwright.durchlauf.config.ts fahrzeugprobe
 * Ergebnis: ORDNER/bericht.json (Stichproben, davon im Fahrzeug, Fahrzeuge gesehen) und Fotos.
 * Nicht in CI (braucht das private Spielpaket für die Fahrzeugbögen).
 * Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, test } from "@playwright/test";
import { starteMitStand, zufallMit } from "../e2e/abenteuer-affe";
import { standAus } from "./simstand";
import { ladeSpieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const ORDNER = process.env.FAHRZEUGPROBE_ORDNER ?? "/tmp/fahrzeugprobe";
const STELLE = (process.env.FAHRZEUGPROBE_STELLE ?? "riverton.aussen,30,25").split(",");
const SEKUNDEN = Number(process.env.FAHRZEUGPROBE_SEKUNDEN ?? "90");
const STUNDE = Number(process.env.FAHRZEUGPROBE_STUNDE ?? "12");
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const MINUTEN_JE_STUNDE = 60;
const MS_JE_S = 1000;
const STICHPROBE_MS = 100;
const FOTO_ALLE_MS = 5000;
const LADEN_MS = 4000;
/** So weit (Felder) darf der Held quer von der Stelle weg, längs WEIT. */
const NAH = 2;
const WEIT = 12;
const SCHRITT_MS = [300, 900] as const;
const TASTEN = [
  ["ArrowUp"],
  ["ArrowDown"],
  ["ArrowLeft"],
  ["ArrowRight"],
  ["ArrowUp", "ArrowLeft"],
  ["ArrowUp", "ArrowRight"],
  ["ArrowDown", "ArrowLeft"],
  ["ArrowDown", "ArrowRight"],
] as const;

interface Stichprobe {
  readonly drin: boolean;
  readonly fahrzeuge: number;
}

test("Fahrzeugprobe: der Held steckt nie in einem Fahrzeug", async () => {
  test.skip(!STAND, "nur mit PROBE_STAND");
  test.setTimeout((SEKUNDEN + 120) * MS_JE_S);
  mkdirSync(ORDNER, { recursive: true });
  const [karte = "", x = "0", y = "0"] = STELLE;
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ORDNER, "stand.json");
  writeFileSync(datei, JSON.stringify({ ...sim, karte }));
  const stand = standAus(ladeSpieldaten(), datei);
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  const kontext = await browser.newContext({ ...devices["Pixel 7"], baseURL: ADRESSE });
  const seite = await kontext.newPage();
  await seite.addInitScript(() => {
    (globalThis as { __verkehrSofort?: boolean }).__verkehrSofort = true;
  });
  await starteMitStand(seite, {
    ...stand,
    position: { ...stand.position, karte, x: Number(x), y: Number(y), richtung: "unten" },
    spieluhr: STUNDE * MINUTEN_JE_STUNDE,
  });
  await seite.waitForTimeout(LADEN_MS); // Szene und Körper stehen, die ersten Fahrzeuge kommen
  const zufall = zufallMit(1);
  const proben: Stichprobe[] = [];
  const ende = Date.now() + SEKUNDEN * MS_JE_S;
  let foto = 0;
  while (Date.now() < ende) {
    const tasten = await zurStrasse(seite, Number(x), Number(y), () => zufall());
    const dauer = SCHRITT_MS[0] + zufall() * (SCHRITT_MS[1] - SCHRITT_MS[0]);
    for (const t of tasten) await seite.keyboard.down(t);
    for (let t = 0; t < dauer; t += STICHPROBE_MS) {
      await seite.waitForTimeout(STICHPROBE_MS);
      proben.push(await stichprobe(seite));
    }
    for (const t of tasten) await seite.keyboard.up(t);
    if (Date.now() - foto > FOTO_ALLE_MS) {
      foto = Date.now();
      await seite.screenshot({ path: join(ORDNER, `foto-${proben.length}.png`) });
    }
  }
  const drin = proben.filter((p) => p.drin).length;
  const gesehen = Math.max(...proben.map((p) => p.fahrzeuge), 0);
  writeFileSync(
    join(ORDNER, "bericht.json"),
    JSON.stringify({ karte, x, y, stichproben: proben.length, drin, gesehen }, null, 2),
  );
  console.log(
    `Fahrzeugprobe ${karte}: ${proben.length} Stichproben, ${drin} im Fahrzeug, bis ${gesehen} Fahrzeuge`,
  );
  await browser.close();
  test.expect(gesehen).toBeGreaterThan(0);
  test.expect(drin).toBe(0);
});

/**
 * Zufällige Richtung, aber zurück zur Stelle, wenn der Held mehr als NAH Felder von ihr weg ist
 * (Kachel aus der Testkennung abenteuer-kachel): Er soll den Fahrzeugen nahe bleiben.
 */
async function zurStrasse(
  seite: import("@playwright/test").Page,
  x: number,
  y: number,
  zufall: () => number,
): Promise<readonly string[]> {
  const text = await seite
    .getByTestId("abenteuer-kachel")
    .textContent()
    .catch(() => "");
  const [hx, hy] = (text ?? "").split(",").map(Number);
  if (hy !== undefined && Number.isFinite(hy) && Math.abs(hy - y) > NAH) {
    return [hy > y ? "ArrowUp" : "ArrowDown"];
  }
  if (hx !== undefined && Number.isFinite(hx) && Math.abs(hx - x) > WEIT) {
    return [hx > x ? "ArrowLeft" : "ArrowRight"];
  }
  return TASTEN[Math.floor(zufall() * TASTEN.length)] ?? TASTEN[0];
}

/** Steckt der Held jetzt in einem Fahrzeug, und wie viele fahren? */
function stichprobe(seite: import("@playwright/test").Page): Promise<Stichprobe> {
  return seite.evaluate(() => {
    const schicht = (
      globalThis as {
        __verkehrsschicht?: {
          koerper: { heldImFahrzeug(): boolean };
          fahrzeuge(): readonly unknown[];
        };
      }
    ).__verkehrsschicht;
    return {
      drin: schicht?.koerper.heldImFahrzeug() ?? false,
      fahrzeuge: schicht?.fahrzeuge().length ?? 0,
    };
  });
}
