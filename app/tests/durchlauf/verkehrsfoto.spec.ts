/**
 * Verkehrsfotos (Auftrag des Hauptchats 11.12.2026): das Spiel an Straßen mit Verkehr öffnen und
 * nach einer Wartezeit Bildschirmfotos machen: je Karte mit Routen eines, dazu Halt und Zug.
 *
 * Warum: Ob Fahrzeuge im Bild passen (Größe, Richtung, Tiefe, Dichte) und vor dem Helden halten,
 * zeigt erst das Spiel. `window.__verkehrSofort` lässt das erste Fahrzeug je Route gleich losfahren.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs, etwa --akt 4):
 *   PROBE_STAND=/tmp/akt4.json VERKEHR_ORDNER=/tmp/verkehr CHROMIUM_PFAD=… \
 *     npx playwright test --config playwright.durchlauf.config.ts verkehrsfoto
 * Vor jedem Foto wartet die Probe (bis 60 s, dann angestoßen noch einmal), bis ein Fahrzeug
 * höchstens 5 Felder vom Helden entfernt ist.
 * VERKEHR_STORY=ROUTE prüft eine Story-Fahrt (ankunft, nach der halben Serie abfahrt).
 * VERKEHR_TAGS prüft sie wie aus dem Dialog, mit Ein- und Aussteigen (siehe unten).
 * Weitere Angaben: VERKEHR_STELLE="karte,x,y,datei" für eine eigene Stelle, VERKEHR_SEKUNDEN
 * (Mindestwartezeit, Vorgabe 0), VERKEHR_SERIE (Fotos je Stelle), VERKEHR_ABSTAND_MS (Abstand, Vorgabe 1000).
 * VERKEHR_DRUECKE="oben,1500" (Kollision, Befund des Autors 19.12.2026): vor jedem Foto hält die Probe
 * diese Pfeiltaste so lange; der Held läuft gegen ein stehendes Fahrzeug, die Lage vorher und
 * nachher steht in der JSON des Fotos.
 * Fotos nur lokal oder im privaten Repository (Paketbilder). Nicht in CI.
 * Abhängigkeiten: simstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, test, type Browser, type Page } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { standAus } from "./simstand";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAND = process.env.PROBE_STAND ?? "";
const ORDNER = process.env.VERKEHR_ORDNER ?? "/tmp/verkehr";
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const MS_JE_S = 1000;
const WARTEN_S = Number(process.env.VERKEHR_SEKUNDEN ?? "0");
const SERIE = Number(process.env.VERKEHR_SERIE ?? "3");
const ABSTAND_MS = Number(process.env.VERKEHR_ABSTAND_MS ?? "1000");
const FOTO_MS = 20 * 60_000;
const KACHEL = 16;
/** Ein Fahrzeug gilt als nah, wenn seine Bildmitte so viele Felder vom Helden entfernt ist. */
const NAH_FELDER = 5;
const NAH_WARTEN_MS = 60_000;
const POLL_MS = 100;
/** Dialogvariablen der Steuerhinweise (steuerhinweise.ts hinweisvariable), alle abgehakt. */
const HINWEISE_GESEHEN = Object.fromEntries(
  ["Steuerkreuz", "Aktion", "Tagebuch", "Menue", "Rennen"].map((h) => [`hinweis${h}`, true]),
);
/** Meldungen nach dem Laden („Neu im Tagebuch“) schließen; der Ladehinweis vergeht von selbst. */
const MELDUNGEN_HOECHSTENS = 5;
const MELDUNG_MS = 400;
const LADEHINWEIS = "Spiel geladen";

/** Eine Fotostelle: Karte, Feld des Helden, Dateiname. */
interface Stelle {
  readonly karte: string;
  readonly x: number;
  readonly y: number;
  readonly datei: string;
}

/** Je Karte mit Routen eine Stelle neben der Fahrbahn (Held auf dem Gehweg, Blick zur Straße). */
const STELLEN: readonly Stelle[] = [
  { karte: "mapleFalls.aussen", x: 30, y: 29, datei: "maple-falls" },
  { karte: "desertSprings.aussen", x: 30, y: 21, datei: "desert-springs" },
  { karte: "wegDesertSummit.diner", x: 70, y: 18, datei: "diner-highway" },
  { karte: "portDelacroix.aussen", x: 30, y: 30, datei: "port-delacroix" },
  { karte: "siliconBay.aussen", x: 30, y: 37, datei: "silicon-bay" },
  // Held auf der Fahrbahn: Das Auto hält vor ihm (Auftrag: halten, wenn jemand im Weg steht).
  { karte: "desertSprings.aussen", x: 24, y: 20, datei: "halt" },
  // Schräges Stück der Einfahrt zur Tankstelle (Diagonalbilder der Pkw).
  { karte: "desertSprings.aussen", x: 35, y: 21, datei: "schraeg" },
  // Wüstenzug im oberen Gleisbogen (Route mit Halbmesser, S1).
  { karte: "desertSprings.aussen", x: 53, y: 7, datei: "zug-bogen" },
  // Wüstenzug auf dem geraden Gleis vor dem Bahnsteig, Lok ganz im Bild (Kette aus Lok und Wagen).
  { karte: "desertSprings.aussen", x: 44, y: 7, datei: "zug" },
];

