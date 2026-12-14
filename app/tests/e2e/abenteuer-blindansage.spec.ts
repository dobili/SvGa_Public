/**
 * Zugansagen im Blindschach (Auftrag des Hauptchats 14.12.2026): Im Blindschach sieht man die
 * Figuren nicht, deshalb sagen beide Seiten jeden Zug an („Bauer e4“, „Springer schlägt d5“).
 * Neben dem Brett steht die Liste der letzten drei Ansagen mit Sprecher.
 *
 * Aufbau: Varianten-Tisch in der Raststätte von Crossroads (crossroads-raststaette.ink),
 * Blindschach gelernt, Partie gegen Ambrose. Der Leser zieht einen Bauern zwei Felder; danach
 * steht seine Ansage in der Liste, nach der Antwort des Gegners auch dessen Ansage.
 * Funkschach („gehoer“) teilt dieselbe Liste; die Logik prüft zugansagen.test.ts.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";
import { liesPartieImBrowser } from "./abenteuer-zugwahl";

const STAND = {
  ...GRUNDSTAND,
  handlung: { akt: 4, szene: "akt4.crossroads", liga: null, durchlauf: 1 },
  position: {
    karte: "crossroads.raststaette",
    ...feldDarunter("crossroads-raststaette", "variantenTisch"),
    richtung: "oben",
  },
  besuchteOrte: ["mapleFalls", "cedarCreek", "crossroads"],
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    varianteBlindschachGelernt: true,
    abschiedGesehen: false,
    raststaetteBetreten: true,
    tischPartie: "",
  },
};
const ENGINE_FRIST = 45_000;

/** Startet am Tisch die Blindschachpartie gegen Ambrose. */
async function starteBlindschach(seite: Page): Promise<void> {
  await starteMitStand(seite, STAND);
  await seite.getByTestId("abenteuer-aktion").click();
  const dialog = seite.getByTestId("abenteuer-dialog");
  const los = seite.getByTestId("abenteuer-deck-los");
  const status = seite.getByTestId("partiestatus");
  for (let i = 0; i < 60 && !(await status.isVisible()); i++) {
    const wahl = dialog.getByRole("button", { name: /Blindschach gegen Ambrose/ });
    const weiter = dialog.getByRole("button", { name: "Weiter" });
    if (await los.isVisible()) await los.click();
    else if (await wahl.isVisible()) await wahl.click();
    else if (await weiter.isVisible()) await weiter.click();
    else await seite.waitForTimeout(200);
  }
  await expect(status).toBeVisible({ timeout: ENGINE_FRIST });
}

test("Blindschach: beide Seiten sagen ihre Züge an", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Partie mit Engine nur in Chromium");
  test.slow();
  await starteBlindschach(page);
  await expect(page.getByTestId("partiestatus")).toContainText("Du bist am Zug", {
    timeout: ENGINE_FRIST,
  });
  const vorher = (await page.evaluate(liesPartieImBrowser))?.zuege.length ?? 0;
  const weiss = vorher % 2 === 0;
  const liste = page.getByTestId("abenteuer-zugansagen");
  if (!weiss) await expect(liste.locator("li.vom-gegner")).toHaveCount(1);

  const brett = page.locator(".abenteuer-partie-brett");
  const feld = (name: string) => brett.getByRole("button", { name: new RegExp(`^${name}(,|$)`) });
  await feld(weiss ? "e2" : "e7").click();
  await feld(weiss ? "e4" : "e5").click();
  await expect(liste.locator("li.vom-leser").last()).toHaveText(
    `Du: „Bauer ${weiss ? "e4" : "e5"}“`,
  );
  // Die Antwort des Gegners kommt mit Namen und gesprochenem Zug dazu.
  await expect(liste.locator("li.vom-gegner").last()).toHaveText(/^Ambrose: „.+“$/, {
    timeout: ENGINE_FRIST,
  });
  await expect(liste.locator("li")).toHaveCount(weiss ? 2 : 3);
});
