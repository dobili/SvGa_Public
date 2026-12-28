/**
 * Der Kartenboden ist auch beim zweiten Besuch in derselben Sitzung da (Fund N86, 26.12.2026): Die Textur
 * des Hintergrunds überdauert den Kartenwechsel, und ohne Rahmennamen zeichnete das Spiel danach nur ein
 * Randstück; Boden, Häuser und Wege waren schwarz. Der Held reist mit der Monatskarte zweimal nach Cedar
 * Creek und kommt am selben Platz an; verglichen wird, wie viel vom Bild fast schwarz ist.
 * Schlägt nur mit dem Spielpaket an: Ohne es zeichnen Kacheln den Boden, nicht das Bild. In der CI bewacht
 * deshalb kartenhintergrund.test.ts denselben Fehler.
 * Mit BODEN_FOTOS=ORDNER legt der Test beide Bilder ab (nur lokal, nie ins Repository).
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import {
  EINLEITUNG_GESEHEN,
  GRUNDSTAND,
  liesSpeicherImBrowser,
  starteMitStand,
} from "./abenteuer-affe";
import { raeumeAuf, reise } from "./abenteuer-ausdauer-ablauf";
import { hauslauf, hausschritt } from "./abenteuer-ausdauer-haus";

const FOTOS = process.env.BODEN_FOTOS;
const STAND = {
  ...GRUNDSTAND,
  muenzen: 0,
  position: { karte: "mapleFalls.aussen", x: 3, y: 24, richtung: "unten" },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    brettBeruehrt: true,
    ambroseErwachtGesehen: true,
    ersteLektionBesprochen: true,
    treppeAbendGesehen: true,
  },
};
/** Spieluhr in Minuten: am ersten Tag um 10 Uhr. */
const ZEHN_UHR = 10 * 60;
/** Glieder der Hauskette (abenteuer-ausdauer-haus.ts): die Treppe ins Zimmer und wieder hinunter. */
const HINAUF = 1;
const HINUNTER = 4;
/** So viel mehr Schwarz darf der zweite Besuch zeigen (Figuren gehen umher). */
const SPIELRAUM = 0.05;

/** Anteil fast schwarzer Punkte des Weltbilds, aus einem Bildschirmfoto gelesen. */
async function schwarzanteil(seite: Page, name: string): Promise<number> {
  await expect(seite.locator(".abenteuer-steuerkreuz")).toBeVisible({ timeout: 30_000 });
  await seite.waitForTimeout(1500); // Einblenden der Karte
  const foto = await seite.locator(".abenteuer-welt canvas").screenshot();
  if (FOTOS) writeFileSync(join(FOTOS, `boden-${name}.png`), foto);
  return seite.evaluate(async (daten) => {
    const bild = new Image();
    bild.src = `data:image/png;base64,${daten}`;
    await bild.decode();
    const flaeche = document.createElement("canvas");
    flaeche.width = bild.width;
    flaeche.height = bild.height;
    const stift = flaeche.getContext("2d");
    if (!stift) return 1;
    stift.drawImage(bild, 0, 0);
    const punkte = stift.getImageData(0, 0, bild.width, bild.height).data;
    let schwarz = 0;
    for (let i = 0; i < punkte.length; i += 4)
      if (Math.max(punkte[i] ?? 0, punkte[i + 1] ?? 0, punkte[i + 2] ?? 0) < 32) schwarz += 1;
    return (schwarz * 4) / punkte.length;
  }, foto.toString("base64"));
}

for (const [lage, width, height] of [
  ["hoch", 390, 844],
  ["quer", 844, 390],
] as const)
  test(`Zweimal nach Cedar Creek in einer Sitzung, ${lage}: Der Boden ist noch da`, async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width, height });
    await starteMitStand(page, STAND);
    await expect(page.locator(".abenteuer-steuerkreuz")).toBeVisible({ timeout: 30_000 });
    const anteile: number[] = [];
    // Zwei Städte, die Karte bietet jeweils die andere an: hin, zurück, hin.
    for (const name of ["cedar-1", "maple-2", "cedar-2"]) {
      await raeumeAuf(page);
      expect(await reise(page, 0)).toBe(true);
      await page.waitForTimeout(1000);
      await raeumeAuf(page);
      anteile.push(await schwarzanteil(page, `${lage}-${name}`));
    }
    const [erster = 0, , zweiter = 1] = anteile;
    expect(zweiter).toBeLessThanOrEqual(erster + SPIELRAUM);
  });

test("Nach einer Stunde Warten ist der Boden noch da", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await starteMitStand(page, { ...STAND, spieluhr: ZEHN_UHR });
  const erster = await schwarzanteil(page, "warten-1");
  // Warten baut die Karte neu auf, mit denselben Texturen wie nach einer Reise.
  await page.getByTestId("abenteuer-sonnenstand").click();
  await page.getByTestId("abenteuer-warten").locator('button[data-ziel="stunde"]').click();
  await expect(page.getByTestId("abenteuer-welt")).toHaveAttribute("data-stunde", "11", {
    timeout: 20_000,
  });
  await expect(page.getByTestId("abenteuer-warteblende")).toHaveCount(0, { timeout: 10_000 });
  expect(await schwarzanteil(page, "warten-2")).toBeLessThanOrEqual(erster + SPIELRAUM);
});

test("Zweimal im Wohnzimmer: Auch drinnen ist der Boden noch da", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Die Laufhilfe braucht CDP; das gibt es nur in Chromium");
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const position = { karte: "mapleFalls.wohnzimmer", x: 3, y: 5, richtung: "unten" };
  await starteMitStand(page, { ...STAND, position });
  const erster = await schwarzanteil(page, "innen-1");
  const lauf = hauslauf(page, await page.context().newCDPSession(page));
  // Die Treppe hinauf ins Zimmer und wieder hinunter.
  for (const glied of [HINAUF, HINUNTER]) {
    expect(await hausschritt(lauf, { glied })).toBe(true);
    await page.waitForTimeout(1000);
    await raeumeAuf(page);
  }
  expect((await page.evaluate(liesSpeicherImBrowser)).abenteuer?.position).toMatchObject({
    karte: "mapleFalls.wohnzimmer",
  });
  expect(await schwarzanteil(page, "innen-2")).toBeLessThanOrEqual(erster + SPIELRAUM);
});
