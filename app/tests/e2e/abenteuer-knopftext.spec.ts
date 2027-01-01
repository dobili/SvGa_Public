/**
 * Knöpfe wachsen mit ihrem Text (Foto des Autors, 28.12.2026: „Spielpaket vom Gerät löschen
 * (Fortschritt bleibt)“ ragte im Spielmenü unten über seinen Rahmen). Gemessen wird jeder Knopf in
 * Spielmenü, Hauptmenü, Ladeliste und Einstellungen der App: Der Text liegt ganz im Rahmen, mit Luft
 * nach oben und unten. Deutsch und englisch, 320 bis 430 Pixel breit, quer, normale und große Schrift.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { oeffneEinstellungen, oeffneEinstellungsseite, starteImBrowser } from "./hilfen";

const STAND = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.aussen", x: 3, y: 24, richtung: "unten" },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
  },
};

const FORMATE = [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 430, height: 932 },
  { width: 568, height: 320 },
  { width: 844, height: 390 },
] as const;

/** Sichtbare Knöpfe, deren Text aus dem Rahmen ragt oder ihn oben oder unten berührt. */
function ueberstehend(seite: Page): Promise<string[]> {
  return seite.evaluate(() => {
    const LUFT = 1;
    const funde: string[] = [];
    for (const knopf of document.querySelectorAll("button, a.knopf-zweit, a.knopf-haupt")) {
      const rahmen = knopf.getBoundingClientRect();
      const text = (knopf.textContent ?? "").trim();
      if (text === "" || rahmen.height === 0 || !knopf.checkVisibility()) continue;
      const bereich = document.createRange();
      bereich.selectNodeContents(knopf);
      const inhalt = bereich.getBoundingClientRect();
      // Der Kasten einer Zeile ist höher als ihre Buchstaben; bei enger Zeilenhöhe zählt diese.
      const zeile = parseFloat(getComputedStyle(knopf).lineHeight) || Infinity;
      const kasten = Math.min(...[...bereich.getClientRects()].map((r) => r.height));
      const leer = Math.max(0, (kasten - zeile) / 2);
      const ragt =
        inhalt.top + leer < rahmen.top + LUFT ||
        inhalt.bottom - leer > rahmen.bottom - LUFT ||
        inhalt.left < rahmen.left - LUFT ||
        inhalt.right > rahmen.right + LUFT ||
        knopf.scrollHeight > knopf.clientHeight;
      if (ragt)
        funde.push(
          `„${text.slice(0, 50)}“: Text ${Math.round(inhalt.height)} px in ${Math.round(rahmen.height)} px`,
        );
    }
    return funde;
  });
}

async function stelleAufEnglisch(seite: Page): Promise<void> {
  await seite.evaluate(() => window.localStorage.setItem("svga.sprache", "en"));
  await seite.reload();
  await expect(seite.locator("html")).toHaveAttribute("lang", "en");
}

/** Misst die offene Ansicht in allen Formaten. */
async function messeAlle(seite: Page, ansicht: string): Promise<string[]> {
  const funde: string[] = [];
  for (const format of FORMATE) {
    await seite.setViewportSize(format);
    await seite.waitForTimeout(150);
    for (const f of await ueberstehend(seite))
      funde.push(`${ansicht} ${String(format.width)}×${String(format.height)}: ${f}`);
  }
  await seite.setViewportSize(FORMATE[0]);
  return funde;
}

test.use({ viewport: FORMATE[0], hasTouch: true });

for (const sprache of ["de", "en"])
  for (const schrift of ["100", "150"])
    test(`Text bleibt im Knopf: ${sprache}, Schrift ${schrift} %`, async ({ page }) => {
      test.slow();
      await page.addInitScript((g) => {
        window.localStorage.setItem("svga.schriftgroesse", g);
      }, schrift);
      await starteMitStand(page, STAND);
      if (sprache === "en") await stelleAufEnglisch(page);
      await page.getByTestId("abenteuer-menueknopf").click({ timeout: 40_000 });
      const menue = page.getByTestId("abenteuer-menue");
      await expect(menue).toBeVisible();
      const funde = await messeAlle(page, "Spielmenü");
      await menue.getByTestId("abenteuer-menue-hilfe").click();
      funde.push(...(await messeAlle(page, "Hilfe")));
      await menue.getByTestId("abenteuer-menue-zurueck").click();
      await menue.getByTestId("abenteuer-menue-einstellungen").click();
      funde.push(...(await messeAlle(page, "Einstellungen")));
      // Die Rückfrage des ersten Tipps steht im selben Knopf.
      await menue.getByTestId("abenteuer-paket-loeschen").click();
      funde.push(...(await messeAlle(page, "Einstellungen mit Rückfrage")));
      await menue.getByTestId("abenteuer-menue-zurueck").click();
      await page.getByTestId("abenteuer-zum-hauptmenue").click();
      await expect(page.getByTestId("abenteuer-hauptmenue")).toBeVisible();
      funde.push(...(await messeAlle(page, "Hauptmenü")));
      await page.getByTestId("abenteuer-ladeliste-knopf").click();
      await page.getByTestId("abenteuer-platz-loeschen").first().click();
      funde.push(...(await messeAlle(page, "Ladeliste")));
      expect(funde).toEqual([]);
    });

/** Ansichten der Einstellungen in der App; geöffnet auf Deutsch, danach auch auf Englisch gemessen. */
const APPSEITEN = ["", "Bots und Wertung", "Deine Daten", "Über die App"] as const;

for (const name of APPSEITEN)
  for (const schrift of ["100", "150"])
    test(`Text bleibt im Knopf: ${name || "Einstellungen"} der App, Schrift ${schrift} %`, async ({
      page,
    }) => {
      await page.addInitScript((g) => {
        window.localStorage.setItem("svga.schriftgroesse", g);
      }, schrift);
      await starteImBrowser(page, { weitermachen: true });
      if (name === "") await oeffneEinstellungen(page);
      else await oeffneEinstellungsseite(page, name);
      const funde = await messeAlle(page, "de");
      // Die App öffnet nach dem Neuladen denselben Bildschirm wieder.
      await stelleAufEnglisch(page);
      await page.waitForTimeout(500);
      funde.push(...(await messeAlle(page, "en")));
      expect(funde).toEqual([]);
    });
