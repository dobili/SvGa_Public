/**
 * Kampfmusik in der Partie (ton/usePartiemusik.ts, Befund des Autors 10.12.2026): Während der
 * Partie will die Tonregie das Kampfthema spielen, nicht Stille; auf der Karte vorher das Ortsthema.
 * Aufbau wie abenteuer-vorauszug.spec.ts (Clubkampf gegen Coach Delgado in Maple Falls).
 * Dazu die Rückkehr aus Partie und Rätsel ohne Stille dazwischen (23.12.2026). Gemessen
 * wird über den Tonmesser (`soll`: was die Lage spielen will, auch ohne hörbaren Ton im Testbrowser).
 */
import { expect, test, type Page } from "@playwright/test";
import {
  BEREIT_FUER_CLUBKAMPF,
  EINLEITUNG_GESEHEN,
  GRUNDSTAND,
  starteMitStand,
} from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";

const STAND = {
  ...GRUNDSTAND,
  position: {
    karte: "mapleFalls.clubraum",
    ...feldDarunter("maple-falls-clubraum", "coachDelgado"),
    richtung: "oben",
  },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    ...BEREIT_FUER_CLUBKAMPF,
    nadelCedarCreek: 1,
  },
};
const ENGINE_FRIST = 45_000;

/** Was die Tonregie spielen will (Tonmesser, ton/tonregie.ts). */
function sollMusik(): string | null {
  const messer = (globalThis as { __tonmesser?: () => { soll: string | null } }).__tonmesser;
  return messer?.().soll ?? null;
}

/** Spricht Coach Delgado an und geht durch das Gespräch bis zur Deckwahl. */
async function zurDeckwahl(page: Page): Promise<void> {
  await page.getByTestId("abenteuer-aktion").click();
  const deckwahl = page.getByTestId("abenteuer-deckwahl");
  for (let i = 0; i < 40 && !(await deckwahl.isVisible()); i++) {
    const weiter = page.locator(".abenteuer-dialog-weiter");
    const wahl = page.locator(".abenteuer-dialog-wahlen button").first();
    if (await wahl.isVisible()) await wahl.click();
    else if (await weiter.isVisible()) await weiter.click();
    else await page.waitForTimeout(100);
  }
  await expect(deckwahl).toBeVisible();
}

test("Kampfmusik: in der Partie das Kampfthema statt Stille", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Partie mit Engine, wie die Zeithinweise nur in Chromium");
  test.slow();
  await starteMitStand(page, STAND);
  expect(await page.evaluate(sollMusik)).toContain("maple-falls.club");
  await zurDeckwahl(page);
  await page.getByTestId("abenteuer-deck-los").click();
  await expect(page.getByTestId("partiestatus")).toBeVisible({ timeout: ENGINE_FRIST });
  await expect.poll(() => page.evaluate(sollMusik)).toBe("mapleFalls.clubkampf");
});

/** Zeichnet auf, was die Tonregie spielen will (je Wechsel) und jede Tonsitzung (wie am iPhone). */
function zeichneTonAuf(): void {
  const welt = globalThis as {
    __verlauf?: (string | null)[];
    __sitzungen?: string[];
    __tonmesser?: () => { soll: string | null };
  };
  const verlauf: (string | null)[] = [];
  const sitzungen: string[] = [];
  welt.__verlauf = verlauf;
  welt.__sitzungen = sitzungen;
  Object.defineProperty(navigator, "audioSession", {
    configurable: true,
    value: {
      set type(art: string) {
        sitzungen.push(art);
      },
    },
  });
  setInterval(() => {
    const soll = welt.__tonmesser?.().soll;
    if (soll !== undefined && soll !== verlauf.at(-1)) verlauf.push(soll);
  }, 20);
}

