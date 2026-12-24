/**
 * Verkehrszeuge: steht an einer Stelle der Karte, beobachtet den Verkehr und schreibt auf, wie viele
 * Fahrzeuge die Karte wieder verlassen und welches Hindernis ein haltendes Fahrzeug meldet.
 *
 * Warum (Fund 24.12.2026, Campus Silicon Bay): Autos hielten dauerhaft vor dem Wachmann, der auf der
 * Fahrbahn seine Runde ging. Auf Fotos sieht man nur den Stau, nicht den Grund.
 * Aufruf (im Ordner app/, nach npm run build mit ABENTEUER_PRIVAT):
 *   PROBE_STAND=DATEI.json ZEUGE_STELLEN="karte,x,y,stunde;karte,x,y,stunde" [ZEUGE_SEKUNDEN=120] \
 *     ZEUGE_ZIEL=DATEI.json CHROMIUM_PFAD=… npx playwright test \
 *     --config playwright.durchlauf.config.ts verkehrszeuge
 * Der erste Wagen kommt sofort (`__verkehrSofort`), danach gilt der Takt der Route.
 * Nicht in CI. Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts; liest den Prüfhaken
 * `__verkehrsschicht` (verkehrsschicht.ts), ändert nichts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium, devices, test, type Browser } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { standAus } from "./simstand";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const ZIEL = process.env.ZEUGE_ZIEL ?? "/tmp/verkehrszeuge.json";
const SEKUNDEN = Number(process.env.ZEUGE_SEKUNDEN ?? "120");
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const TAKT_MS = 500;
const JE_SEKUNDE = 1000 / TAKT_MS;
const MINUTEN_JE_STUNDE = 60;
const TESTFRIST_MS = 120 * 60_000;

/** Ein haltendes oder fahrendes Fahrzeug in einer Messung. */
interface Wagen {
  readonly id: number;
  readonly route: string;
  readonly strecke: number;
  readonly steht: boolean;
  /** Feld der Mitte und, wenn es steht, belegte Felder ringsum mit dem, was dort liegt. */
  readonly feld: readonly [number, number];
  readonly hindernisse: readonly string[];
}

/** Läuft im Browser: der Verkehr jetzt. */
function miss(): Wagen[] {
  type Bild = { x: number; y: number; name?: string; visible?: boolean; texture?: { key: string } };
  type Schicht = {
    fahrzeuge(): { id: number; route: { name: string }; strecke: number; tempo: number }[];
    bildlagen(): { x: number; y: number }[];
    belegt(x: number, y: number): boolean;
    kachel: number;
    szene: {
      children: { list: Bild[] };
      belebungsschicht?: {
        darsteller: { v: { name?: string }; b: { x: number; y: number } }[];
        tierweg: { feste: Set<string> };
      };
    };
  };
  const s = (globalThis as unknown as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
  if (!s) return [];
  const lagen = s.bildlagen();
  return s.fahrzeuge().map((f, i) => {
    const l = lagen[i] ?? { x: 0, y: 0 };
    const mitte: [number, number] = [Math.floor(l.x / s.kachel), Math.floor(l.y / s.kachel)];
    const hindernisse: string[] = [];
    for (let dx = -5; f.tempo === 0 && dx <= 5; dx++)
      for (let dy = -2; dy <= 2; dy++) {
        const [x, y] = [mitte[0] + dx, mitte[1] + dy];
        if (!s.belegt(x, y)) continue;
        const wer = s.szene.children.list
          .filter((b) => b.visible && Math.abs(b.x / s.kachel - x - 0.5) < 0.8)
          .filter((b) => Math.abs(b.y / s.kachel - y - 0.5) < 1.6)
          .map((b) => b.name || b.texture?.key || "")
          .filter((n) => n && !n.startsWith("fahrzeug"));
        const leben = s.szene.belebungsschicht;
        for (const d of leben?.darsteller ?? [])
          if (Math.round(d.b.x) === x && Math.round(d.b.y) === y) wer.push(`belebung:${d.v.name}`);
        if (leben?.tierweg.feste.has(`${x},${y}`)) wer.push("festes Feld");
        hindernisse.push(`${x},${y} ${[...new Set(wer)].join("|")}`);
      }
    const { id, strecke, tempo } = f;
    return { id, route: f.route.name, strecke, steht: tempo === 0, feld: mitte, hindernisse };
  });
}

/** Beobachtet eine Stelle; Ausgabe: gesehene und verschwundene Wagen, längster Halt, Hindernisse. */
async function beobachte(browser: Browser, daten: Spieldaten, angabe: string): Promise<object> {
  const [karte = "", x = "0", y = "0", stunde = "13"] = angabe.split(",");
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  writeFileSync(`${ZIEL}.stand`, JSON.stringify({ ...sim, karte }));
  const stand = standAus(daten, `${ZIEL}.stand`);
  const kontext = await browser.newContext({ ...devices["Pixel 7"], baseURL: ADRESSE });
  const seite = await kontext.newPage();
  await seite.addInitScript(() => {
    (globalThis as { __verkehrSofort?: boolean }).__verkehrSofort = true;
  });
  await starteMitStand(seite, {
    ...stand,
    position: { ...stand.position, x: Number(x), y: Number(y), richtung: "unten" },
    spieluhr: Number(stunde) * MINUTEN_JE_STUNDE,
  });
  const letzte = new Map<number, Wagen>();
  const halt = new Map<number, number>();
  const gruende = new Map<string, number>();
  let jetzt: Wagen[] = [];
  for (let i = 0; i < SEKUNDEN * JE_SEKUNDE; i++) {
    await seite.waitForTimeout(TAKT_MS);
    jetzt = await seite.evaluate(miss);
    for (const w of jetzt) {
      letzte.set(w.id, w);
      if (!w.steht) continue;
      halt.set(w.id, (halt.get(w.id) ?? 0) + 1);
      for (const h of w.hindernisse) gruende.set(h, (gruende.get(h) ?? 0) + 1);
    }
  }
  await kontext.close();
  const da = new Set(jetzt.map((w) => w.id));
  return {
    angabe,
    gesehen: letzte.size,
    verlassen: [...letzte.keys()].filter((id) => !da.has(id)).length,
    haltSekunden: Object.fromEntries([...halt].map(([id, n]) => [id, n / JE_SEKUNDE])),
    hindernisse: [...gruende].sort((a, b) => b[1] - a[1]).slice(0, 12),
    zuletzt: [...letzte.values()],
  };
}

test("Verkehr beobachten", async () => {
  test.skip(!STAND, "nur mit PROBE_STAND");
  test.setTimeout(TESTFRIST_MS);
  const daten = ladeSpieldaten();
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  const berichte: object[] = [];
  for (const s of (process.env.ZEUGE_STELLEN ?? "").split(";").filter(Boolean)) {
    berichte.push(await beobachte(browser, daten, s));
    writeFileSync(ZIEL, JSON.stringify(berichte, null, 1));
  }
  await browser.close();
});
