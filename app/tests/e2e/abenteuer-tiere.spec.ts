/**
 * Schach-Abenteuer, Tiere im Weg (Befund des Autors, 25.11.2026: Tiere liefen auf Figuren, „als
 * säßen sie auf dem Schoß“): Tiere am Boden halten den Helden auf, und er kann sie verscheuchen
 * (oberwelt/tierweg.ts, useVerscheuchen.ts).
 *
 * Geprüft in Maple Falls an der Katze vor dem Whitlock-Haus (sitzt auf (4, 24)): Der Held steht
 * direkt über ihr mit Blick nach unten, der Aktionsknopf heißt „Verscheuchen“; nach dem Tipp
 * läuft die Katze weg, und der Held kommt auf ihr Feld.
 * Ohne private Grafik legt die App keine Tiere an (weltdaten.ts, belebungsbilderFuer); in GitHub
 * Actions fehlt das Bild der Katze, dort werden die Tests übersprungen (sie scheiterten dort seit
 * dem 25.11.2026 mit leerem Aktionsknopf).
 * Die Lage des zweiten Knopfs („Verscheuchen“ neben „Ansehen“) prüft ein Test ohne Tier: Er stellt
 * einen zweiten Knopf neben den ersten und läuft deshalb überall.
 * Abhängigkeiten: abenteuer-affe.ts (Spielstand).
 */
import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

const KATZE = { x: 4, y: 24 };
/** Das Bild der Katze im gebauten Paket: nur mit privater Grafik da. */
const KATZENBILD = new URL("../../dist/abenteuer/tiere/katze.webp", import.meta.url);
const OHNE_TIERBILD = "ohne private Grafik gibt es keine Tiere (Bild der Katze fehlt)";
/** Taste halten: genug für zwei Kacheln. */
const LAUFZEIT_MS = 900;
/** Zeit, bis die verscheuchte Katze aus dem Weg ist (4 Kacheln je Sekunde, höchstens 4 Kacheln). */
const WEGLAUFEN_MS = 1500;

/** Startet über der Katze mit Blick nach unten und schließt die Meldung der ersten Münzen. */
async function starteUeberKatze(seite: Page): Promise<void> {
  await starteMitStand(seite, {
    ...GRUNDSTAND,
    position: { karte: "mapleFalls.aussen", x: KATZE.x, y: KATZE.y - 1, richtung: "unten" },
    dialogvariablen: { ...EINLEITUNG_GESEHEN },
  });
  // Mit diesem Stand kommt zuerst die Meldung der ersten Münzen; sie hält die Welt an.
  const weiter = seite.getByRole("button", { name: "Weiter" });
  await expect(weiter).toBeVisible({ timeout: 15000 });
  await weiter.click();
}

async function kachel(seite: Page): Promise<{ x: number; y: number }> {
  const text = (await seite.getByTestId("abenteuer-kachel").textContent()) ?? "0,0";
  const [x, y] = text.split(",").map(Number);
  return { x: x ?? 0, y: y ?? 0 };
}

test("die Katze hält auf, „Verscheuchen“ macht ihr Feld frei", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Laufen mit gehaltener Taste nur in Chromium");
  test.skip(!existsSync(KATZENBILD), OHNE_TIERBILD);
  await starteUeberKatze(page);
  const aktion = page.getByTestId("abenteuer-aktion");
  await expect(aktion).toHaveText("Verscheuchen", { timeout: 15000 });
  await aktion.click();
  await page.waitForTimeout(WEGLAUFEN_MS);
  await page.keyboard.down("ArrowDown");
  await page.waitForTimeout(LAUFZEIT_MS);
  await page.keyboard.up("ArrowDown");
  await page.waitForTimeout(200);
  expect((await kachel(page)).y).toBeGreaterThanOrEqual(KATZE.y);
});

test("ohne Verscheuchen kommt der Held nicht an der Katze vorbei", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Laufen mit gehaltener Taste nur in Chromium");
  test.skip(!existsSync(KATZENBILD), OHNE_TIERBILD);
  await starteUeberKatze(page);
  await expect(page.getByTestId("abenteuer-aktion")).toHaveText("Verscheuchen", { timeout: 15000 });
  // Ein kurzer Schritt (unter einer Sekunde Drängen): die Katze bleibt, der Held kommt nicht an ihr
  // vorbei. Seit dem 30.11.2026 sperrt sie nur ihren Fußstreifen (heldkoerper.ts, FUSSFLAECHE): Der
  // Held tritt dicht hinter sie, mit den Füßen 4 Pixel über ihren, und steht dann auf ihrer Kachel.
  await page.keyboard.down("ArrowDown");
  await page.waitForTimeout(400);
  await page.keyboard.up("ArrowDown");
  await page.waitForTimeout(200);
  const stand = await kachel(page);
  expect(stand.x).toBe(KATZE.x);
  expect(stand.y).toBeLessThanOrEqual(KATZE.y);
});

/** Zeigt beide Knöpfe, als stünde ein Tier vor einer Sache, und misst sie. */
function messeBeideKnoepfe(seite: Page): Promise<{ erster: DOMRect; zweiter: DOMRect }> {
  return seite.getByTestId("abenteuer-aktion").evaluate((knopf: HTMLElement) => {
    const zweiter = knopf.cloneNode(true) as HTMLElement;
    zweiter.classList.add("abenteuer-aktion-zweite");
    knopf.after(zweiter);
    for (const k of [knopf, zweiter]) {
      k.hidden = false;
      k.textContent = "Verscheuchen";
    }
    return {
      erster: knopf.getBoundingClientRect().toJSON() as DOMRect,
      zweiter: zweiter.getBoundingClientRect().toJSON() as DOMRect,
    };
  });
}

for (const [name, viewport, seite] of [
  ["hoch", { width: 390, height: 844 }, "links"],
  ["quer", { width: 844, height: 390 }, "links"],
  ["quer, Joystick rechts", { width: 844, height: 390 }, "rechts"],
  ["kleines Handy quer", { width: 667, height: 375 }, "links"],
] as const) {
  test(`${name}: „Verscheuchen“ steht über dem Aktionsknopf, nicht darauf`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await starteMitStand(page, { ...GRUNDSTAND, dialogvariablen: { ...EINLEITUNG_GESEHEN } });
    await page
      .locator(".bildschirm-abenteuer")
      .evaluate((e, wert) => e.setAttribute("data-steuerkreuz-quer", wert), seite);
    const { erster, zweiter } = await messeBeideKnoepfe(page);
    expect(erster.height).toBeGreaterThan(0);
    expect(zweiter.bottom).toBeLessThan(erster.top);
    expect(zweiter.top).toBeGreaterThan(0);
    expect(Math.abs(zweiter.left - erster.left)).toBeLessThan(1);
  });
}
