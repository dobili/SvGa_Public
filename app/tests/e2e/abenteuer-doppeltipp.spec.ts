/**
 * Doppeltipp auf „Weiter“ wählt keine ungelesene Antwort (eiliger Spieler im Durchlauf,
 * 20.11.2026): Der erste Tipp bringt die Wahlen, der zweite fällt in die Schutzzeit
 * (dialog/wahlschutz.ts) und tut nichts. Vorher traf er die Antwort, die an derselben Stelle lag;
 * bei Jo im Park begann so ungelesen „Erst noch eine Partie.“.
 * Szene: Mamas erster Abend im Wohnzimmer; nach „Hab ich irgendwo gelesen …“ folgen Wahlen.
 * Seit 9.12.2026 (Durchläufe Akt 4 und „eilig“: etwa 80 von 410 Zeilen übersprungen) auch für
 * Zeilen und den Aktionsknopf (dialog/schrittschutz.ts): Ein Doppeltipp zeigt genau eine neue Zeile,
 * und ein Doppeltipp auf den Aktionsknopf überspringt die erste Zeile des Gesprächs nicht.
 * Seit 24.12.2026: Ein Doppeltipp auf „Aufgeben“ gibt die Partie nicht auf (anbindung/Aufgabefrage.tsx).
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

/** Im Wohnzimmer neben Mama, nach der ersten Lektion (wie abenteuer-zielpfeil.spec.ts). */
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

/** So lange nach dem Doppeltipp müssen die Wahlen noch stehen (ms): länger als die Schutzzeit. */
const NACH_DOPPELTIPP_MS = 700;

/** Tippt zweimal schnell auf die Mitte von „Weiter“ (wie ein ungeduldiger Daumen). */
async function doppeltippeWeiter(seite: Page): Promise<boolean> {
  const box = await seite.locator(".abenteuer-dialog-weiter").boundingBox();
  if (!box) return false;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await seite.mouse.click(x, y);
  await seite.mouse.click(x, y);
  return true;
}

test("Doppeltipp auf „Weiter“ wählt keine Antwort, die gerade erst erschienen ist", async ({
  page,
}) => {
  test.slow();
  await starteMitStand(page, STAND);
  const aktion = page.getByTestId("abenteuer-aktion");
  await expect(aktion).toBeVisible({ timeout: 15000 });
  await aktion.click();
  const dialog = page.getByTestId("abenteuer-dialog");
  await expect(dialog).toBeVisible({ timeout: 10000 });
  const wahlen = page.locator(".abenteuer-dialog-wahlen button");
  const weiter = page.locator(".abenteuer-dialog-weiter");
  let geprueft = 0;
  for (let i = 0; i < 40 && geprueft < 2 && (await dialog.isVisible()); i++) {
    if (await wahlen.first().isVisible()) {
      await wahlen.first().click();
      continue;
    }
    // Pause (#pause:2): warten, bis „Weiter“ wieder geht.
    await expect(weiter).toBeEnabled({ timeout: 5000 });
    const vorher = await dialog.locator(".abenteuer-dialog-text").textContent();
    if (!(await doppeltippeWeiter(page))) continue;
    if (!(await wahlen.first().isVisible())) continue;
    // Die Wahlen kamen mit dem ersten Tipp; der zweite darf keine davon genommen haben.
    const frage = await dialog.locator(".abenteuer-dialog-text").textContent();
    expect(frage).not.toBe(vorher);
    await page.waitForTimeout(NACH_DOPPELTIPP_MS);
    await expect(wahlen.first()).toBeVisible();
    await expect(wahlen.first()).toBeEnabled();
    await expect(dialog.locator(".abenteuer-dialog-text")).toHaveText(frage ?? "");
    geprueft += 1;
  }
  expect(geprueft).toBe(2);
});

