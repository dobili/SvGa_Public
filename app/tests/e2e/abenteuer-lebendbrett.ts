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
  /** Ausschnitt der Karte, den die Kamera zeigt (Kartenpixel). */
  readonly sicht: { readonly x: number; readonly y: number; readonly width: number };
  /** Fußpunkte aller Figuren auf dem Brett, der Held zuletzt. */
  readonly fuesse: readonly { readonly x: number; readonly y: number }[];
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

const KACHEL = 16;
/** Größte erlaubte Abweichung eines Fußpunkts von der Feldmitte (Befund 32). */
const MITTE_PX = 2;

/** Weitester Abstand eines Fußpunkts von der Mitte seines Felds in Kartenpixeln. */
const schiefstand = (p: Probe | null) =>
  Math.max(
    ...(p?.fuesse ?? [{ x: 0, y: 0 }]).map((f) =>
      Math.hypot((f.x % KACHEL) - KACHEL / 2, (f.y % KACHEL) - KACHEL / 2),
    ),
  );

/** Prüft, dass alle `anzahl` Figuren mit den Füßen mitten in ihrem Feld stehen. */
export async function alleMittig(seite: Page, anzahl: number) {
  await expect
    .poll(async () => schiefstand(await probe(seite)), { timeout: FRIST_MS })
    .toBeLessThanOrEqual(MITTE_PX);
  const felder = (await probe(seite))?.fuesse.map(
    (f) => `${Math.floor(f.x / KACHEL)},${Math.floor(f.y / KACHEL)}`,
  );
  expect(felder).toHaveLength(anzahl);
  expect(new Set(felder).size).toBe(anzahl);
}

/** Tippt auf die Mitte eines Felds der Karte. */
export async function tippeFeld(seite: Page, feld: { x: number; y: number }) {
  const sicht = (await probe(seite))?.sicht;
  const bild = await seite.locator(".abenteuer-welt canvas").boundingBox();
  if (!sicht || !bild) throw new Error("Brett ohne Ausschnitt");
  const m = bild.width / sicht.width;
  const [x, y] = [(feld.x + 0.5) * KACHEL - sicht.x, (feld.y + 0.5) * KACHEL - sicht.y];
  await seite.touchscreen.tap(bild.x + x * m, bild.y + y * m);
}
