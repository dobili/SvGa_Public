/**
 * Ambrose am Brett (docs/spiel/29_Tischgespraech.md, Abschnitte 9 und 10): Er kommentiert die Rochade
 * im Kopf der Partie, bei „still“ nicht; nach Rücknahme und Neuladen holt er nichts nach. Der kleine
 * Ambrose im Fuß zeigt auf Tipp kurz sein Gesicht und fehlt, wo er selbst gegenübersitzt.
 *
 * Aufbau: Eine Partie vom Reisebrett wird im Speicher zu einer Partie gegen Sam umgeschrieben, kurz
 * vor der Rochade. Der Zufall ist je Partie fest (Kennung), deshalb sucht der Test eine Kennung, bei
 * der Ambrose spricht (regeln/tischgespraech.ts, festerZufall).
 */
import { expect, test, type Page } from "@playwright/test";
import { ambrosechance } from "../../src/abenteuer/regeln/ambroseambrett";
import { festerZufall } from "../../src/abenteuer/regeln/tischgespraech";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
test.skip(({ browserName }) => browserName !== "chromium", "Partie mit Engine nur in Chromium");

const STAND = {
  ...GRUNDSTAND,
  dialogvariablen: { ...EINLEITUNG_GESEHEN, ersteLektionBesprochen: true },
};
/** 1. e4 e5 2. Sf3 Sc6 3. Lc4 Lc5 4. d3 Sf6: Als Nächstes rochiert der Held. */
const ZUEGE = "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6".split(" ");
const ROCHADE = "ambrose:9:rochade";
/** Eine Kennung, bei der Ambrose zur Rochade etwas sagt. */
const KENNUNG = Array.from({ length: 200 }, (_, i) => `ambrose-am-brett-${i}`).find(
  (k) => festerZufall(k, ROCHADE) < ambrosechance("rochade", null),
);
const STILLE_SEITE = "/lizenzen/gpl-3.0.txt";
const NOTSTAND = "svga.notstand";
const FRIST_MS = 45_000;
/** So lange kann der Satz nach dem Zug noch kommen. */
const SATZ_KOMMT_MS = 1500;

/** Schreibt die laufende Partie um (gegen Sam, Züge, Kennung); läuft im Browser. */
function schreibePartieImBrowser(a: {
  id: string;
  zuege: string[];
  ambrose: string;
}): Promise<boolean> {
  return new Promise((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onerror = () => fehler(lesen.error);
      lesen.onsuccess = () => {
        const alt = lesen.result;
        const partie = alt?.spiel?.laufend;
        if (!partie || !alt.abenteuer) {
          db.close();
          fertig(false);
          return;
        }
        const kennung = "mapleFalls.samPartie#test";
        partie.id = a.id;
        partie.uhr = null;
        partie.zuege = a.zuege.map((san, i) => ({
          san,
          von: i % 2 === 0 ? "leser" : "engine",
          quelle: i % 2 === 0 ? "leser" : "engine",
          fehler: null,
          verlust: 0,
        }));
        Object.assign(partie.einstellung, { eigeneFarbe: "white", uhr: null, botName: "Sam" });
        Object.assign(partie.einstellung.abenteuer, { kennung, portraet: "portraets/sam.svg" });
        alt.abenteuer.laufendePartie = kennung;
        alt.einstellungen = { ...alt.einstellungen, ambroseambrett: a.ambrose };
        const schreiben = bereich.put(alt, "aktuell");
        schreiben.onerror = () => fehler(schreiben.error);
        schreiben.onsuccess = () => {
          db.close();
          fertig(true);
        };
      };
    };
  });
}

/** Beginnt eine Partie am Reisebrett (gegen Ambrose). */
async function amReisebrett(
  page: Page,
  stand = STAND,
  deck: readonly string[] = [],
): Promise<void> {
  await starteMitStand(page, stand);
  const knopf = page.getByTestId("abenteuer-reisebrettknopf");
  await expect(knopf).toBeVisible({ timeout: 20_000 });
  const hinweis = page.getByTestId("abenteuer-meldung").getByRole("button", { name: "Weiter" });
  if (await hinweis.isVisible()) await hinweis.click();
  await knopf.click();
  for (const karte of deck) await page.getByTestId(`abenteuer-deckkarte-${karte}`).click();
  await page.getByTestId("abenteuer-deck-los").click();
  await expect(page.getByTestId("partiestatus")).toBeVisible({ timeout: FRIST_MS });
}

