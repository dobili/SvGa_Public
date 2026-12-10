/**
 * Vorauszug (Premove) in einer Blitzpartie des Abenteuers (anbindung/useVorauszug.ts, Bullies
 * 10.12.2026): Während der Gegner am Zug ist, tippt der Leser einen eigenen Zug; der blaue Pfeil
 * zeigt ihn, und nach dem Gegenzug wird er ohne weiteren Tipp gespielt.
 * Aufbau: Clubkampf gegen Coach Delgado in Maple Falls (Zeitwahl wie abenteuer-zeithinweis.spec.ts),
 * Blitz. Weiß: 1.e4 und Vorauszug Sg1–f3; Schwarz: …e5 und Vorauszug Sg8–f6 (beide nach jedem
 * ersten Gegenzug legal).
 */
import { expect, test } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";
import { liesPartieImBrowser, tippeZug } from "./abenteuer-zugwahl";

const STAND = {
  ...GRUNDSTAND,
  position: {
    karte: "mapleFalls.clubraum",
    ...feldDarunter("maple-falls-clubraum", "coachDelgado"),
    richtung: "oben",
  },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    clubBeigetreten: true,
    reiheSamBestanden: true,
    reiheJunoBestanden: true,
    nadelCedarCreek: 1,
  },
};
const ENGINE_FRIST = 45_000;
const AM_ZUG = "Du bist am Zug.";

test("Vorauszug im Blitz: Pfeil, dann nach dem Gegenzug von selbst gespielt", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Partie mit Engine, wie die Zeithinweise nur in Chromium");
  test.slow();
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-aktion").click();
  const deckwahl = page.getByTestId("abenteuer-deckwahl");
  for (let i = 0; i < 40 && !(await deckwahl.isVisible()); i++) {
    const weiter = page.locator(".abenteuer-dialog-weiter");
    const wahl = page.locator(".abenteuer-dialog-wahlen button").first();
    if (await wahl.isVisible()) await wahl.click();
    else if (await weiter.isVisible()) await weiter.click();
    else await page.waitForTimeout(100);
  }
  await page.getByTestId("abenteuer-zeit-blitz").click();
  await page.getByTestId("abenteuer-deck-los").click();
  const status = page.getByTestId("partiestatus");
  await expect(status).toHaveText(AM_ZUG, { timeout: ENGINE_FRIST });
  const anfang = await page.evaluate(liesPartieImBrowser);
  const weiss = (anfang?.zuege.length ?? 0) === 0;
  await tippeZug(page, weiss ? "e2e4" : "e7e5");
  await expect(status).not.toHaveText(AM_ZUG);
  const vorauszug = weiss ? "g1f3" : "g8f6";
  const vorher = (await page.evaluate(liesPartieImBrowser))?.zuege.length ?? 0;
  await tippeZug(page, vorauszug);
  // Kam der Gegenzug schon vor dem Tipp, war es ein gewöhnlicher Zug; sonst steht der Pfeil.
  const nachTipp = (await page.evaluate(liesPartieImBrowser))?.zuege.length ?? 0;
  // Der Gegenzug kann gleich danach kommen; dann ist der Vorzug schon gespielt und der Pfeil weg.
  const zielzug = weiss ? "Nf3" : "Nf6";
  if (nachTipp === vorher) {
    const pfeil = page.locator(`[data-pfeil="${vorauszug}"][data-farbe="blau"]`);
    const gespielt = async () =>
      (await page.evaluate(liesPartieImBrowser))?.zuege.includes(zielzug) ?? false;
    await expect.poll(async () => (await pfeil.isVisible()) || (await gespielt())).toBe(true);
  }
  await expect
    .poll(async () => (await page.evaluate(liesPartieImBrowser))?.zuege, {
      timeout: ENGINE_FRIST,
    })
    .toContain(zielzug);
});
