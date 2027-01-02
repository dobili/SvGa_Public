/**
 * Seite des Joysticks im Querformat (Befund des Autors, 25.12.2026: quer stand er immer links). Die Wahl
 * im Spielmenü wirkt sofort, übersteht das Neuladen, und nichts liegt übereinander. Das Hochformat hat
 * seine eigene Wahl. Mit JOYSTICK_FOTOS=ORDNER ein Foto je Größe und Seite.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

/** Neben Mama im Wohnzimmer: Der Aktionsknopf ist da. */
const STAND = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.wohnzimmer", x: 15, y: 7, richtung: "rechts" },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    brettBeruehrt: true,
    ambroseErwachtGesehen: true,
    ersteLektionBesprochen: true,
    treppeAbendGesehen: true,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    // Der Held geht im Test nach links, je nach Tempo bis zu den Kartons: Dort sprach Ambrose, und mit
    // dem Gespräch verschwand der Joystick (WebKit, 2.1.2027).
    blick_mapleFalls_wohnzimmer_kartons_gesehen: true,
  },
};
const FOTOS = process.env.JOYSTICK_FOTOS;

async function kasten(element: Locator) {
  const k = await element.boundingBox();
  if (!k) throw new Error("Element ohne Lage");
  return k;
}
type Kasten = Awaited<ReturnType<typeof kasten>>;

const ueberlappt = (a: Kasten, b: Kasten) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

async function waehle(page: Page, kennung: string): Promise<void> {
  await page.getByTestId("abenteuer-menueknopf").click();
  await page.getByTestId("abenteuer-menue-einstellungen").click();
  await page.getByTestId(kennung).check();
  await page.getByTestId("abenteuer-menue-zurueck").click();
  await page.getByRole("button", { name: "Weiterspielen" }).click();
}

/** Joystick und Aktionsknopf auf ihren Seiten, ganz im Bild, frei von der Reihe oben. */
async function pruefeSeite(page: Page, seite: "links" | "rechts", breite: number): Promise<void> {
  const joystick = page.locator(".abenteuer-steuerkreuz");
  const aktion = page.getByTestId("abenteuer-aktion");
  await expect(aktion).toBeVisible({ timeout: 15_000 });
  await expect(joystick).toBeInViewport({ ratio: 1 });
  await expect(aktion).toBeInViewport({ ratio: 1 });
  const [j, a] = [await kasten(joystick), await kasten(aktion)];
  expect(j.x + j.width / 2 > breite / 2).toBe(seite === "rechts");
  expect(a.x + a.width / 2 > breite / 2).toBe(seite === "links");
  expect(ueberlappt(j, a)).toBe(false);
  for (const oben of [
    page.getByTestId("abenteuer-menueknopf"),
    page.getByTestId("abenteuer-tagebuchknopf"),
  ]) {
    const k = await kasten(oben);
    expect(ueberlappt(k, j) || ueberlappt(k, a)).toBe(false);
  }
}

for (const [width, height] of [
  [844, 390],
  [667, 375],
] as const)
  test(`Joystick quer rechts oder links bei ${width} × ${height}`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height });
    await starteMitStand(page, STAND);
    const foto = async (name: string) => {
      if (FOTOS) await page.screenshot({ path: `${FOTOS}/${width}-${name}.png` });
    };
    await pruefeSeite(page, "links", width); // Vorgabe wie bisher
    await foto("links");
    await waehle(page, "abenteuer-steuerkreuz-quer-rechts");
    await pruefeSeite(page, "rechts", width);
    await foto("rechts");
    // Der Joystick steuert auf der neuen Seite.
    const vorher = await page.getByTestId("abenteuer-kachel").textContent();
    const j = await kasten(page.locator(".abenteuer-steuerkreuz"));
    await page.mouse.move(j.x + j.width / 2, j.y + j.height / 2);
    await page.mouse.down();
    await page.mouse.move(j.x + j.width / 2 - 40, j.y + j.height / 2, { steps: 4 });
    await expect.poll(() => page.getByTestId("abenteuer-kachel").textContent()).not.toBe(vorher);
    await page.mouse.up();
    // Die Wahl übersteht das Neuladen; hoch gilt weiter die eigene (Vorgabe rechts).
    await page.reload();
    await expect(page.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 40_000 });
    const mitte = async () => {
      const k = await kasten(page.locator(".abenteuer-steuerkreuz"));
      return (k.x + k.width / 2) / (page.viewportSize()?.width ?? 1);
    };
    await expect.poll(mitte).toBeGreaterThan(0.5);
    await waehle(page, "abenteuer-steuerkreuz-quer-links");
    await expect.poll(mitte).toBeLessThan(0.5);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(mitte).toBeGreaterThan(0.5);
  });

test("Joystick quer rechts: Im Gespräch liegt nichts über der Textspalte", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await starteMitStand(page, STAND);
  await waehle(page, "abenteuer-steuerkreuz-quer-rechts");
  await page.getByTestId("abenteuer-aktion").click();
  await expect(page.getByTestId("abenteuer-dialog")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".abenteuer-steuerkreuz")).toHaveCount(0);
  await expect(page.locator(".abenteuer-dialog-weiter")).toBeInViewport({ ratio: 1 });
  if (FOTOS) await page.screenshot({ path: `${FOTOS}/667-rechts-gespraech.png` });
  await page.locator(".abenteuer-dialog-weiter").click();
});
