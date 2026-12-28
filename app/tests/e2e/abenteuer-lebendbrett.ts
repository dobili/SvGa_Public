/**
 * Gemeinsames der Oberflächentests zum Lebendschach auf der Lichtung (abenteuer-lebendschach.spec.ts,
 * abenteuer-lebendschachrand.spec.ts): Stand kurz nach `beginneLebendschach`, Prüfhaken, Gehen mit
 * gehaltener Taste und Weitertippen bis zu einer Ansage.
 */
import { expect, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND } from "./abenteuer-affe";

export interface Probe {
  readonly halbzug: number;
  readonly held: { readonly x: number; readonly y: number };
  /** Punkt des Helden in Kartenpixeln (Kachel 16). */
  readonly px: { readonly x: number; readonly y: number };
}

/** Felder auf der Karte (a1 = 9,95; h8 = 16,88): Der Held ist der schwarze König auf g8. */
export const G8 = { x: 15, y: 88 };
export const G7 = { x: 15, y: 89 };
export const H7 = { x: 16, y: 89 };
export const FRIST_MS = 15_000;

export const STAND = {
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

export const probe = (seite: Page) =>
  seite.evaluate(() => (globalThis as { __lebendschach?: () => Probe }).__lebendschach?.() ?? null);

/** Hält eine Taste, bis der Held auf dem Feld steht (Reihe oder Linie erreicht). */
export async function geheBis(seite: Page, taste: string, ziel: { x?: number; y?: number }) {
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
export async function weiterBis(seite: Page, text: string) {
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
export async function schliesseDialog(seite: Page) {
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
