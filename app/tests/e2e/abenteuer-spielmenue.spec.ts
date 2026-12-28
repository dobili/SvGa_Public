/**
 * Spielmenü in Kacheln (anbindung/Spielmenue.tsx, Wunsch des Autors, 28.12.2026, Richtung B): Die erste
 * Seite passt ohne Rollen (hoch und quer), jede Funktion ist erreichbar, Einstellungen wirken, die
 * Zurück-Taste schließt erst die Unterseite, Erklärungen stehen nur nach dem Tipp auf ⓘ da.
 * Mit MENUE_FOTOS=ORDNER entstehen Fotos.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { textfehler } from "./abenteuer-textlage";

const STAND = {
  ...GRUNDSTAND,
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
  },
};
const FORMATE = [
  [320, 568],
  [390, 844],
  [568, 320],
  [844, 390],
] as const;
const TIPPFLAECHE = 44;

const foto = async (seite: Page, name: string) => {
  if (process.env.MENUE_FOTOS)
    await seite.screenshot({ path: `${process.env.MENUE_FOTOS}/${name}.png` });
};
/** Wie weit die Kacheln unten und der Inhalt rechts aus dem Fenster ragen (Pixel). */
const rollt = (seite: Page) =>
  seite.getByTestId("abenteuer-menue").evaluate((e) => {
    // „Neues Spiel+“ darunter steht nur nach dem Abspann da (in der Testfassung immer).
    const kacheln = e.querySelector(".abenteuer-kacheln")?.getBoundingClientRect().bottom ?? 0;
    return [kacheln - e.getBoundingClientRect().bottom, e.scrollWidth - e.clientWidth];
  });

for (const [sprache, schrift] of [
  ["de", "100"],
  ["de", "150"],
  ["en", "150"],
] as const)
  test(`Kacheln passen und sind groß genug: ${sprache}, Schrift ${schrift} %`, async ({ page }) => {
    test.slow();
    await page.addInitScript((g) => localStorage.setItem("svga.schriftgroesse", g), schrift);
    await starteMitStand(page, STAND);
    if (sprache === "en") {
      await page.evaluate(() => localStorage.setItem("svga.sprache", "en"));
      await page.reload();
    }
    await page.getByTestId("abenteuer-menueknopf").click({ timeout: 40_000 });
    const menue = page.getByTestId("abenteuer-menue");
    for (const seite of ["start", "einstellungen", "hilfe"] as const) {
      if (seite !== "start") await menue.getByTestId(`abenteuer-menue-${seite}`).click();
      for (const [width, height] of FORMATE) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(200);
        const name = `${seite}_${sprache}${schrift}_${String(width)}x${String(height)}`;
        await foto(page, name);
        const [hoehe = 0, breite = 0] = await rollt(page);
        expect(breite, name).toBeLessThanOrEqual(0);
        expect(await textfehler(menue), name).toEqual([]);
        if (seite !== "einstellungen" && schrift === "100")
          expect(hoehe, `${name} rollt`).toBeLessThanOrEqual(0);
        for (const b of await menue.locator("button:visible, input:visible").all())
          expect((await b.boundingBox())?.height ?? 0, name).toBeGreaterThanOrEqual(TIPPFLAECHE);
      }
      const befund = await new AxeBuilder({ page })
        .include("[data-testid=abenteuer-menue]")
        .analyze();
      expect(befund.violations.map((v) => `${name(v)}`)).toEqual([]);
      if (seite !== "start") await menue.getByTestId("abenteuer-menue-zurueck").click();
    }
  });

/** Kurzfassung eines axe-Befunds. */
function name(v: { id: string; nodes: readonly { html: string }[] }): string {
  return `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 80)).join(" | ")}`;
}

test("Einstellungen wirken, ⓘ klappt auf, Zurück schließt erst die Unterseite", async ({
  page,
}) => {
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-menueknopf").click();
  const menue = page.getByTestId("abenteuer-menue");
  const wahl = menue.getByTestId("abenteuer-wahlanzeige");
  await expect(wahl).toBeHidden();
  await menue.getByRole("button", { name: "Erklärung: Spielmenü" }).click();
  await expect(wahl).toBeVisible();

  await menue.getByTestId("abenteuer-menue-einstellungen").click();
  const ambrose = menue.getByTestId("abenteuer-ambrose");
  await expect(ambrose).toBeChecked();
  await ambrose.uncheck();
  await menue.getByTestId("abenteuer-steuerkreuz-links").check();
  await expect(page.getByTestId("abenteuer")).toHaveAttribute("data-steuerkreuz", "links");
  // Löschen steht ganz am Ende und fragt erst.
  const loeschen = menue.getByTestId("abenteuer-paket-loeschen");
  expect(await loeschen.evaluate((e) => e.nextElementSibling === null)).toBe(true);
  await loeschen.click();
  await expect(loeschen).toContainText("Wirklich löschen?");

  await page.goBack();
  await expect(menue).toHaveAttribute("data-seite", "start");
  await menue.getByTestId("abenteuer-menue-einstellungen").click();
  await expect(menue.getByTestId("abenteuer-ambrose")).not.toBeChecked();
  await page.goBack();
  await expect(menue).toHaveAttribute("data-seite", "start");
  await page.goBack();
  await expect(menue).toHaveCount(0);
});
