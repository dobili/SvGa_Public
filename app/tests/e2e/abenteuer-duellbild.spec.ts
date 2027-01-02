/**
 * Duellbild vor dem Brett (anbindung/Duellbild.tsx): Vor der Partie gegen Coach Delgado steht es kurz
 * über dem Brett, hoch wie quer, geht von selbst weg oder beim Tippen, und danach ist die Partie
 * bedienbar. Beide Porträts sind fein oder beide klein; fehlt eins, erscheint nichts. Die Bilder gibt
 * es nur mit dem privaten Paket; ohne es trägt der Test eigene ins Paketverzeichnis ein.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import {
  BEREIT_FUER_CLUBKAMPF,
  EINLEITUNG_GESEHEN,
  GRUNDSTAND,
  starteMitStand,
} from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";

test.use({ serviceWorkers: "block" });
test.skip(({ browserName }) => browserName !== "chromium", "Partie mit Engine nur in Chromium");

const STAND = {
  ...GRUNDSTAND,
  position: {
    karte: "mapleFalls.clubraum",
    ...feldDarunter("maple-falls-clubraum", "coachDelgado"),
    richtung: "oben",
  },
  dialogvariablen: { ...EINLEITUNG_GESEHEN, ...BEREIT_FUER_CLUBKAMPF, nadelCedarCreek: 1 },
};
const FEIN = ["bilder/duell-held.webp", "bilder/duell-coach-delgado.webp"];
const KLEIN = ["portraets/gross/held-0-entschlossen.png", "portraets/gross/coach-delgado.png"];
const PORTRAET = /^(bilder\/duell-|portraets\/(gross|blatt|ersatz)\/)/;
const FRIST_MS = 45_000;
/** Gut eine Sekunde Bild, dazu Luft für einen langsamen Rechner. */
const WEG_MS = 4000;

/** Welche Porträts im Paket stehen: feine, nur kleine oder gar keine. */
type Bestand = "fein" | "klein" | "keine";

/** Lässt im Paketverzeichnis nur den gewünschten Bestand; ohne echtes Paket mit Ersatzbildern. */
async function mitBildern(page: Page, bestand: Bestand): Promise<void> {
  const inhalt = readFileSync("public/symbole/chessfare-512.png");
  const sha256 = createHash("sha256").update(inhalt).digest("hex");
  const eintrag = (pfad: string) => ({ pfad, bytes: inhalt.length, sha256, gruppe: "grafik" });
  const echte = existsSync(`dist/abenteuer/${FEIN[0]}`);
  await page.route("**/abenteuer/paketverzeichnis.json", async (weg) => {
    const antwort = await weg.fetch();
    const verzeichnis = (await antwort.json()) as { dateien: { pfad: string }[] };
    const ohne = verzeichnis.dateien.filter((d) => !PORTRAET.test(d.pfad));
    const kleine = verzeichnis.dateien.filter((d) => !d.pfad.startsWith("bilder/duell-"));
    const ersatz = (bestand === "fein" ? FEIN : KLEIN).map(eintrag);
    const da = echte ? (bestand === "fein" ? verzeichnis.dateien : kleine) : [...ohne, ...ersatz];
    return weg.fulfill({
      response: antwort,
      json: { ...verzeichnis, dateien: bestand === "keine" ? ohne : da },
    });
  });
  if (echte) return;
  for (const pfad of [...FEIN, ...KLEIN]) {
    await page.route(`**/${pfad}`, (weg) =>
      weg.fulfill({ body: inhalt, contentType: "image/png" }),
    );
  }
}

/** So viel später kommt jedes Duellporträt aus dem Paketspeicher, länger als die Karte wartet. */
const LANGSAM_MS = 900;
/** So lange wählt der Leser sein Deck: genug für beide Porträts. */
const WAHL_MS = 4000;

/** Läuft vor der App: bremst die feinen Porträts im Paketspeicher. */
function bremsePortraets(ms: number): void {
  const lies = Cache.prototype.match;
  Cache.prototype.match = async function (this: Cache, ...angaben: Parameters<Cache["match"]>) {
    const adresse = angaben[0] instanceof Request ? angaben[0].url : String(angaben[0]);
    if (adresse.includes("/duell-")) await new Promise((weiter) => setTimeout(weiter, ms));
    return lies.apply(this, angaben);
  };
}

/** Spricht Coach Delgado an und beginnt die Partie, auf Wunsch mit Uhr („blitz“). */
async function beginne(page: Page, zeit: string | null = null, wahlMs = 0): Promise<void> {
  await page.getByTestId("abenteuer-aktion").click();
  const deckwahl = page.getByTestId("abenteuer-deckwahl");
  for (let i = 0; i < 40 && !(await deckwahl.isVisible()); i++) {
    const weiter = page.locator(".abenteuer-dialog-weiter");
    const wahl = page.locator(".abenteuer-dialog-wahlen button").first();
    if (await wahl.isVisible()) await wahl.click();
    else if (await weiter.isVisible()) await weiter.click();
    else await page.waitForTimeout(100);
  }
  if (zeit) await page.getByTestId(`abenteuer-zeit-${zeit}`).click();
  await page.waitForTimeout(wahlMs);
  await page.getByTestId("abenteuer-deck-los").click();
}

