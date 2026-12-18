/**
 * Lebendschach auf der Lichtung (Befund 14 des Autors, 14.12.2026): Auf dem Rasenbrett der Karte
 * weg-crossroads-pinewood-riesenbaeume wird eine feste Partie nachgespielt (lebendschach.json).
 * Der Held ist eine Figur und geht nach Ansage auf sein Zielfeld; die anderen ziehen von selbst.
 *
 * Geprüft wird wie ein Spieler mit gehaltenen Tasten: Ansage mit Namen des Feldherrn, falsches Feld
 * → freundliche Korrektur, Held wieder auf seinem Feld, dann das richtige Feld → der Gegner zieht,
 * und nach dem Neuladen geht es am selben Zug weiter. Stand wie nach `beginneLebendschach`.
 * Mit QUER_FOTOS=ORDNER entstehen Fotos (Beginn, Korrektur, dritter Zug; abenteuer-quer.ts).
 * Partie von S2: Lasker gegen Thomas, London 1912 (Königsjagd), der Held ist der schwarze König.
 * Dialoge zwischen den Zügen (oder die Meldung, dass ein Knoten noch fehlt) klickt der Test weiter.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { foto } from "./abenteuer-quer";

interface Probe {
  readonly halbzug: number;
  readonly held: { readonly x: number; readonly y: number };
}

/** Felder auf der Karte (a1 = 9,95; h8 = 16,88): Der Held ist der schwarze König auf g8. */
const G8 = { x: 15, y: 88 };
const G7 = { x: 15, y: 89 };
const H7 = { x: 16, y: 89 };
const FRIST_MS = 15_000;

const STAND = {
  ...GRUNDSTAND,
  handlung: { akt: 4, szene: "akt4.crossroads", liga: null, durchlauf: 1 },
  position: { karte: "wegCrossroadsPinewood.riesenbaeume", x: 18, y: 92, richtung: "links" },
  besuchteOrte: ["mapleFalls", "cedarCreek", "crossroads"],
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    lebendschachGesehen: true,
    lebendschachLaeuft: "lichtung",
    lebendschachHalbzug: 0,
  },
};

const probe = (seite: Page) =>
  seite.evaluate(() => (globalThis as { __lebendschach?: () => Probe }).__lebendschach?.() ?? null);

/** Hält eine Taste, bis der Held auf dem Feld steht (Reihe oder Linie erreicht). */
async function geheBis(seite: Page, taste: string, ziel: { x?: number; y?: number }) {
  await seite.keyboard.down(taste);
  await expect
    .poll(
      async () => {
        const held = (await probe(seite))?.held;
        return held !== undefined && (ziel.x ?? held.x) === held.x && (ziel.y ?? held.y) === held.y;
      },
      { timeout: FRIST_MS, intervals: [30] },
    )
    .toBe(true);
  await seite.keyboard.up(taste);
}

/**
 * Tippt „Weiter“ (Meldungen wie die ersten Münzen, Dialoge zwischen den Zügen, Korrektur), bis die
 * Ansage den Text zeigt: Solange ein Fenster offen ist, wartet die Aufführung.
 */
async function weiterBis(seite: Page, text: string) {
  const ansage = seite.getByTestId("abenteuer-lebendschach");
  for (let i = 0; i < 80; i++) {
    if (((await ansage.textContent({ timeout: 100 }).catch(() => null)) ?? "").includes(text))
      return;
    const weiter = seite.getByRole("button", { name: "Weiter" });
    if (await weiter.isVisible()) await weiter.click().catch(() => undefined);
    else await seite.waitForTimeout(300);
  }
  await expect(ansage).toContainText(text);
}

/**
 * Schließt den Dialog, der mit einer Ansage aufgeht (Ezras Korrektur „Falsches Feld, Majestät“,
 * lebendschach.json `falsch`): Er öffnet im selben Takt wie der Hinweis in der Ansage, weiterBis
 * kehrt also schon mit offenem Dialog zurück. Solange er offen ist, läuft der Held nicht.
 */
async function schliesseDialog(seite: Page) {
  const dialog = seite.getByTestId("abenteuer-dialog");
  await expect(dialog).toBeVisible({ timeout: FRIST_MS });
  for (let i = 0; i < 20 && (await dialog.isVisible()); i++) {
    await dialog
      .getByRole("button", { name: "Weiter" })
      .click({ timeout: 2000 })
      .catch(() => undefined);
  }
  await expect(dialog).toHaveCount(0);
}

test("Lebendschach: Ansage, Korrektur auf falschem Feld, Zug, Neuladen", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Laufen mit gehaltener Taste nur in Chromium");
  test.slow();
  await starteMitStand(page, STAND);
  const ansage = page.getByTestId("abenteuer-lebendschach");
  // Erst zieht Weiß von selbst, dann ist der Held dran.
  await weiterBis(page, "Ezra: „König schlägt h7“");
  await expect(ansage).toContainText("Das bist du");
  expect((await probe(page))?.held).toEqual(G8);
  await foto(page, "lebendschach-beginn", "hoch");

  // Falsches Feld g7: stehen bleiben → Korrektur, zurück auf g8.
  await geheBis(page, "ArrowDown", G7);
  await weiterBis(page, "Du stehst auf g7");
  await schliesseDialog(page);
  await expect.poll(async () => (await probe(page))?.held, { timeout: FRIST_MS }).toEqual(G8);
  await foto(page, "lebendschach-falsch", "hoch");

  // Richtig: h7 (über h8). Danach zieht Weiß „Sxf6+“, dann wieder der Held.
  await geheBis(page, "ArrowRight", { x: H7.x });
  await geheBis(page, "ArrowDown", { y: H7.y });
  await weiterBis(page, "Ezra: „König h6“");
  expect((await probe(page))?.halbzug).toBe(3);
  await foto(page, "lebendschach-zug4", "hoch");

  // Neuladen: Es geht am selben Zug weiter.
  await page.reload();
  await weiterBis(page, "König h6");
  expect(await probe(page)).toMatchObject({ halbzug: 3, held: H7 });
});
