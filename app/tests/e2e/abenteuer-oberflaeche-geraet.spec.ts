/**
 * Oberfläche je Gerätelage (Spieltest P4, Regel: MENSCHLICHES_AUGE P4, P5, P8, P10):
 * - Drehen hoch → quer mitten im offenen Fenster (Menü, Tagebuch): Befunde nach dem Drehen.
 * - Farbsehschwäche: Fotos der Welt und der Fenster mit emulierten Sehschwächen (CDP
 *   Emulation.setEmulatedVisionDeficiency) nach buch/arbeit/spieltest/p4/farbe/ (lokal).
 * - Zwei Tabs gleichzeitig mit demselben Spielstand: keine Seitenfehler, beide bedienbar.
 * - Firefox: alle Fenster in Firefox (ohne Mobilgerät, 390 × 844), gleiche Messung.
 * Warum: Die Fenster sind HTML; ein Leser dreht das Handy, hat zwei Tabs offen, sieht Rot und
 * Grün nicht oder nutzt Firefox. Die Befunde stehen in buch/arbeit/spieltest/p4/ (lokal).
 * Abhängigkeiten: abenteuer-oberflaeche.ts, abenteuer-oberflaeche-fenster.ts, abenteuer-affe.ts.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, firefox, test } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { messeFenster, schreibeBefunde, type Befund } from "./abenteuer-oberflaeche";
import { messeAlleFenster, schliesse } from "./abenteuer-oberflaeche-fenster";

// Läuft nur in Chromium (CDP, Firefox über eigenen Start); WebKit liefert für die Messung keinen Mehrwert.
test.beforeEach(({ browserName }) => {
  test.skip(browserName !== "chromium", "Oberflächenmessung nur in Chromium");
});

const HOCH = { width: 390, height: 844 };
const QUER = { width: 844, height: 390 };
/** Sehschwächen der CDP-Emulation, die für Rot/Grün und Blau/Gelb gelten. */
const SEHSCHWAECHEN = ["protanopia", "deuteranopia", "tritanopia", "achromatopsia"] as const;
/** Harte Befunde beim Drehen und in Firefox; darf nur sinken (Ziel 0, Stand 7.12.2026: 6). */
const OBERGRENZE_GERAET = Number(process.env.P4_OBERGRENZE_GERAET ?? "6");
const HART = [
  "ausserhalb",
  "textabschnitt",
  "ueberlappung",
  "verdeckt",
  "klein",
  "platzhalter",
  "axe",
];
/** Die Marken des Joysticks liegen absichtlich übereinander (siehe abenteuer-oberflaeche.spec.ts). */
const JOYSTICKMARKEN = "button.abenteuer-joystick-marke / button.abenteuer-joystick-marke";

/** Programmdatei von Firefox (leer: der Pfad, den Playwright selbst kennt). */
const FIREFOX_PFAD = process.env.FIREFOX_PFAD ?? "";
/** Beim Drehen wird das Menü zweimal gemessen: der Fund der Einstellungszeilen zählt doppelt. */
/** Firefox: dazu deckt „Neue Version verfügbar“ drei Leistenknöpfe (Stand 7.12.2026: 6 + 3). */
const OBERGRENZE_FIREFOX = OBERGRENZE_GERAET + 3;
const OBERGRENZE_DREHEN = 2 * OBERGRENZE_GERAET;

const hart = (befunde: readonly Befund[]) =>
  befunde.filter((b) => HART.includes(b.art) && b.stelle !== JOYSTICKMARKEN);

test("Drehen hoch → quer im offenen Menü und Tagebuch", async ({ page }) => {
  test.slow();
  await page.setViewportSize(HOCH);
  await starteMitStand(page, GRUNDSTAND);
  const alle: Befund[] = [];
  for (const [knopf, name] of [
    ["abenteuer-menueknopf", "menue"],
    ["abenteuer-tagebuchknopf", "tagebuch"],
  ] as const) {
    await page.getByTestId(knopf).click();
    await page.waitForTimeout(500);
    await page.setViewportSize(QUER);
    await page.waitForTimeout(600);
    alle.push(...(await messeFenster(page, `${name}-gedreht-quer`)));
    await page.setViewportSize(HOCH);
    await page.waitForTimeout(600);
    alle.push(...(await messeFenster(page, `${name}-gedreht-hoch`)));
    await schliesse(page);
  }
  schreibeBefunde("drehen", alle);
  expect(hart(alle).length, JSON.stringify(hart(alle).slice(0, 12), null, 1)).toBeLessThanOrEqual(
    OBERGRENZE_DREHEN,
  );
});

test("Farbsehschwäche: Fotos der Welt und des Menüs je Sehschwäche", async ({ page }) => {
  test.slow();
  await page.setViewportSize(HOCH);
  await starteMitStand(page, GRUNDSTAND);
  const ordner = join(process.cwd(), "..", "buch", "arbeit", "spieltest", "p4", "farbe");
  mkdirSync(ordner, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  for (const art of SEHSCHWAECHEN) {
    await cdp.send("Emulation.setEmulatedVisionDeficiency", { type: art });
    await page.screenshot({ path: join(ordner, `welt-${art}.png`) });
    await page.getByTestId("abenteuer-menueknopf").click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(ordner, `menue-${art}.png`) });
    await schliesse(page);
  }
  await cdp.send("Emulation.setEmulatedVisionDeficiency", { type: "none" });
});