const duellbild = (page: Page) => page.getByTestId("abenteuer-duellbild");

/** Die Partie läuft und nimmt Tipps an. */
async function partieBedienbar(page: Page): Promise<void> {
  await expect(page.getByTestId("partiestatus")).toContainText("Du bist am Zug", {
    timeout: FRIST_MS,
  });
  await page.getByTestId("abenteuer-partie-aufgeben").click();
  await expect(page.getByRole("button", { name: /Ja|Weiterspielen/ }).first()).toBeVisible();
}

for (const format of [
  { name: "hoch", viewport: { width: 390, height: 844 }, bestand: "fein" },
  { name: "quer", viewport: { width: 844, height: 390 }, bestand: "klein" },
] as const) {
  test.describe(`Duellbild ${format.name}`, () => {
    test.use({ viewport: format.viewport });

    test("erscheint vor der Partie und geht von selbst weg", async ({ page }, info) => {
      test.slow();
      await mitBildern(page, format.bestand);
      await starteMitStand(page, STAND);
      await beginne(page);
      await expect(duellbild(page)).toBeVisible({ timeout: FRIST_MS });
      await page.screenshot({ path: info.outputPath(`duellbild-${format.name}.png`) });
      await expect(duellbild(page)).toHaveAttribute(
        "data-fein",
        format.bestand === "fein" ? "ja" : "nein",
      );
      await expect(duellbild(page)).toContainText("Coach Delgado");
      await expect(duellbild(page)).toHaveCount(0, { timeout: WEG_MS });
      await partieBedienbar(page);
    });
  });
}

test("langsame Porträts lädt schon die Deckwahl", async ({ page }) => {
  test.slow();
  await page.addInitScript(bremsePortraets, LANGSAM_MS);
  await mitBildern(page, "fein");
  await starteMitStand(page, STAND);
  await beginne(page, null, WAHL_MS);
  await expect(duellbild(page)).toBeVisible({ timeout: FRIST_MS });
});

test("Tippen überspringt das Duellbild, ohne auf dem Brett zu landen", async ({ page }) => {
  test.slow();
  await mitBildern(page, "fein");
  await starteMitStand(page, STAND);
  await beginne(page);
  await expect(duellbild(page)).toBeVisible({ timeout: FRIST_MS });
  await page.mouse.click(200, 500);
  await expect(duellbild(page)).toHaveCount(0, { timeout: 500 });
  // Kein Feld ist gewählt; der Schalter der Koordinaten am Brett trägt auch aria-pressed.
  const gewaehlt = page.locator(".abenteuer-partie-brett .brett [aria-pressed='true']");
  expect(await gewaehlt.evaluateAll((l) => l.map((e) => e.getAttribute("aria-label")))).toEqual([]);
  await partieBedienbar(page);
});

/**
 * Läuft im Browser: wartet, bis die Karte weg ist, und meldet, ob bis dahin eine Uhr lief. Das Bild
 * danach zählt mit: Ein Zug des Gegners nimmt die Karte weg, dann läuft in diesem Bild schon die Uhr.
 */
async function liefEineUhr(): Promise<boolean> {
  const laeuft = () => document.querySelector('[data-testid^="uhr-"][data-laeuft="true"]') !== null;
  let lief = false;
  while (document.querySelector('[data-testid="abenteuer-duellbild"]')) {
    lief ||= laeuft();
    await new Promise((weiter) => requestAnimationFrame(weiter));
  }
  return lief || laeuft();
}

test("mit Schwarz und Uhr zieht der Gegner erst nach dem Duellbild", async ({ page }) => {
  test.slow();
  await mitBildern(page, "fein");
  // Bisher viel öfter Weiß: Der Ausgleich gibt sicher Schwarz (regeln/farbausgleich.ts).
  await starteMitStand(page, { ...STAND, farbbilanz: 9 });
  await beginne(page, "blitz");
  await expect(duellbild(page)).toBeVisible({ timeout: FRIST_MS });
  expect(await page.evaluate(liefEineUhr)).toBe(false);
  await expect(page.getByTestId("uhr-black")).toHaveAttribute("data-laeuft", "true", {
    timeout: FRIST_MS,
  });
  await partieBedienbar(page);
});

test("ohne Porträts geht es gleich ans Brett", async ({ page }) => {
  test.slow();
  await mitBildern(page, "keine");
  await starteMitStand(page, STAND);
  await beginne(page);
  await expect(page.getByTestId("partiestatus")).toBeVisible({ timeout: FRIST_MS });
  await expect(duellbild(page)).toHaveCount(0);
  await partieBedienbar(page);
});
