/**
 * Kein Wort bricht mitten durch: alle Fenster des Spiels mit vollem Spielstand (jede Aufgabe, jeder
 * Fund, jede Karte, alle Orte) bei 320 Pixeln und Schrift 150 %, deutsch und englisch (Fund N158,
 * 2.1.2027). Ein neues langes Wort in einem Titel, Namen oder Knopf fällt hier auf; seine
 * Trennstelle kommt in src/abenteuer/texte/wortfugen.ts.
 * Kartennamen zusätzlich bei Schrift 100 % und breiteren Handys: nie gebrochen, nie abgeschnitten.
 */
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { wortbrueche } from "./abenteuer-textlage";

const lies = (name: string) =>
  JSON.parse(
    readFileSync(new URL(`../../../inhalte/abenteuer/${name}.json`, import.meta.url), "utf8"),
  ) as Record<string, { kennung: string; club?: unknown }[]>;
const WANN = "2026-12-28T10:00:00.000Z";
const ORTE = lies("orte").orte ?? [];
const VOLL = {
  ...GRUNDSTAND,
  funde: (lies("funde").funde ?? []).map(({ kennung }) => ({ kennung, gefunden: WANN })),
  karten: (lies("karten").karten ?? []).map(({ kennung }) => ({
    kennung,
    anzahl: 2,
    erhalten: WANN,
  })),
  gegenstaende: [...GRUNDSTAND.gegenstaende, "notizbuch"],
  besuchteOrte: ORTE.map((o) => o.kennung),
  quests: (lies("quests").quests ?? []).map(({ kennung }, i) => ({
    kennung,
    schritt: 0,
    erledigt: i % 2 === 0,
    angenommen: WANN,
    erledigtAm: i % 2 === 0 ? WANN : null,
  })),
  clubs: ORTE.filter((o) => o.club).map(({ kennung }) => ({
    kennung,
    nadel: "gold",
    aufgabenreihe: true,
    versuche: 1,
  })),
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
    staerkeErklaert: true,
    finchKarte: true,
  },
};
const ENG = { width: 320, height: 568 };
const SEITEN = ["aufgaben", "geschichte", "partien", "gegner", "clubs", "sammlung"];

async function starte(page: Page, sprache: string, schrift: string): Promise<void> {
  await page.addInitScript((g) => localStorage.setItem("svga.schriftgroesse", g), schrift);
  await page.setViewportSize(ENG);
  await starteMitStand(page, VOLL, sprache === "en" ? { sprache } : {});
}

/** Lädt die Welt neu: kein Fenster ist mehr offen. */
async function neu(page: Page): Promise<void> {
  await page.reload();
  await expect(page.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 40_000 });
}

for (const sprache of ["de", "en"])
  test(`Kein Wort bricht mitten durch: ${sprache}, Schrift 150 %, 320 px`, async ({ page }) => {
    test.slow();
    await starte(page, sprache, "150");
    const funde: string[] = [];
    const pruefe = async (kennung: string, wo = kennung) => {
      const fenster = page.getByTestId(kennung);
      await expect(fenster, wo).toBeVisible();
      await fenster.evaluate((f) => f.querySelectorAll("details").forEach((d) => (d.open = true)));
      await page.waitForTimeout(300); // Aufgeklapptes und Bretter zeichnen
      funde.push(...(await wortbrueche(fenster)).map((f) => `${wo}: ${f}`));
    };
    const tippe = (kennung: string) => page.getByTestId(kennung).click({ timeout: 40_000 });

    await tippe("abenteuer-tagebuchknopf");
    for (const seite of SEITEN) {
      await tippe(`abenteuer-tagebuch-reiter-${seite}`);
      await pruefe(`abenteuer-tagebuch-seite-${seite}`);
    }
    for (const [knopf, fenster] of [
      ["abenteuer-reisenknopf", "abenteuer-reisen"],
      ["abenteuer-reisebrettknopf", "abenteuer-deckwahl"],
      ["abenteuer-sonnenstand", "abenteuer-warteauswahl"],
      ["abenteuer-menueknopf", "abenteuer-menue"],
    ] as const) {
      await neu(page);
      await tippe(knopf);
      await pruefe(fenster);
    }
    for (const seite of ["einstellungen", "hilfe"]) {
      await tippe(`abenteuer-menue-${seite}`);
      await pruefe("abenteuer-menue", seite);
      await tippe("abenteuer-menue-zurueck");
    }
    await tippe("abenteuer-zum-hauptmenue");
    await pruefe("abenteuer-hauptmenue");
    await tippe("abenteuer-hauptmenue-erfolge");
    await pruefe("abenteuer-erfolgsfenster");
    expect(funde).toEqual([]);
  });

for (const sprache of ["de", "en"])
  for (const schrift of ["100", "150"])
    test(`Kartennamen ganz lesbar: ${sprache}, Schrift ${schrift} %`, async ({ page }) => {
      test.slow();
      await starte(page, sprache, schrift);
      await page.getByTestId("abenteuer-reisebrettknopf").click({ timeout: 40_000 });
      const wahl = page.getByTestId("abenteuer-deckwahl");
      const namen = wahl.locator(".abenteuer-spielkarte-name");
      await expect(namen.first()).toBeVisible();
      for (const [width, height] of [
        [320, 568],
        [360, 740],
        [390, 844],
        [844, 390],
      ] as const) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(200);
        const abgeschnitten = await namen.evaluateAll((alle) => {
          const LUFT = 4; // Unterlängen der letzten Zeile
          return alle
            .filter((e) => e.scrollHeight > e.clientHeight + LUFT)
            .map((e) => `abgeschnitten: ${e.textContent ?? ""}`);
        });
        expect([...abgeschnitten, ...(await wortbrueche(wahl))], `${String(width)} px`).toEqual([]);
      }
    });