function stellen(): readonly Stelle[] {
  const eigen = process.env.VERKEHR_STELLE;
  if (!eigen) return STELLEN;
  const [karte = "", x = "0", y = "0", datei = "stelle"] = eigen.split(",");
  return [{ karte, x: Number(x), y: Number(y), datei }];
}

/** VERKEHR_STORY=ROUTE: statt Takt eine Story-Fahrt (ankunft bis zum halt, später abfahrt). */
const STORY = process.env.VERKEHR_STORY ?? "";
const [DRUECKE_TASTE, DRUECKE_MS] = (process.env.VERKEHR_DRUECKE ?? "").split(",");
const PFEIL: Readonly<Record<string, string>> = {
  oben: "ArrowUp",
  unten: "ArrowDown",
  links: "ArrowLeft",
  rechts: "ArrowRight",
};

/** Kachel des Helden (Testkennung abenteuer-kachel, wie lage.ts), für die Kollisionsprobe. */
const heldlage = (seite: Page) =>
  seite.evaluate(
    () => document.querySelector("[data-testid='abenteuer-kachel']")?.textContent ?? null,
  );

/** Hält die Pfeiltaste aus VERKEHR_DRUECKE; Ausgabe: Lage des Helden vorher und nachher. */
async function drueckeGegen(seite: Page): Promise<object | null> {
  const taste = DRUECKE_TASTE ? PFEIL[DRUECKE_TASTE] : undefined;
  if (!taste) return null;
  const vorher = await heldlage(seite);
  await seite.keyboard.down(taste);
  await seite.waitForTimeout(Number(DRUECKE_MS ?? "1500"));
  await seite.keyboard.up(taste);
  return { vorher, nachher: await heldlage(seite) };
}

/**
 * VERKEHR_TAGS="fernbus>ankunft>aus:juno;fernbus>abfahrt:held,juno": Werte von `#fahrzeug:` wie im
 * Dialog (useBuehne.ts fahre, mit Türfiguren und Ausblenden), der zweite nach der halben Serie.
 * VERKEHR_VARS='{"begleiter":"juno"}' ergänzt Dialogvariablen des Stands (Begleiter).
 */
/** VERKEHR_OHNE_FAHRZEUG=1: Fotos sofort, ohne auf ein Fahrzeug zu warten (Tiere, 12.12.2026). */
const OHNE_FAHRZEUG = process.env.VERKEHR_OHNE_FAHRZEUG === "1";
const TAGS = (process.env.VERKEHR_TAGS ?? "").split(";").filter(Boolean);
const VARS = JSON.parse(process.env.VERKEHR_VARS ?? "{}") as Record<string, unknown>;

/** Ein `#fahrzeug:`-Wert über den Weg des Dialogs (useBuehne.ts, nur mit __verkehrSofort). */
async function fahreTag(seite: Page, wert: string | undefined): Promise<void> {
  if (!wert) return;
  await seite.evaluate((w) => {
    (globalThis as { __fahre?: (w: string) => void }).__fahre?.(w);
  }, wert);
}

