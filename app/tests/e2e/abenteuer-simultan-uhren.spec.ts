/**
 * Benefiz-Simultan in Port Delacroix mit drei Uhren (Idee des Autors, 25.12.2026): Brett 1 hat 15
 * Minuten, Brett 2 acht, Brett 3 drei, weil die anderen Uhren laufen, während man am ersten Brett
 * steht. Es zählt nach dem ersten Durchgang als gespielt, auch wenn alle drei Bretter verloren sind.
 * Mit SIMULTAN_FOTOS=ORDNER legt der Test Fotos dorthin (nur lokal, nie ins Repository).
 */
import { join } from "node:path";
import { Chess } from "chessops/chess";
import { parseFen } from "chessops/fen";
import { makeSquare } from "chessops/util";
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { liesPartieImBrowser, tippeZug } from "./abenteuer-zugwahl";

const FOTOS = process.env.SIMULTAN_FOTOS;
const STAND = {
  ...GRUNDSTAND,
  handlung: { akt: 3, szene: "akt3", liga: null, durchlauf: 1 },
  besuchteOrte: ["mapleFalls", "portDelacroix"],
  spieluhr: 12 * 24 * 60 + 11 * 60,
  position: { karte: "portDelacroix.turnhalle", x: 16, y: 4, richtung: "rechts" },
  dialogvariablen: {
    ...GRUNDSTAND.dialogvariablen,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
    tiefpunktGesehen: true,
    ambroseSprichtWieder: true,
    versoehnungGesehen: true,
    brettersammelnBegonnen: true,
    bretterGesammelt: 4,
    bretterTurnhalleGesehen: true,
    leimAuftrag: true,
    simultanAngeboten: true,
    portDelacroixSimultanVersucht: true,
  },
};
/** Uhr je Brett beim Beginn; sie läuft erst nach dem ersten Zug. */
const BRETTER = ["15:00", "8:00", "3:00"];
/** Die Uhr des Lesers; wiederholte Duelle sind manchmal gespiegelt, dann spielt er Schwarz. */
const EIGENE_UHR = ".abenteuer-huelle-uhr:not(.abenteuer-huelle-uhr-gegner)";
/** An diesem Brett läuft die Zeit ab, an den anderen gibt der Leser auf. */
const BRETT_MIT_ZEITABLAUF = "8:00";
const ZEITSPRUNG_MS = 9 * 60 * 1000;

/** Macht einen beliebigen gültigen Zug und lässt danach die Bedenkzeit verstreichen. */
async function lasseZeitAblaufen(seite: Page): Promise<void> {
  const partie = await seite.evaluate(liesPartieImBrowser);
  if (!partie) throw new Error("Keine laufende Partie gespeichert");
  const stellung = Chess.fromSetup(parseFen(partie.startFen).unwrap()).unwrap();
  for (const [von, ziele] of stellung.allDests()) {
    const nach = ziele.first();
    if (nach === undefined || stellung.board.get(von)?.role === "pawn") continue;
    await tippeZug(seite, makeSquare(von) + makeSquare(nach));
    break;
  }
  // Erst die Antwort des Gegners abwarten: Sonst träfe der Zeitsprung seine Uhr statt der eigenen.
  await expect
    .poll(async () => (await seite.evaluate(liesPartieImBrowser))?.zuege.length, {
      timeout: 60_000,
    })
    .toBe(2);
  const eigene = seite.locator(EIGENE_UHR);
  await expect(eigene).toHaveAttribute("data-laeuft", "true", { timeout: 30_000 });
  await seite.evaluate((sprung) => {
    const jetzt = Date.now.bind(Date);
    Date.now = () => jetzt() + sprung;
  }, ZEITSPRUNG_MS);
}

/** Gibt auf und bestätigt es. */
async function gibAuf(seite: Page): Promise<void> {
  await seite.getByTestId("abenteuer-partie-aufgeben").click();
  await seite.getByRole("button", { name: "Ja, aufgeben" }).click();
}

/** Miss Odile nach einer freiwilligen Runde ohne Punkt. */
const KORB_LEER = "Heute gehört der Applaus den Kindern";

/** Klickt durch das Gespräch bis zur Wahl mit diesem Text und nimmt sie. */
async function waehle(seite: Page, text: string): Promise<void> {
  const wahl = seite.locator(".abenteuer-dialog-wahlen button", { hasText: text });
  for (let i = 0; i < 60 && !(await wahl.isVisible()); i++) {
    const weiter = seite.locator(".abenteuer-dialog-weiter");
    if (await weiter.isVisible()) await weiter.click().catch(() => undefined);
    await seite.waitForTimeout(150);
  }
  await wahl.click();
}

test.setTimeout(150_000);
test.use({ viewport: { width: 390, height: 844 } });

/** Spielt die drei Bretter: zweimal aufgeben, einmal läuft die Zeit ab. */
async function verliereAlleBretter(page: Page): Promise<void> {
  for (const [i, zeit] of BRETTER.entries()) {
    const uhr = page.locator(EIGENE_UHR).getByRole("timer");
    await expect(uhr).toHaveText(zeit, { timeout: 30_000 });
    if (FOTOS) await page.screenshot({ path: join(FOTOS, `simultan-${i + 1}.png`) });
    if (zeit === BRETT_MIT_ZEITABLAUF) await lasseZeitAblaufen(page);
    else await gibAuf(page);
    await page.getByTestId("partie-zurueck-zur-stadt").click();
    await page.getByTestId("abenteuer-ergebnis").getByRole("button").last().click();
  }
}

/** Klickt durch das Gespräch, bis eine Zeile diesen Text enthält. */
async function lieseBis(seite: Page, text: string): Promise<void> {
  const dialog = seite.getByTestId("abenteuer-dialog");
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 60 && !(await dialog.textContent())?.includes(text); i++) {
    const weiter = seite.locator(".abenteuer-dialog-weiter");
    if (await weiter.isVisible()) await weiter.click().catch(() => undefined);
    await seite.waitForTimeout(150);
  }
  await expect(dialog).toContainText(text);
}

test("Drei Bretter mit 15, 8 und 3 Minuten; alles verloren zählt als gespielt", async ({
  page,
}) => {
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 30_000 });
  await waehle(page, "Noch eine Runde");
  await waehle(page, "Das Simultan spielen");
  await verliereAlleBretter(page);
  await lieseBis(page, "Die Kinder haben gewonnen und jubeln");
  await lieseBis(page, "Remy bleibt am dritten Brett sitzen");
});

test("Noch eine Runde für den Korb ist freiwillig, danach sagt Miss Odile, was dazukam", async ({
  page,
}) => {
  const fertig = { portDelacroixSimultanBestanden: true, simultanGedankt: true };
  const dialogvariablen = { ...STAND.dialogvariablen, ...fertig, portDelacroixSimultanPunkte: 2 };
  await starteMitStand(page, { ...STAND, dialogvariablen });
  await page.getByTestId("abenteuer-aktion").click({ timeout: 30_000 });
  await waehle(page, "Noch eine Runde für den Korb?");
  await lieseBis(page, "Die Uhren stehen wieder auf Anfang");
  await waehle(page, "Das Simultan spielen");
  await verliereAlleBretter(page);
  await lieseBis(page, KORB_LEER);
});
