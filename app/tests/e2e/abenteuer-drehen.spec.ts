/**
 * Schach-Abenteuer, Drehen des Handys (Befund 24.12.2026): Die Leinwand der Oberwelt folgt dem
 * Fenster, auch gleich nach dem Start und nicht erst, wenn man die Oberwelt einmal verlassen hat; und
 * auf sehr schmalen Handys liegen alle Lesezeichen des Tagebuchs im Bild.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

const HOCH = { width: 390, height: 844 };
const QUER = { width: 844, height: 390 };
const SCHMAL = { width: 320, height: 568 };

const STAND = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.aussen", x: 47, y: 22, richtung: "oben" as const },
  dialogvariablen: { ...EINLEITUNG_GESEHEN },
};

/** Größe der Leinwand im Bild. */
const leinwand = (page: Page) =>
  page.locator(".abenteuer-welt canvas").evaluate((c) => {
    const { width, height } = c.getBoundingClientRect();
    return { width, height };
  });

for (const [name, vorher, nachher] of [
  ["hoch nach quer", HOCH, QUER],
  ["quer nach hoch", QUER, HOCH],
] as const) {
  test(`Drehen gleich nach dem Start, ${name}: die Karte füllt das Bild`, async ({ page }) => {
    await page.setViewportSize(vorher);
    await starteMitStand(page, STAND);
    await expect.poll(() => leinwand(page)).toEqual(vorher);
    await page.setViewportSize(nachher);
    await expect.poll(() => leinwand(page)).toEqual(nachher);
    await page.setViewportSize(vorher); // und zurück
    await expect.poll(() => leinwand(page)).toEqual(vorher);
  });
}

test("Drehen nach dem Hauptmenü und zurück in die Welt: die Karte füllt das Bild", async ({
  page,
}) => {
  await page.setViewportSize(HOCH);
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-menueknopf").click();
  await page.getByTestId("abenteuer-zum-hauptmenue").click();
  await page.getByTestId("abenteuer-fortsetzen").click();
  await expect.poll(() => leinwand(page), { timeout: 30_000 }).toEqual(HOCH);
  await page.setViewportSize(QUER);
  await expect.poll(() => leinwand(page)).toEqual(QUER);
});

test("Lesezeichen des Tagebuchs liegen auch bei 320 Pixeln ganz im Bild", async ({ page }) => {
  await page.setViewportSize(SCHMAL);
  await starteMitStand(page, STAND);
  await page.getByRole("button", { name: "Tagebuch" }).first().click();
  const reiter = page.locator(".abenteuer-buch-band");
  await expect(reiter.first()).toBeVisible();
  const kanten = await reiter.evaluateAll((liste) =>
    liste.map((e) => {
      const r = e.getBoundingClientRect();
      return { links: r.left, rechts: r.right, breite: r.width };
    }),
  );
  expect(kanten.length).toBeGreaterThan(5);
  for (const k of kanten) {
    expect(k.links).toBeGreaterThanOrEqual(0);
    expect(k.rechts).toBeLessThanOrEqual(SCHMAL.width);
    expect(k.breite).toBeGreaterThanOrEqual(24);
  }
});