/**
 * Öffnet die laufende Partie nach dem Laden der App wieder. Der Umweg über die stille Seite lädt die
 * App genau einmal. Ein Neuladen gleich nach „#abenteuer“ traf manchmal den Augenblick, in dem der
 * Sprung noch nicht gesichert war: Die App stand dann auf „Spielen“, und „Weiterspielen“ öffnete
 * ihre eigene Partieseite ohne Ambrose.
 */
async function oeffnePartie(page: Page): Promise<void> {
  await page.goto(STILLE_SEITE);
  await page.goto("/app/#abenteuer");
  const weiter = page.getByRole("button", { name: "Weiterspielen" });
  const status = page.getByTestId("partiestatus");
  await expect(weiter.or(status)).toBeVisible({ timeout: FRIST_MS });
  if (await weiter.isVisible()) await weiter.click();
  await expect(status).toHaveText("Du bist am Zug.", { timeout: FRIST_MS });
  await expect(kopf(page)).toBeVisible();
}

/** In der Partie gegen Sam, kurz vor der Rochade. */
async function gegenSam(page: Page, ambrose: string, zuege = ZUEGE): Promise<void> {
  await amReisebrett(page);
  const angaben = { id: KENNUNG ?? "", zuege, ambrose };
  await page.goto(STILLE_SEITE);
  await expect.poll(() => page.evaluate(schreibePartieImBrowser, angaben)).toBe(true);
  await page.evaluate((merker) => localStorage.removeItem(merker), NOTSTAND);
  await oeffnePartie(page);
}

async function rochiere(page: Page): Promise<void> {
  await page.locator('.brett [data-feld="e1"]').click();
  await page.locator('.brett [data-feld="g1"]').click();
  await expect(page.locator('.brett [data-feld="g1"]')).toHaveAttribute("aria-label", /König/);
}

const satz = (page: Page) => page.getByTestId("abenteuer-tischgespraech");
const kopf = (page: Page) => page.getByTestId("abenteuer-huelle-kopf");

test("kommentiert die Rochade, und nach dem Neuladen kommt nichts nach", async ({ page }) => {
  test.slow();
  await gegenSam(page, "abUndZu");
  await expect(satz(page)).toHaveCount(0);
  await rochiere(page);
  await expect(satz(page)).toBeVisible({ timeout: SATZ_KOMMT_MS });
  await expect(kopf(page)).toContainText("Ambrose");
  await oeffnePartie(page);
  await page.waitForTimeout(SATZ_KOMMT_MS);
  await expect(satz(page)).toHaveCount(0);
});

/** Laufende Bewegungen im Kopf und im Fuß (Namen der Keyframes). */
const bewegungen = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => (a instanceof CSSAnimation ? a.animationName : ""))
      .filter((n) => n.startsWith("abenteuer-geist")),
  );

for (const [name, viewport] of [
  ["hoch", { width: 390, height: 844 }],
  ["kleines Handy", { width: 320, height: 568 }],
  ["quer", { width: 844, height: 390 }],
] as const) {
  test(`${name}: Ambrose tritt auf, ohne das Brett zu verschieben oder zu verdecken`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize(viewport);
    await gegenSam(page, "abUndZu");
    const brett = page.locator(".brett").first();
    const vorher = await brett.boundingBox();
    await rochiere(page);
    await expect(kopf(page)).toHaveAttribute("data-auftritt", "geist", { timeout: SATZ_KOMMT_MS });
    expect(await bewegungen(page)).toContain("abenteuer-geist-wabern");
    await expect(page.getByTestId("abenteuer-coachblick")).toHaveAttribute("data-spricht", "true");
    // Der Satz ist fertig eingelaufen: Er steht ganz in der Blase, die Blase ganz im Kopf.
    await page.waitForTimeout(SATZ_KOMMT_MS);
    const kasten = (e: Element) => e.getBoundingClientRect().toJSON() as DOMRect;
    const lage = {
      kopf: await kopf(page).evaluate(kasten),
      blase: await kopf(page).locator(".abenteuer-sprechkopf-rechts").evaluate(kasten),
      text: await kopf(page).locator(".abenteuer-sprechkopf-text").evaluate(kasten),
    };
    expect(lage.blase.top).toBeGreaterThanOrEqual(lage.kopf.top);
    expect(lage.blase.bottom).toBeLessThanOrEqual(lage.kopf.bottom);
    expect(lage.text.bottom).toBeLessThanOrEqual(lage.blase.bottom);
    expect(await brett.boundingBox()).toEqual(vorher);
    await expect(kopf(page)).not.toHaveAttribute("data-auftritt", "geist", { timeout: 15_000 });
  });
}