/** Merkt im Browser jeden Text, der im Dialogfenster erscheint (in der Reihenfolge). */
async function merkeZeilen(seite: Page): Promise<void> {
  await seite.evaluate(() => {
    const zeilen: string[] = [];
    (window as unknown as { __zeilen: string[] }).__zeilen = zeilen;
    const merke = () => {
      const text = document.querySelector(".abenteuer-dialog-text")?.textContent ?? "";
      if (text && zeilen[zeilen.length - 1] !== text) zeilen.push(text);
    };
    new MutationObserver(merke).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    merke();
  });
}

/** Die bisher erschienenen Zeilen. */
async function zeilen(seite: Page): Promise<string[]> {
  return seite.evaluate(() => [...(window as unknown as { __zeilen: string[] }).__zeilen]);
}

test("Doppeltipp auf den Aktionsknopf und auf „Weiter“ überspringt keine Zeile", async ({
  page,
}) => {
  test.slow();
  await starteMitStand(page, STAND);
  const aktion = page.getByTestId("abenteuer-aktion");
  await expect(aktion).toBeVisible({ timeout: 15000 });
  await merkeZeilen(page);
  const box = await aktion.boundingBox();
  if (!box) throw new Error("Aktionsknopf ohne Lage");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const dialog = page.getByTestId("abenteuer-dialog");
  await expect(dialog).toBeVisible({ timeout: 10000 });
  await page.waitForTimeout(NACH_DOPPELTIPP_MS);
  // Die erste Zeile steht noch: Der zweite Tipp fiel in die Schutzzeit des neuen Gesprächs.
  expect(await zeilen(page)).toHaveLength(1);
  const weiter = page.locator(".abenteuer-dialog-weiter");
  let geprueft = 0;
  for (let i = 0; i < 10 && geprueft < 3; i++) {
    await expect(weiter).toBeEnabled({ timeout: 5000 });
    const vorher = (await zeilen(page)).length;
    if (!(await doppeltippeWeiter(page))) break;
    await page.waitForTimeout(NACH_DOPPELTIPP_MS);
    if (await page.locator(".abenteuer-dialog-wahlen button").first().isVisible()) break;
    // Genau eine neue Zeile, keine übersprungen.
    expect((await zeilen(page)).length).toBe(vorher + 1);
    geprueft += 1;
  }
  expect(geprueft).toBeGreaterThan(0);
});

for (const [breite, hoehe] of [
  [390, 844],
  [932, 430],
] as const)
  test(`Doppeltipp auf „Aufgeben“ (${breite} × ${hoehe}): Die Frage bleibt stehen, die Partie läuft`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width: breite, height: hoehe });
    await starteMitStand(page, { ...GRUNDSTAND, dialogvariablen: EINLEITUNG_GESEHEN });
    const hinweis = page.getByTestId("abenteuer-meldung").getByRole("button", { name: "Weiter" });
    await expect(page.getByTestId("abenteuer-reisebrettknopf")).toBeVisible({ timeout: 20000 });
    if (await hinweis.isVisible()) await hinweis.click();
    await page.getByTestId("abenteuer-reisebrettknopf").click();
    await page.getByTestId("abenteuer-deck-los").click();
    const aufgeben = page.getByTestId("abenteuer-partie-aufgeben");
    await expect(aufgeben).toBeEnabled({ timeout: 30000 });
    await aufgeben.scrollIntoViewIfNeeded();
    const box = await aufgeben.boundingBox();
    if (!box) throw new Error("„Aufgeben“ hat keine Lage");
    // Mehrmals schnell auf dieselbe Stelle, wie im Prüflauf (0,14 und 0,30 s Abstand).
    for (const pause of [0, 140, 160]) {
      await page.waitForTimeout(pause);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }
    const ja = page.getByRole("button", { name: "Ja, aufgeben" });
    await expect(ja).toBeVisible();
    await page.waitForTimeout(NACH_DOPPELTIPP_MS);
    await expect(ja).toBeEnabled(); // die Partie läuft noch, und jetzt darf er
    await ja.click();
    await expect(page.getByTestId("partie-zurueck-zur-stadt")).toBeVisible({ timeout: 20000 });
  });
