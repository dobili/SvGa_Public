/**
 * Der Kartenboden ist auch beim zweiten Besuch in derselben Sitzung da (Fund N86, 26.12.2026): Die Textur
 * des Hintergrunds überdauert den Kartenwechsel, und ohne Rahmennamen zeichnete das Spiel danach nur ein
 * Randstück; Boden, Häuser und Wege waren schwarz. Der Held reist mit der Monatskarte zweimal nach Cedar
 * Creek und kommt am selben Platz an; verglichen wird, wie viel vom Bild fast schwarz ist.
 * Mit BODEN_FOTOS=ORDNER legt der Test beide Bilder ab (nur lokal, nie ins Repository).
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { raeumeAuf, reise } from "./abenteuer-ausdauer-ablauf";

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

test("Zweimal nach Cedar Creek in einer Sitzung: Der Boden ist noch da", async ({ page }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await starteMitStand(page, STAND);
  await expect(page.locator(".abenteuer-steuerkreuz")).toBeVisible({ timeout: 30_000 });
  const anteile: number[] = [];
  // Zwei Städte, die Karte bietet jeweils die andere an: hin, zurück, hin.
  for (const name of ["cedar-1", "maple-2", "cedar-2"]) {
    await raeumeAuf(page);
    expect(await reise(page, 0)).toBe(true);
    await page.waitForTimeout(1000);
    await raeumeAuf(page);
    anteile.push(await schwarzanteil(page, name));
  }
  const [erster = 0, , zweiter = 1] = anteile;
  expect(zweiter).toBeLessThanOrEqual(erster + SPIELRAUM);
});
