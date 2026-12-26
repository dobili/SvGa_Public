/**
 * Märchenfiguren einsetzen im Brett der Spielhülle (Befund des Autors 13.12.2026, beta 0.3.208,
 * Drachenfest Summit City): Beim Zug einer Figur von der Grundreihe fragt die Hülle „Figur
 * einsetzen?“. Ein Tipp auf „Drache“ (Falke, Bison) muss die Figur auf das frei gewordene Feld
 * stellen, sichtbar auf dem Brett, und die Tasche leeren.
 *
 * Ursache damals: Figur.tsx zeichnete nur Figuren mit Buchpfaden und fragte den Brettstil des
 * Abenteuers erst danach; der Drache stand in der Stellung, aber nicht auf dem Brett.
 * Aufbau: Varianten-Tisch in der Raststätte von Crossroads (crossroads-raststaette.ink), alle
 * Varianten gelernt, Partie gegen Ambrose. Gezählt werden die gezeichneten Figuren im Brett.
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
    varianteDracheGelernt: true,
    varianteFalkeUndBisonGelernt: true,
    abschiedGesehen: false,
    raststaetteBetreten: true,
    tischPartie: "",
  },
};
const ENGINE_FRIST = 45_000;

/** Startet am Tisch die Partie mit der genannten Antwort. */
async function starteAmTisch(seite: Page, antwort: RegExp): Promise<void> {
  await starteMitStand(seite, STAND);
  await seite.getByTestId("abenteuer-aktion").click();
  const dialog = seite.getByTestId("abenteuer-dialog");
  const los = seite.getByTestId("abenteuer-deck-los");
  const status = seite.getByTestId("partiestatus");
  for (let i = 0; i < 60 && !(await status.isVisible()); i++) {
    const wahl = dialog.getByRole("button", { name: antwort });
    const weiter = dialog.getByRole("button", { name: "Weiter" });
    if (await los.isVisible()) await los.click();
    else if (await wahl.isVisible()) await wahl.click();
    else if (await weiter.isVisible()) await weiter.click();
    else await seite.waitForTimeout(200);
  }
  await expect(status).toBeVisible({ timeout: ENGINE_FRIST });
}

/**
 * Zahl der Figuren im Brett der Hülle. Während ein Zug gleitet (ui/brett/Zuganimation.tsx), zeichnet
 * die Ebene `zuganimation` die Figur mehrfach (Spur, geschlagene Figur) und das Zielfeld bleibt
 * leer; deshalb zählt jede gleitende Bewegung als eine Figur. Ohne das zählte „vorher“ mitten im
 * Gleiten des ersten Gegenzugs bis zu drei Figuren zu viel (CI ab 14.12.2026, „Falke“ und „Drache“).
 */
function figurenImBrett(seite: Page): Promise<number> {
  return seite.locator(".abenteuer-partie-brett").evaluate((brett) => {
    const gleitend = brett.querySelectorAll('[data-testid="zuganimation"]').length;
    const stehend = [...brett.querySelectorAll(".brett-figur")].filter(
      (f) => f.closest('[data-testid="zuganimation"]') === null,
    ).length;
    return stehend + gleitend;
  });
}

/** Wartet, bis der Leser am Zug ist; Ausgabe: true, wenn er Weiß spielt. */
async function warteAufEigenenZug(seite: Page): Promise<boolean> {
  await expect(seite.getByTestId("partiestatus")).toContainText("Du bist am Zug", {
    timeout: ENGINE_FRIST,
  });
  const partie = await seite.evaluate(liesPartieImBrowser);
  return (partie?.zuege.length ?? 0) % 2 === 0;
}

/** Zieht den Springer von der Grundreihe und setzt die Märchenfigur `zusatz` ein. */
async function springerMitEinsetzen(seite: Page, weiss: boolean, zusatz: string): Promise<void> {
  const brett = seite.locator(".abenteuer-partie-brett");
  const feld = (name: string) => brett.getByRole("button", { name: new RegExp(`^${name}(,|$)`) });
  const vorher = await figurenImBrett(seite);
  await feld(weiss ? "g1" : "g8").click();
  await feld(weiss ? "f3" : "f6").click();
  const wahl = seite.getByTestId("zusatzwahl");
  await expect(wahl).toBeVisible();
  await wahl.getByTestId(`zusatz-${zusatz}`).click();
  // Die eingesetzte Figur steht zusätzlich auf dem Brett (der Gegner kann gleich auch einsetzen).
  await expect.poll(() => figurenImBrett(seite)).toBeGreaterThan(vorher);
  await expect(seite.getByTestId("abenteuer-tasche")).toContainText(
    zusatz === "d" ? "Deine Tasche: leer" : "Deine Tasche:",
  );
}

for (const fall of [
  { name: "Drache", antwort: /Drachen gegen Ambrose/, zusatz: "d" },
  { name: "Falke", antwort: /Falke und Bison gegen/, zusatz: "h" },
]) {
  test(`Märchenfigur einsetzen: ${fall.name} erscheint auf dem Brett`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Partie mit Engine nur in Chromium");
    test.slow();
    await starteAmTisch(page, fall.antwort);
    const weiss = await warteAufEigenenZug(page);
    await springerMitEinsetzen(page, weiss, fall.zusatz);
  });
}

/**
 * Die Tasche steht die ganze Partie; sie lag bei 360 px Breite dauerhaft über Gesicht und Namen des
 * Gegners (Fund 26.12.2026). Sie berührt weder Kopf noch Brett und steht ganz im Bild.
 */
for (const format of [
  { name: "hoch", viewport: { width: 360, height: 640 } },
  { name: "quer", viewport: { width: 667, height: 375 } },
]) {
  test.describe(`Tasche ${format.name}`, () => {
    test.use({ viewport: format.viewport, hasTouch: true, isMobile: true });

    test("liegt nicht über dem Gegner oder dem Brett", async ({ page, browserName }, info) => {
      test.skip(browserName !== "chromium", "Partie mit Engine nur in Chromium");
      test.slow();
      await page.addInitScript(() => window.localStorage.setItem("svga.safariHinweis", "aus"));
      await starteAmTisch(page, /Drachen gegen Ambrose/);
      await warteAufEigenenZug(page);
      await page.screenshot({ path: info.outputPath(`tasche-${format.name}.png`) });
      const tasche = page.getByTestId("abenteuer-tasche");
      await expect(tasche).toBeInViewport({ ratio: 1 });
      const t = await tasche.boundingBox();
      for (const teil of [".abenteuer-huelle-kopf", ".abenteuer-partie-brett .brett"]) {
        const r = await page.locator(teil).first().boundingBox();
        if (!t || !r) throw new Error(`${teil} ohne Lage`);
        const frei =
          t.x >= r.x + r.width ||
          r.x >= t.x + t.width ||
          t.y >= r.y + r.height ||
          r.y >= t.y + t.height;
        expect(frei, JSON.stringify({ teil, t, r })).toBe(true);
      }
    });
  });
}
