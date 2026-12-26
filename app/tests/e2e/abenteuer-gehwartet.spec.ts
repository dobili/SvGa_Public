/**
 * Ein geführter Weg des Helden, den ein zweiter ersetzt, hält das Gespräch nicht an (Fund N78,
 * 25.12.2026, Hauptquest Akt 4): In der Halle der Capital Arena geht der Held nach Novas Aussage zur
 * Turnierleiterin, zugleich geht {rivale} zurück auf die Bühne und lässt ihn zur Seite treten. Der
 * erste Weg meldete sich nie, „Weiter“ kam nicht mehr, und das Halbfinale begann nie.
 */
import { expect, test } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

const STAND = {
  ...GRUNDSTAND,
  handlung: { akt: 4, szene: "akt4.arena", liga: "bronze", durchlauf: 1 },
  besuchteOrte: ["mapleFalls", "capitalArena"],
  spieluhr: 40 * 24 * 60 + 14 * 60,
  position: { karte: "capitalArena.halle", x: 2, y: 17, richtung: "oben" },
  quests: [
    {
      kennung: "capitalArena.meisterschaft",
      schritt: 2,
      erledigt: false,
      angenommen: "2026-12-25T10:00:00.000Z",
      erledigtAm: null,
    },
  ],
  dialogvariablen: {
    ...GRUNDSTAND.dialogvariablen,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
    ankunftCapitalArenaGesehen: true,
    arenaGesehen: true,
    vorrundeGeschafft: true,
    ausgangCapitalArenaRunde1: "sieg",
    ausgangCapitalArenaRunde2: "sieg",
    ausgangCapitalArenaRunde3: "sieg",
    ausgangCapitalArenaRunde4: "sieg",
  },
};
const ZEILE = "Die Turnierleiterin räuspert sich";
const DANACH = "Das Halbfinale beginnt am Nachmittag";

/**
 * Tippt im Browser jede Zeile weiter (erste Wahl, sonst „Weiter“), bis diese Zeile dasteht. Im Browser,
 * weil sonst zwischen Lesen und Tippen schon die nächste Zeile stehen kann.
 */
function tippeBis(zeile: string): Promise<boolean> {
  return new Promise((fertig) => {
    const beginn = Date.now();
    const uhr = setInterval(() => {
      const da = document.querySelector("[data-testid='abenteuer-dialog']")?.textContent ?? "";
      if (da.includes(zeile) || Date.now() - beginn > 120_000) {
        clearInterval(uhr);
        fertig(da.includes(zeile));
        return;
      }
      document
        .querySelector<HTMLButtonElement>(
          ".abenteuer-dialog-wahlen button:not([disabled]), .abenteuer-dialog-weiter:not([disabled])",
        )
        ?.click();
    }, 100);
  });
}

test("Nach Novas Aussage geht das Gespräch bis zum Halbfinale weiter", async ({ page }) => {
  test.setTimeout(200_000);
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 30_000 });
  const dialog = page.getByTestId("abenteuer-dialog");
  await expect(dialog).toBeVisible();
  expect(await page.evaluate(tippeBis, ZEILE)).toBe(true);
  await page.locator(".abenteuer-dialog-weiter").click({ timeout: 25_000 });
  await expect(dialog).toContainText(DANACH);
  // Der Held steht neben der Turnierleiterin (11, 10), nicht auf halbem Weg.
  const [x = 0, y = 0] = ((await page.getByTestId("abenteuer-kachel").textContent()) ?? "")
    .split(",")
    .map(Number);
  expect(Math.max(Math.abs(x - 11), Math.abs(y - 10))).toBeLessThanOrEqual(2);
  if (process.env.GEHWARTET_FOTO) await page.screenshot({ path: process.env.GEHWARTET_FOTO });
});
