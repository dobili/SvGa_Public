/**
 * Lange Sätze im Gespräch (Fund der Prüfrunde, 24.12.2026): Auch der längste Satz des Spiels lässt
 * sich quer auf niedrigen Handys lesen. „Weiter“ steht immer im Bild, ein Pfeil zeigt, dass unten noch
 * etwas folgt, und ein Tipp rollt erst bis zum Ende, bevor es weitergeht (dialog/rolltext.ts).
 * Der Satz kommt aus den Dialogdateien, deutsch und englisch: Wird einer länger, prüft der Test ihn.
 */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

const DIALOGE = fileURLToPath(new URL("../../../inhalte/abenteuer/dialoge/", import.meta.url));
/** Im Wohnzimmer neben Mama (wie abenteuer-doppeltipp.spec.ts): ein Gespräch mit Porträt. */
const STAND = {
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
/** So viele Tipps höchstens bis ans Ende des Satzes. */
const TIPPS = 12;
/** So lange nimmt eine neue Zeile keinen Tipp an (Schutz gegen Doppeltipps), mit Spielraum. */
const TIPPSCHUTZ_MS = 600;

/** Der längste gesprochene Satz einer Sprache: Textzeilen ohne Befehle, Bedingungen und Tags. */
function laengsterSatz(sprache: string): string {
  const ordner = `${DIALOGE}${sprache}/`;
  const zeilen = readdirSync(ordner)
    .filter((n) => n.endsWith(".ink"))
    .flatMap((n) => readFileSync(ordner + n, "utf8").split("\n"))
    .map((z) =>
      z
        .replace(/#.*$/, "")
        .replace(/\/\/.*$/, "")
        .trim(),
    )
    .filter((z) => /^[\p{Lu}„“"]/u.test(z) && !z.includes("->") && !/[{}]/.test(z));
  return zeilen.reduce((a, b) => (b.length > a.length ? b : a), "");
}

/**
 * Führt einen Tipp aus und wartet, bis das Dialogfenster danach fertig gerollt ist. Unter Last beginnt das
 * Rollen erst spät; wer nur auf Stillstand wartet, hält die Ruhe davor für das Ende, tippt noch einmal und
 * blättert damit weiter (Lauf vom 26.12.2026).
 */
async function tippeUndWarte(page: Page, tippe: () => Promise<void>): Promise<void> {
  const lage = () => page.getByTestId("abenteuer-dialog").evaluate((f) => f.scrollTop);
  const start = await lage();
  await tippe();
  await expect.poll(lage, { timeout: 15_000 }).toBeGreaterThan(start);
  let vorher = -1;
  await expect
    .poll(
      async () => {
        const jetzt = await lage();
        const steht = jetzt === vorher;
        vorher = jetzt;
        return steht;
      },
      { intervals: [200] },
    )
    .toBe(true);
  await page.waitForTimeout(100); // der Pfeil folgt dem Rollen
}

/**
 * Tippt auf die sichtbare Stelle des Textes wie ein Finger. `click()` rollt das Element vorher selbst
 * in die Mitte; damit stand der Satz am Ende, und der Tipp blätterte weiter.
 */
async function tippeSichtbar(text: Locator, page: Page): Promise<void> {
  const [t, f] = [
    await text.boundingBox(),
    await page.getByTestId("abenteuer-dialog").boundingBox(),
  ];
  const oben = Math.max(t?.y ?? 0, f?.y ?? 0);
  await page.mouse.click((t?.x ?? 0) + (t?.width ?? 0) / 2, oben + 30);
}

/**
 * Tippt auf die Mitte von „Weiter“ wie ein Finger. `weiter.click()` rollte das Fenster selbst ans Ende,
 * noch vor dem Tipp: Der Test blieb grün, auch wenn das Spiel gar nicht mehr rollte (N90, 26.12.2026).
 */
async function tippeKnopf(knopf: Locator, page: Page): Promise<void> {
  await page.waitForTimeout(TIPPSCHUTZ_MS);
  const lage = await knopf.boundingBox();
  if (!lage) throw new Error("„Weiter“ ohne Lage");
  await page.mouse.click(lage.x + lage.width / 2, lage.y + lage.height / 2);
}

async function oeffneGespraech(page: Page): Promise<void> {
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 15_000 });
  await expect(page.getByTestId("abenteuer-dialog")).toBeVisible({ timeout: 10_000 });
}

for (const [breite, hoehe] of [
  [667, 375],
  [568, 320],
  [863, 360],
] as const)
  for (const sprache of ["de", "en"])
    test(`Längster Satz (${sprache}) quer bei ${breite} × ${hoehe}: lesbar bis zum Ende`, async ({
      page,
    }) => {
      const satz = laengsterSatz(sprache);
      expect(satz.length).toBeGreaterThan(200);
      await page.setViewportSize({ width: breite, height: hoehe });
      await oeffneGespraech(page);
      const text = page.locator(".abenteuer-dialog-text");
      const weiter = page.locator(".abenteuer-dialog-weiter");
      const mehr = page.getByTestId("abenteuer-dialog-mehr");
      await expect(weiter).toBeInViewport({ ratio: 1 });
      await text.evaluate((p, s) => (p.textContent = s), satz);
      // Der Pfeil steht genau dann da, wenn der Satz nicht ganz hineinpasst.
      const zuLang = await page
        .getByTestId("abenteuer-dialog")
        .evaluate((f) => f.scrollHeight - f.clientHeight > 6);
      if (breite < 800) expect(zuLang).toBe(true);
      await expect(mehr).toHaveCount(zuLang ? 1 : 0);
      await expect(weiter).toBeInViewport({ ratio: 1 });
      if (process.env.ROLLTEXT_FOTOS)
        await page.screenshot({
          path: `${process.env.ROLLTEXT_FOTOS}/${sprache}-${breite}-oben.png`,
        });
      for (let i = 0; i < TIPPS && (await mehr.count()) > 0; i++) {
        await tippeUndWarte(page, () =>
          i % 2 ? tippeSichtbar(text, page) : tippeKnopf(weiter, page),
        );
      }
      await expect(mehr).toHaveCount(0);
      // Noch derselbe Satz, sein Ende steht frei über „Weiter“.
      await expect(text).toHaveText(satz);
      const [t, w] = [await text.boundingBox(), await weiter.boundingBox()];
      expect((t?.y ?? 0) + (t?.height ?? 0)).toBeLessThanOrEqual((w?.y ?? 0) + 1);
      if (process.env.ROLLTEXT_FOTOS)
        await page.screenshot({
          path: `${process.env.ROLLTEXT_FOTOS}/${sprache}-${breite}-unten.png`,
        });
    });

test("Kurze Zeilen: kein Pfeil, ein Tipp geht gleich weiter", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await oeffneGespraech(page);
  await expect(page.getByTestId("abenteuer-dialog-mehr")).toHaveCount(0);
  const text = page.locator(".abenteuer-dialog-text");
  const vorher = await text.innerText();
  await page.waitForTimeout(400);
  await page.locator(".abenteuer-dialog-weiter").click();
  await expect(text).not.toHaveText(vorher);
});