/** Lässt das gehaltene Fahrzeug der Story-Route abfahren (verkehrsschicht.ts abfahrt). */
async function fahreAb(seite: Page): Promise<void> {
  await seite.evaluate((story) => {
    type Schicht = { abfahrt(r: string): unknown };
    (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht?.abfahrt(story);
  }, STORY);
}

/** Ausschnitt um den Helden, in dem ein Fahrzeug als „im Bild“ gilt (Kartenpixel). */
interface Nahbereich {
  readonly x: number;
  readonly y: number;
  readonly weite: number;
}

/** Ist gerade ein Fahrzeug im Nahbereich? (Bildmitte des vordersten Wagens) */
const fahrzeugNah = (n: Nahbereich): boolean => {
  type Schicht = { bildlagen(): readonly { x: number; y: number }[] };
  const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
  return (
    v?.bildlagen().some((b) => Math.abs(b.x - n.x) < n.weite && Math.abs(b.y - n.y) < n.weite) ===
    true
  );
};

/**
 * Wartet, bis ein Fahrzeug nah beim Helden ist (Stadt: eins alle 1 bis 2 Minuten). Kommt in der
 * Frist keins, stößt die Probe den Verkehr an (`sofort`) und wartet noch einmal; dann eben ohne.
 */
async function wartAufFahrzeug(seite: Page, nah: Nahbereich): Promise<void> {
  const warte = () =>
    seite.waitForFunction(fahrzeugNah, nah, { timeout: NAH_WARTEN_MS, polling: POLL_MS });
  const gefunden = await warte().then(
    () => true,
    () => false,
  );
  if (gefunden) return;
  await seite.evaluate(() =>
    (globalThis as { __verkehrsschicht?: { sofort(): void } }).__verkehrsschicht?.sofort(),
  );
  await warte().catch(() => console.warn("Verkehrsfoto: kein Fahrzeug in der Nähe"));
}

/** Schließt „Weiter“-Meldungen und wartet, bis der Ladehinweis verschwunden ist. */
async function schliesseMeldungen(seite: Page): Promise<void> {
  for (let i = 0; i < MELDUNGEN_HOECHSTENS; i++) {
    const weiter = seite.getByRole("button", { name: "Weiter" }).first();
    if (!(await weiter.isVisible().catch(() => false))) break;
    await weiter.click().catch(() => undefined);
    await seite.waitForTimeout(MELDUNG_MS);
  }
  await seite
    .getByText(LADEHINWEIS)
    .first()
    .waitFor({ state: "hidden" })
    .catch(() => undefined);
}

async function fotografiere(browser: Browser, daten: Spieldaten, s: Stelle): Promise<void> {
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ORDNER, `${s.datei}.stand.json`);
  // Fotos für den Autor ohne Einführungshinweise (Hauptchat 11.12.2026): alle als gesehen.
  const vars = { ...(sim.vars as Record<string, unknown>), ...HINWEISE_GESEHEN, ...VARS };
  writeFileSync(datei, JSON.stringify({ ...sim, vars, karte: s.karte }));
  const stand = standAus(daten, datei);
  const kontext = await browser.newContext({ ...devices["Pixel 7"], baseURL: ADRESSE });
  const seite = await kontext.newPage();
  await seite.addInitScript(() => {
    (globalThis as { __verkehrSofort?: boolean }).__verkehrSofort = true;
  });
  await starteMitStand(seite, {
    ...stand,
    position: { ...stand.position, x: s.x, y: s.y, richtung: "oben" },
  });
  await seite.waitForTimeout(WARTEN_S * MS_JE_S);
  await schliesseMeldungen(seite);
  // Nach dem Laden noch einmal anstoßen: Kurze Strecken (Zug auf dem senkrechten Gleis) waren
  // sonst schon durch, bevor die Probe hinsah.
  await seite.evaluate((story) => {
    type Schicht = { sofort(): void; ankunft(r: string): unknown; abfahrt(r: string): unknown };
    const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
    if (story) v?.ankunft(story);
    else v?.sofort();
  }, STORY);
  await fahreTag(seite, TAGS[0]);
  const nah = { x: (s.x + 0.5) * KACHEL, y: s.y * KACHEL, weite: NAH_FELDER * KACHEL };
  for (let i = 1; i <= SERIE; i++) {
    // Jedes Foto mit einem Fahrzeug im Bild (Hauptchat 11.12.2026: maple-falls-2 war leer).
    if (!OHNE_FAHRZEUG) await wartAufFahrzeug(seite, nah);
    const gedrueckt = await drueckeGegen(seite);
    await seite.screenshot({ path: join(ORDNER, `${s.datei}-${i}.png`) });
    const lage = await seite.evaluate(() => {
      type Schicht = { fahrzeuge(): readonly object[]; bildlagen(): readonly object[] };
      const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
      const fahrzeuge = v?.fahrzeuge().map((f) => ({ ...f, route: undefined }));
      // Sichtbare Figuren mit Feld (figurenblick.ts), etwa wer an der Zugtür aussteigt.
      type Blick = () => object | null;
      const figuren = (globalThis as { __abenteuerFiguren?: Blick }).__abenteuerFiguren?.();
      return { fahrzeuge, bilder: v?.bildlagen(), figuren };
    });
    writeFileSync(join(ORDNER, `${s.datei}-${i}.json`), JSON.stringify({ ...lage, gedrueckt }));
    await seite.waitForTimeout(ABSTAND_MS);
    // Story-Fahrt: nach der Hälfte der Serie fährt das gehaltene Fahrzeug wieder ab.
    if (STORY && i === Math.ceil(SERIE / 2)) await fahreAb(seite);
    if (i === Math.ceil(SERIE / 2)) await fahreTag(seite, TAGS[1]);
  }
  await kontext.close();
}

test("Verkehrsfotos je Karte", async () => {
  test.skip(!STAND, "nur mit PROBE_STAND");
  test.setTimeout(FOTO_MS);
  mkdirSync(ORDNER, { recursive: true });
  const daten = ladeSpieldaten();
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  for (const s of stellen()) await fotografiere(browser, daten, s);
  await browser.close();
});