/** Beginnt die Aufzeichnung neu, sobald die Karte klingt. */
async function beginneAufzeichnung(page: Page): Promise<void> {
  await expect.poll(() => page.evaluate(sollMusik)).toContain("maple-falls.club");
  await page.evaluate(() => {
    const welt = globalThis as { __verlauf?: unknown[]; __sitzungen?: unknown[] };
    welt.__verlauf?.splice(0);
    welt.__sitzungen?.splice(0);
  });
}

/** Was seit dem Beginn der Aufzeichnung lief: Musik je Wechsel, Tonsitzungen. */
function aufzeichnung(): { musik: (string | null)[]; sitzungen: string[] } {
  const welt = globalThis as { __verlauf?: (string | null)[]; __sitzungen?: string[] };
  return { musik: welt.__verlauf ?? [], sitzungen: welt.__sitzungen ?? [] };
}

const KARTENMUSIK = "musik/maple-falls.club.m4a";
const AUFGABENRUNDE = {
  kennung: "mapleFalls.reiheSam#e2e",
  runde: "mapleFalls.reiheSam",
  steller: "figur.sam.name",
  kapitel: 0,
  buchuebungen: ["ueb:droh-ignorieren"],
  themen: ["haengend"],
  anzahl: 2,
  schwierigkeit: 1,
  versuch: 1,
  zaehltFuerApp: true,
};

// Befund des Autors, 23.12.2026: „Die Musik kommt nach einer Partie oder einem Schachrätsel nicht
// sofort wieder.“ Zwischen den Ansichten des Spiels ist nie Stille (ton/tonuebergabe.ts).
test("Karte → Rätsel → Karte: die Musik läuft durch, ohne neu zu beginnen", async ({ page }) => {
  await page.addInitScript(zeichneTonAuf);
  await starteMitStand(page, { ...STAND, laufendeAufgaben: AUFGABENRUNDE });
  await beginneAufzeichnung(page);
  await page.getByRole("button", { name: "Weitermachen" }).click();
  await expect(page.getByTestId("trainerrunde")).toBeVisible({ timeout: 20_000 });
  await page.getByTestId("abenteuer-test-bestehen").click();
  await page.getByTestId("abenteuer-aufgaben-zurueck").click();
  await expect(page.getByTestId("abenteuer-rundenergebnis")).toBeVisible({ timeout: 30_000 });
  expect(await page.evaluate(aufzeichnung)).toEqual({ musik: [KARTENMUSIK], sitzungen: [] });
});

test("Karte → Partie → Karte: vom Kampfthema gleich zur Musik der Karte", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Partie mit Engine, wie die Zeithinweise nur in Chromium");
  test.slow();
  await page.addInitScript(zeichneTonAuf);
  await starteMitStand(page, STAND);
  await zurDeckwahl(page);
  await beginneAufzeichnung(page);
  await page.getByTestId("abenteuer-deck-los").click();
  await expect(page.getByTestId("partiestatus")).toBeVisible({ timeout: ENGINE_FRIST });
  await expect.poll(() => page.evaluate(sollMusik)).toBe("mapleFalls.clubkampf");
  const einstieg = page.getByTestId("abenteuer-erzaehlung-weiter");
  if (await einstieg.isVisible()) await einstieg.click();
  await page.getByTestId("abenteuer-test-sieg").click();
  await page.getByTestId("partie-zurueck-zur-stadt").click();
  await expect(page.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 40_000 });
  const { musik, sitzungen } = await page.evaluate(aufzeichnung);
  expect(musik.slice(0, 3)).toEqual([KARTENMUSIK, "mapleFalls.clubkampf", KARTENMUSIK]);
  expect(musik).not.toContain(null);
  expect(sitzungen).toEqual([]);
});

/** Merkt sich die Tonerzeuger der Seite, damit der Test sie anhalten kann wie das iPhone im Hintergrund. */
function merkeTonerzeuger(): void {
  const Echt = window.AudioContext;
  const alle: AudioContext[] = [];
  (globalThis as { __ton?: AudioContext[] }).__ton = alle;
  window.AudioContext = class extends Echt {
    constructor(optionen?: AudioContextOptions) {
      super(optionen);
      alle.push(this);
    }
  };
}

