/**
 * Spieluhr und Warten (Wunsch des Autors, 22.11.2026, regeln/spieluhr.ts, oberwelt/useWarten.tsx):
 * Ein neuer Stand beginnt am Morgen (Morgendämmerung, Statisten des Tages vor dem Haus). Im
 * Zeitfenster (Sonnenstand antippen) „Warten … bis Nacht“: kurze Abblende, dann ist es 22 Uhr, die Karte ist nachtblau und
 * neu aufgestellt (die Statisten des Tages sind fort), das Tagebuch zeigt die Nacht, der
 * Sonnenstand oben links nennt erst den Morgen, dann die Nacht.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

const STAND = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.aussen", x: 3, y: 24, richtung: "unten" },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
  },
};

test("Warten bis Nacht: Nachttönung, andere Statisten, Tagebuch zeigt die Nacht", async ({
  page,
}) => {
  await page.addInitScript(() => window.localStorage.setItem("svga.safariHinweis", "aus"));
  await starteMitStand(page, STAND);
  const welt = page.getByTestId("abenteuer-welt");
  await expect(welt).toHaveAttribute("data-stunde", "8", { timeout: 20000 });
  await expect(welt).toHaveAttribute("data-toenung", "morgen");
  // Sonnenstand oben links (Sonnenstand.tsx, 30.11.2026): Tageszeit in Worten, ohne Ziffern.
  const sonne = page.getByTestId("abenteuer-sonnenstand");
  await expect(sonne).toHaveAttribute("aria-label", /^Tageszeit: Morgen\./);
  await expect(welt).toHaveAttribute("data-statisten", /\w/, { timeout: 20000 });
  const amMorgen = await welt.getAttribute("data-statisten");

  await sonne.click();
  const warten = page.getByTestId("abenteuer-warten");
  await expect(page.getByTestId("abenteuer-uhrzeit")).toHaveAttribute("data-phase", "morgen");
  await warten.locator('button[data-ziel="nacht"]').click();
  await expect(page.getByTestId("abenteuer-warteblende")).toBeVisible();
  await expect(welt).toHaveAttribute("data-stunde", "22", { timeout: 20000 });
  await expect(welt).toHaveAttribute("data-toenung", "nacht");
  await expect(sonne).toHaveAttribute("aria-label", /^Tageszeit: Nacht\./);
  await expect
    .poll(() => welt.getAttribute("data-statisten"), { timeout: 20000 })
    .not.toBe(amMorgen);

  await page.getByTestId("abenteuer-tagebuchknopf").click();
  await expect(page.getByTestId("abenteuer-tagebuch-uhr")).toContainText("Nacht");
});

/** Felder der Figuren auf der Karte (figurenblick.ts) und das Feld des Helden. */
async function felder(page: Page): Promise<{ held: string; figuren: string[] }> {
  const held = (await page.getByTestId("abenteuer-kachel").textContent()) ?? "";
  const figuren = await page.evaluate(() => {
    type Blick = () => Record<string, { x: number; y: number }> | null;
    const blick = (globalThis as { __abenteuerFiguren?: Blick }).__abenteuerFiguren;
    return Object.values(blick?.() ?? {}).map((f) => `${f.x},${f.y}`);
  });
  return { held, figuren };
}

test("1 Stunde warten: Die Uhr geht eine Stunde weiter, niemand steht auf dem Helden", async ({
  page,
}) => {
  await page.addInitScript(() => window.localStorage.setItem("svga.safariHinweis", "aus"));
  // Tom steht von 18 bis 21 Uhr auf (50, 28), wo der Held um 17.20 Uhr wartet.
  const position = { karte: "mapleFalls.aussen", x: 50, y: 28, richtung: "unten" };
  await starteMitStand(page, { ...STAND, position, spieluhr: 17 * 60 + 20 });
  const welt = page.getByTestId("abenteuer-welt");
  await expect(welt).toHaveAttribute("data-stunde", "17", { timeout: 20000 });
  await page.getByTestId("abenteuer-sonnenstand").click();
  const warten = page.getByTestId("abenteuer-warten");
  await expect(warten.getByRole("button")).toHaveText([
    "1 Stunde",
    "2 Stunden",
    "bis Morgen",
    "bis Mittag",
    "bis Abend",
    "bis Nacht",
  ]);
  if (process.env.WARTEN_FOTOS)
    await page.screenshot({ path: `${process.env.WARTEN_FOTOS}/w1.png` });
  await warten.locator('button[data-ziel="stunde"]').click();
  await expect(welt).toHaveAttribute("data-stunde", "18", { timeout: 20000 });
  await expect(page.getByTestId("abenteuer-warteblende")).toHaveCount(0, { timeout: 10000 });
  await page.waitForTimeout(1500);
  if (process.env.WARTEN_FOTOS)
    await page.screenshot({ path: `${process.env.WARTEN_FOTOS}/w2.png` });
  const f = await felder(page);
  // Tom ist gekommen, der Held ist einen Schritt zur Seite gerückt.
  expect(f.figuren).toContain("50,28");
  expect(f.figuren).not.toContain(f.held);
});