test("zwei Tabs mit demselben Spielstand: keine Seitenfehler, beide bedienbar", async ({
  page,
}) => {
  test.slow();
  await page.setViewportSize(HOCH);
  const fehler: string[] = [];
  page.on("pageerror", (e) => fehler.push(`tab1: ${e.message}`));
  await starteMitStand(page, GRUNDSTAND);
  const zweite = await page.context().newPage();
  zweite.on("pageerror", (e) => fehler.push(`tab2: ${e.message}`));
  await zweite.setViewportSize(HOCH);
  await zweite.goto("/app/#abenteuer");
  await page.waitForTimeout(3000);
  for (const seite of [zweite, page]) {
    await seite.bringToFront();
    const knopf = seite.getByTestId("abenteuer-menueknopf");
    if (await knopf.isVisible().catch(() => false)) {
      await knopf.click({ timeout: 5000 }).catch((e: Error) => fehler.push(`klick: ${e.message}`));
      await seite.waitForTimeout(400);
      await schliesse(seite).catch((e: Error) => fehler.push(`schließen: ${e.message}`));
    }
  }
  const text = [await page.locator("body").innerText(), await zweite.locator("body").innerText()];
  schreibeBefunde(
    "zwei-tabs",
    [...fehler, ...text.map((t) => t.slice(0, 200))].map((s) => ({
      art: "axe",
      fenster: "tabs",
      stelle: "tabs",
      text: s,
    })),
  );
  expect(fehler).toEqual([]);
});

test("Firefox: alle Fenster ohne harte Befunde", async () => {
  test.slow();
  // Die Projekteinstellung legt den Chromium-Pfad auch auf firefox.launch; hier gilt der eigene.
  const browser = await firefox
    .launch({ executablePath: FIREFOX_PFAD || undefined })
    .catch(() => null);
  test.skip(browser === null, "Firefox ist nicht installiert (npx playwright install firefox)");
  if (browser === null) return;
  const kontext = await browser.newContext({
    viewport: HOCH,
    baseURL: `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4173"}`,
  });
  kontext.setDefaultTimeout(20_000);
  const seite = await kontext.newPage();
  try {
    await starteMitStand(seite, GRUNDSTAND);
    const alle = await messeAlleFenster(seite);
    schreibeBefunde("firefox", alle);
    expect(hart(alle).length, JSON.stringify(hart(alle).slice(0, 12), null, 1)).toBeLessThanOrEqual(
      OBERGRENZE_FIREFOX,
    );
  } finally {
    await browser.close();
  }
});

/** Knöpfe der Kopfleiste, die der Hinweis „Neue Version“ im Spiel nicht decken soll. */
const LEISTENKNOEPFE = [
  "abenteuer-menueknopf",
  "abenteuer-tagebuchknopf",
  "abenteuer-reisenknopf",
  "abenteuer-reisebrettknopf",
];
/** Gedeckte Leistenknöpfe mit dem Hinweis; darf nur sinken (Ziel 0, Stand 7.12.2026: 4). */
const OBERGRENZE_UPDATEHINWEIS = Number(process.env.P4_OBERGRENZE_UPDATE ?? "4");

for (const groesse of [HOCH, QUER]) {
  test(`Hinweis „Neue Version verfügbar“ deckt die Kopfleiste nicht (${groesse.width} × ${groesse.height}, Layoutfund)`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize(groesse);
    await starteMitStand(page, GRUNDSTAND);
    // Dasselbe Gerüst wie UpdateHinweis.tsx; im Spiel liegt es fest oben über dem Bild.
    await page.evaluate(() => {
      const div = document.createElement("div");
      div.className = "update-hinweis";
      div.setAttribute("role", "status");
      div.innerHTML =
        "<span>Neue Version verfügbar</span><button type='button'>Jetzt aktualisieren</button>";
      document.body.prepend(div);
    });
    const gedeckt = await page.evaluate((kennungen) => {
      const hinweis = document.querySelector(".update-hinweis");
      return kennungen.filter((k) => {
        const e = document.querySelector(`[data-testid='${k}']`);
        if (!e) return false;
        const r = e.getBoundingClientRect();
        const oben = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return oben !== null && hinweis?.contains(oben) === true;
      });
    }, LEISTENKNOEPFE);
    schreibeBefunde(
      `updatehinweis-${groesse.width}`,
      gedeckt.map((k) => ({
        art: "verdeckt",
        fenster: "welt",
        stelle: k,
        text: "unter Update-Hinweis",
      })),
    );
    expect(gedeckt.length, gedeckt.join(", ")).toBeLessThanOrEqual(OBERGRENZE_UPDATEHINWEIS);
  });
}