/** Zustand des jüngsten Tonerzeugers. */
function tonzustand(): string | null {
  return (globalThis as { __ton?: AudioContext[] }).__ton?.at(-1)?.state ?? null;
}

test("Angehaltener Ton: die nächste Berührung weckt ihn, auch bei ausgeschaltetem Ton der App", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "WebKit im Test gibt Web Audio nicht verlässlich frei");
  await page.addInitScript(merkeTonerzeuger);
  await starteMitStand(page, STAND);
  await page.locator(".abenteuer-welt canvas").click({ position: { x: 5, y: 5 } });
  await page.evaluate(() => (globalThis as { __ton?: AudioContext[] }).__ton?.at(-1)?.suspend());
  expect(await page.evaluate(tonzustand)).toBe("suspended");
  await page.locator(".abenteuer-welt canvas").click({ position: { x: 5, y: 5 } });
  await expect.poll(() => page.evaluate(tonzustand)).toBe("running");
});

/** Stellt die Seite in den Hintergrund oder zurück, wie das iPhone beim Sperren und beim App-Wechsel. */
function stelleSicht(stand: "hidden" | "visible"): void {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => stand });
  Object.defineProperty(document, "hidden", { configurable: true, get: () => stand === "hidden" });
  document.dispatchEvent(new Event("visibilitychange"));
}

/** Uhr und Zustand des jüngsten Tonerzeugers: Steht die Uhr, klingt nichts. */
function tonuhr(): { zustand: string; uhr: number; zahl: number } {
  const alle = (globalThis as { __ton?: AudioContext[] }).__ton ?? [];
  const ctx = alle.at(-1);
  return { zustand: ctx?.state ?? "–", uhr: ctx?.currentTime ?? 0, zahl: alle.length };
}

// Befund des Autors, iPhone 17 Pro, 25.12.2026: Bei gesperrtem Handy und nach dem Wechsel in eine
// andere App lief die Musik weiter. In WebKit gibt der Test Web Audio nicht verlässlich frei; dort
// gilt nur, dass im Hintergrund nichts läuft.
test("Handy gesperrt oder andere App: sofort still, danach dieselbe Musik an ihrer Stelle", async ({
  page,
  browserName,
}) => {
  await page.addInitScript(merkeTonerzeuger);
  await page.addInitScript(zeichneTonAuf);
  await starteMitStand(page, STAND);
  await page.locator(".abenteuer-welt canvas").click({ position: { x: 5, y: 5 } });
  await beginneAufzeichnung(page);
  const laeuft = browserName === "chromium";
  if (laeuft) await expect.poll(() => page.evaluate(tonzustand)).toBe("running");
  await page.evaluate(stelleSicht, "hidden" as const);
  await expect.poll(() => page.evaluate(tonzustand)).not.toBe("running");
  const still = await page.evaluate(tonuhr);
  // Auch eine Berührung oder der Wächter weckt nichts, solange die Seite nicht zu sehen ist.
  await page.evaluate(() => document.dispatchEvent(new Event("click")));
  await page.waitForTimeout(4000);
  expect(await page.evaluate(tonuhr)).toEqual(still);
  expect((await page.evaluate(aufzeichnung)).sitzungen).toEqual(["auto"]);
  await page.evaluate(stelleSicht, "visible" as const);
  if (laeuft) await expect.poll(() => page.evaluate(tonzustand)).toBe("running");
  // Kein neuer Tonerzeuger und kein Neustart des Stücks, auch nicht durch den Wächter.
  await page.waitForTimeout(4000);
  expect((await page.evaluate(tonuhr)).zahl).toBe(still.zahl);
  expect(await page.evaluate(aufzeichnung)).toEqual({
    musik: [KARTENMUSIK],
    sitzungen: ["auto", "playback"],
  });
  const protokoll = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  if (laeuft) expect(protokoll).not.toContain("Wächter:");
});
