/**
 * „Überspringen“ im Gespräch (dialog/ueberspringen.ts, 25.12.2026): blättert bis zur nächsten Entscheidung
 * oder ans Brett, und danach steht im Spielstand dasselbe wie nach dem Lesen jeder Zeile.
 */
import { expect, test, type Page } from "@playwright/test";
import {
  EINLEITUNG_GESEHEN,
  GRUNDSTAND,
  liesSpeicherImBrowser,
  starteMitStand,
} from "./abenteuer-affe";

/** Mamas erster Abend: drei Entscheidungen, Wege der Figuren und ein Questschritt. */
const WOHNZIMMER = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.wohnzimmer", x: 15, y: 7, richtung: "rechts" },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    brettBeruehrt: true,
    ambroseErwachtGesehen: true,
    ersteLektionBesprochen: true,
    treppeAbendGesehen: true,
  },
};
const FOTOS = process.env.SPRUNG_FOTOS;

const dialog = (page: Page) => page.getByTestId("abenteuer-dialog");
const knopf = (page: Page) => page.getByTestId("abenteuer-dialog-ueberspringen");
const wahlen = (page: Page) => page.locator(".abenteuer-dialog-wahlen button");

/** Spielt das Gespräch zu Ende, immer mit der ersten Antwort. Ausgabe: Zahl der Tipps. */
async function spiele(page: Page, springt: boolean): Promise<number> {
  let tipps = 0;
  for (let i = 0; i < 400 && (await dialog(page).isVisible()); i++) {
    const wahl = wahlen(page).first();
    const weiter = page.locator(".abenteuer-dialog-weiter");
    const sprung = knopf(page);
    // Der Knopf kann zwischen zwei Blicken verschwinden; ohne Frist wartete der Test dann ewig.
    const aufschrift = async () => sprung.textContent({ timeout: 500 }).catch(() => null);
    if (springt && (await sprung.isVisible()) && (await aufschrift()) === "Anhalten") {
      await page.waitForTimeout(100);
      continue;
    }
    const ziel = (await wahl.isVisible())
      ? wahl
      : springt && (await sprung.isVisible())
        ? sprung
        : weiter;
    if (
      await ziel.click({ timeout: 2000 }).then(
        () => true,
        () => false,
      )
    )
      tipps += 1;
  }
  await expect(dialog(page)).toHaveCount(0);
  return tipps;
}

/** Was nach dem Gespräch im Speicher steht, ohne Zeitpunkte und Spielzeit. */
async function standDanach(page: Page): Promise<unknown> {
  await page.waitForTimeout(1500);
  const { abenteuer } = (await page.evaluate(liesSpeicherImBrowser)) as {
    abenteuer: {
      dialogvariablen: object;
      quests: { kennung: string; schritt: number; erledigt: boolean }[];
      handlung: object;
      besuchteOrte: string[];
    } | null;
  };
  return {
    variablen: abenteuer?.dialogvariablen,
    quests: abenteuer?.quests.map((q) => [q.kennung, q.schritt, q.erledigt]),
    handlung: abenteuer?.handlung,
    orte: abenteuer?.besuchteOrte,
  };
}

async function sprichAn(page: Page): Promise<void> {
  await starteMitStand(page, WOHNZIMMER);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 15_000 });
  await expect(dialog(page)).toBeVisible({ timeout: 10_000 });
}

test("Überspringen hinterlässt denselben Spielstand wie das Lesen, mit deutlich weniger Tipps", async ({
  browser,
}) => {
  test.slow();
  const ergebnisse: { stand: unknown; tipps: number }[] = [];
  for (const springt of [false, true]) {
    const page = await (await browser.newContext()).newPage();
    await sprichAn(page);
    const tipps = await spiele(page, springt);
    ergebnisse.push({ stand: await standDanach(page), tipps });
    await page.context().close();
  }
  const [gelesen, gesprungen] = ergebnisse;
  console.log(`Tipps: gelesen ${gelesen?.tipps}, übersprungen ${gesprungen?.tipps}`);
  expect(gelesen?.stand).toHaveProperty("variablen");
  expect(gesprungen?.stand).toEqual(gelesen?.stand);
  expect(gesprungen?.tipps ?? 0).toBeLessThan((gelesen?.tipps ?? 0) * 0.6);
});

for (const [breite, hoehe] of [
  [390, 844],
  [320, 568],
  [667, 375],
] as const)
  test(`Der Knopf bei ${breite} × ${hoehe}: ab der dritten Zeile, neben „Weiter“, hält an jeder Entscheidung`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: breite, height: hoehe });
    await sprichAn(page);
    await expect(knopf(page)).toHaveCount(0);
    const weiter = page.locator(".abenteuer-dialog-weiter");
    for (let i = 0; i < 10 && !(await knopf(page).isVisible()); i++) {
      await weiter.click();
      await page.waitForTimeout(400);
    }
    await expect(knopf(page)).toBeInViewport({ ratio: 1 });
    await expect(weiter).toBeInViewport({ ratio: 1 });
    if (FOTOS) await page.screenshot({ path: `${FOTOS}/sprung-${breite}.png` });
    const [k, w] = [await knopf(page).boundingBox(), await weiter.boundingBox()];
    const getrennt =
      (k?.x ?? 0) >= (w?.x ?? 0) + (w?.width ?? 0) - 1 ||
      (k?.y ?? 0) + (k?.height ?? 0) <= (w?.y ?? 0) + 1;
    expect(getrennt).toBe(true);
    await knopf(page).click();
    await expect.poll(() => wahlen(page).count(), { timeout: 20_000 }).toBeGreaterThan(1);
    await page.waitForTimeout(1000);
    expect(await wahlen(page).count()).toBeGreaterThan(1);
    await expect(knopf(page)).toHaveCount(0);
  });