test("„Bewegung reduzieren“: Blase und Aura stehen sofort ruhig da", async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gegenSam(page, "abUndZu");
  await rochiere(page);
  await expect(kopf(page)).toHaveAttribute("data-auftritt", "geist", { timeout: SATZ_KOMMT_MS });
  expect(await bewegungen(page)).toEqual([]);
  const aura = await kopf(page)
    .locator(".abenteuer-sprechkopf-bild")
    .evaluate((e) => getComputedStyle(e, "::before").opacity);
  expect(aura).toBe("0.6");
});

test("„still“: kein Kommentar, aber der kleine Ambrose bleibt", async ({ page }) => {
  test.slow();
  await gegenSam(page, "still");
  await rochiere(page);
  await page.waitForTimeout(SATZ_KOMMT_MS);
  await expect(kopf(page)).not.toContainText("Ambrose");
  await expect(page.getByTestId("abenteuer-coachblick")).toBeVisible();
});

test("Blick zum Coach: kurz sein Gesicht im Kopf, dann wieder der Gegner", async ({ page }) => {
  test.slow();
  await gegenSam(page, "abUndZu");
  await page.getByTestId("abenteuer-coachblick").click();
  // Nur ein Gesicht, kein Satz: Die Zeile ist leer und deshalb für Playwright nicht „sichtbar“.
  await expect(page.getByTestId("abenteuer-coachgesicht")).toHaveCount(1);
  // Vor dem siebten eigenen Zug ist er immer ruhig.
  await expect(kopf(page).locator(".abenteuer-sprechkopf-vorlesen")).toHaveText(/^Ambrose\s*$/);
  await expect(page.getByTestId("abenteuer-coachgesicht")).toHaveCount(0, { timeout: 4000 });
  await expect(kopf(page)).toContainText("Sam");
});

test("gegen Ambrose selbst sitzt kein zweiter Ambrose daneben", async ({ page }) => {
  await amReisebrett(page);
  await expect(page.getByTestId("abenteuer-coachblick")).toHaveCount(0);
});

const DECK = ["abzaehlen", "waage", "gefahrenradar", "wasDroht", "auszeit"];

test("kleines Handy mit Karten: Die Stille-Zeile steht im Kopf, ohne den Gegner", async ({
  page,
}) => {
  // Der Fuß liegt dort unter dem Rand; ungesehen verfiele die Zeile, die es nur einmal gibt.
  test.slow();
  await page.setViewportSize({ width: 320, height: 568 });
  const karten = DECK.map((kennung) => ({ kennung, anzahl: 1, erhalten: "2026-11-13T10:00:00Z" }));
  const dialogvariablen = { ...STAND.dialogvariablen, abschiedGesehen: true };
  const stand = { ...STAND, karten, dialogvariablen };
  await amReisebrett(page, stand, DECK);
  await expect(page.getByTestId("abenteuer-brettstille-kopf")).toContainText("Neben dem Brett");
  await expect(kopf(page)).not.toContainText("Juno");
  await expect(kopf(page)).toContainText("Juno", { timeout: 10_000 });
});

test("nach dem Abschied steht einmal „Neben dem Brett ist es still.“", async ({ page }) => {
  test.slow();
  const dialogvariablen = { ...STAND.dialogvariablen, abschiedGesehen: true };
  await amReisebrett(page, { ...STAND, dialogvariablen });
  const stille = page.getByTestId("abenteuer-brettstille");
  await expect(stille).toHaveText("Neben dem Brett ist es still.");
  // Unsichtbar sucht sie erst ihren Platz; gemerkt wird sie, wenn sie zu sehen ist.
  await expect(stille).toBeVisible();
  await page.waitForTimeout(SATZ_KOMMT_MS);
  // Im Fuß, nicht im Kopf: Dort stünde sie unter Junos Namen.
  await expect(kopf(page)).not.toContainText("still");
  await expect(page.getByTestId("abenteuer-coachblick")).toHaveCount(0);
  // Der Merker steht im Spielstand: Nach dem Neuladen kommt sie nicht wieder.
  await oeffnePartie(page);
  await page.waitForTimeout(SATZ_KOMMT_MS);
  await expect(stille).toHaveText("");
});
