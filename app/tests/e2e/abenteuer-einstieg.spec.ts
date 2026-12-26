/**
 * Kurzer Einstieg (Messung „Einstieg“, 25.12.2026): von der Startseite gleich ins Abenteuer; Name und Figur
 * stehen schon da, während der erste Teil des Pakets lädt; ein Ort nach Akt 1 öffnet auch, bevor er im
 * Hintergrund geladen ist.
 */
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";
import {
  EINLEITUNG_GESEHEN,
  GRUNDSTAND,
  liesSpeicherImBrowser,
  starteMitStand,
} from "./abenteuer-affe";
import { ohneMaiaImHintergrund, PAKET_FRIST_MS, startbildWeg } from "./abenteuer-paket";
import { dauertest } from "./abenteuer-dauerprofil";
import { ROUTE_TRIFFT_ALLES } from "./offlinehilfen";

test.use(ROUTE_TRIFFT_ALLES);
dauertest.use(ROUTE_TRIFFT_ALLES);

const FOTOS = process.env.EINSTIEG_FOTOS;

test("Startseite: „Ich will ein Abenteuer“ führt ohne Frage ins Spiel, Name schon beim Laden", async ({
  page,
}) => {
  test.info().setTimeout(test.info().timeout + PAKET_FRIST_MS);
  await starteImBrowser(page, { tourAngebot: true });
  // Ein Bild des ersten Teils wartet, bis der Name steht: So ist „Lädt …“ sicher zu sehen.
  let frei = (): void => undefined;
  const warte = new Promise<void>((loese) => (frei = loese));
  await page.context().route("**/abenteuer/daten/quests.json", async (weg) => {
    await warte;
    await weg.continue();
  });
  await page.goto("/");
  await page.getByRole("link", { name: /Ich will ein Abenteuer/ }).click();
  await expect(page.getByTestId("tour-angebot")).toHaveCount(0);
  await ohneMaiaImHintergrund(page, { mitHauptmenue: true });
  const laden = page.getByTestId("abenteuer-laden");
  await startbildWeg(page, laden);
  const karte = page.getByTestId("abenteuer-start");
  await expect(karte).toContainText(/nach den ersten \S+ MB/);
  if (FOTOS) await page.screenshot({ path: `${FOTOS}/vor-dem-laden.png` });
  await laden.click();
  await expect(laden).toContainText("Lädt");
  await page.getByTestId("abenteuer-name").fill("Kim");
  await page.getByTestId("abenteuer-figur-heldin-0").click();
  if (FOTOS) await page.screenshot({ path: `${FOTOS}/beim-laden.png` });
  frei();
  await page.getByTestId("abenteuer-spielen").click({ timeout: PAKET_FRIST_MS });
  await expect(page.getByTestId("abenteuer-dialog")).toBeVisible({ timeout: 30_000 });
});

test("Willkommensfenster: das Schach-Abenteuer ist eine eigene Wahl", async ({ page }) => {
  await starteImBrowser(page, { tourAngebot: true });
  await page.getByRole("button", { name: "Ich will das Schach-Abenteuer spielen" }).click();
  await expect(
    page.getByTestId("abenteuer-startbild").or(page.getByTestId("abenteuer-start")).first(),
  ).toBeVisible({ timeout: 20_000 });
});

/** Riverton ist noch nicht geladen, das Netz reißt ab: Seine Bilder kommen nicht (N58). */
const RIVERTON = /\/abenteuer\/(grafik\/karten|moebelboegen)\/riverton/;
const STAND = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.aussen", x: 47, y: 22, richtung: "oben" as const },
  besuchteOrte: ["mapleFalls", "cedarCreek", "riverton"],
  dialogvariablen: { ...EINLEITUNG_GESEHEN },
};

const karteImStand = async (page: Page) =>
  ((await page.evaluate(liesSpeicherImBrowser)).abenteuer?.position as { karte: string }).karte;

test("Netz reißt beim Nachladen ab: Der Held bleibt, wo er ist, mit Grund; danach geht es weiter", async ({
  page,
}) => {
  await page.context().route(RIVERTON, (weg) => weg.abort());
  await starteMitStand(page, STAND);
  const reise = async () => {
    await page.getByRole("button", { name: "Reisen" }).click();
    await page.getByTestId("abenteuer-reisen").getByRole("button", { name: "Riverton" }).click();
  };
  await reise();
  await expect(page.getByText(/gerade fehlt das Internet/)).toBeVisible();
  if (FOTOS) await page.screenshot({ path: `${FOTOS}/ohne-netz.png` });
  expect(await karteImStand(page)).toBe("mapleFalls.aussen");
  await expect(page.locator(".abenteuer-welt canvas")).toBeVisible();
  await page.context().unroute(RIVERTON);
  await page.keyboard.press("Escape");
  await reise();
  await expect.poll(() => karteImStand(page), { timeout: 30_000 }).toBe("riverton.aussen");
  await expect(page.locator(".abenteuer-welt canvas")).toBeVisible();
});

// Mit Profil auf der Platte: Nach dem Neuladen muss das Paket noch da sein (WebKit).
dauertest(
  "Spielstand in Riverton ohne geladene Bilder: Grund und neuer Versuch statt leerer Karte",
  async ({ page }) => {
    await page.context().route(RIVERTON, (weg) => weg.abort());
    await starteMitStand(page, STAND);
    await page.evaluate(async () => {
      // Nur der Spielstand zieht um; das Paket bleibt halb geladen.
      const db = await new Promise<IDBDatabase>((ja, nein) => {
        const anfrage = indexedDB.open("schach-von-grund-auf");
        anfrage.onsuccess = () => ja(anfrage.result);
        anfrage.onerror = () => nein(new Error("Speicher"));
      });
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      await new Promise<void>((ja) => {
        const lesen = bereich.get("aktuell");
        lesen.onsuccess = () => {
          const alt = lesen.result as { abenteuer: { position: object } };
          alt.abenteuer.position = { karte: "riverton.aussen", x: 30, y: 20, richtung: "unten" };
          bereich.put(alt, "aktuell").onsuccess = () => ja();
        };
      });
      db.close();
    });
    await page.reload();
    const fehler = page.getByTestId("abenteuer-weltfehler");
    await expect(fehler).toContainText("gerade fehlt das Internet", { timeout: 40_000 });
    if (FOTOS) await page.screenshot({ path: `${FOTOS}/stand-ohne-netz.png` });
    await page.context().unroute(RIVERTON);
    await fehler.getByRole("button", { name: "Noch einmal versuchen" }).click();
    await expect(page.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 30_000 });
    await expect(fehler).toHaveCount(0);
  },
);
