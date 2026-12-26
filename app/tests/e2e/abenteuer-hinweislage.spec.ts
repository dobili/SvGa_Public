/**
 * Kurze Infotexte verdecken den Helden nicht (Wunsch des Autors, 20.11.2026): Der Hinweis zur
 * Steuerung und die Meldung „Deine ersten Münzen“ liegen am Rand fern vom Helden (heldhaelfte.ts,
 * data-held an der Welt) und nicht auf Steuerkreuz, Aktionsknopf oder Symbolknöpfen.
 * Die Lage des Helden auf dem Bildschirm schreibt die Kameraführung in window.__kameraprotokoll
 * (wie abenteuer-kamera.spec.ts), als Anteil des Bildes; das Rechteck darum ist großzügig.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

interface Rechteck {
  readonly links: number;
  readonly oben: number;
  readonly rechts: number;
  readonly unten: number;
}

/** Halbe Breite und Höhe über und unter dem Fußpunkt des Helden, in CSS-Pixeln (Figur ~64 px). */
const HALBE_BREITE = 28;
const UEBER_FUSS = 72;
const UNTER_FUSS = 24;

const FORMATE = [
  { name: "hoch", viewport: { width: 390, height: 844 } },
  { name: "quer", viewport: { width: 844, height: 390 } },
  { name: "schmal quer", viewport: { width: 568, height: 320 } },
];
/**
 * Mitten im Park und am oberen Kartenrand (die Kamera hält dort an, der Held steht oben im Bild):
 * Maple Falls außen (32,3) ist die oberste begehbare Kachel unter der Mauer, zwischen Baum und Zaun.
 * Nicht der Park: Dort reicht die Felsmauer bis Reihe 5, (25,3) war eine Wandkachel.
 */
const LAGEN = [
  { name: "Mitte", position: { karte: "mapleFalls.park", x: 25, y: 14, richtung: "oben" } },
  { name: "oberer Rand", position: { karte: "mapleFalls.aussen", x: 32, y: 3, richtung: "unten" } },
];
const TEXTE = [
  {
    name: "Steuerhinweis",
    testid: "abenteuer-steuerhinweis",
    variablen: { ...EINLEITUNG_GESEHEN, muenzenErklaert: true },
  },
  { name: "Meldung", testid: "abenteuer-meldung", variablen: EINLEITUNG_GESEHEN },
];

function schneiden(a: Rechteck, b: Rechteck): boolean {
  return a.links < b.rechts && b.links < a.rechts && a.oben < b.unten && b.oben < a.unten;
}

/** Das Rechteck um den Helden aus dem letzten Eintrag der Kameraführung. */
async function heldRechteck(seite: Page): Promise<Rechteck> {
  const lage = await seite.evaluate(() => {
    const p = (window as { __kameraprotokoll?: { heldX: number; heldY: number }[] })
      .__kameraprotokoll;
    const letzter = p?.[p.length - 1];
    const bild = document.querySelector(".abenteuer-welt canvas")?.getBoundingClientRect();
    if (!letzter || !bild) return null;
    return { x: bild.x + letzter.heldX * bild.width, y: bild.y + letzter.heldY * bild.height };
  });
  if (!lage) throw new Error("Keine Heldenlage im Protokoll");
  return {
    links: lage.x - HALBE_BREITE,
    rechts: lage.x + HALBE_BREITE,
    oben: lage.y - UEBER_FUSS,
    unten: lage.y + UNTER_FUSS,
  };
}

async function rechteckVon(seite: Page, selektor: string): Promise<Rechteck[]> {
  return seite.locator(selektor).evaluateAll((liste) =>
    liste.map((e) => {
      const r = e.getBoundingClientRect();
      return { links: r.left, oben: r.top, rechts: r.right, unten: r.bottom };
    }),
  );
}

for (const format of FORMATE) {
  test.describe(`Hinweislage ${format.name}`, () => {
    test.use({ viewport: format.viewport });
    for (const lage of LAGEN) {
      for (const text of TEXTE) {
        test(`${text.name}, Held ${lage.name}: nicht über dem Helden und der Bedienung`, async ({
          page,
        }) => {
          await page.addInitScript(() => {
            window.localStorage.setItem("svga.safariHinweis", "aus");
            (window as { __kameraprotokoll?: unknown[] }).__kameraprotokoll = [];
            // Die Zeile schließt sich sonst nach 9 s; unter Last kam die Messung zu spät.
            (window as { __steuerhinweisDauerMs?: number }).__steuerhinweisDauerMs = 600_000;
          });
          await starteMitStand(page, {
            ...GRUNDSTAND,
            // Alle Knöpfe der Reihe oben links, auch das Rad (N70, 25.12.2026). Es erscheint nur mit dem
            // privaten Paket, ohne dieses prüft der Test die kürzere Reihe.
            gegenstaende: [...GRUNDSTAND.gegenstaende, "fahrrad"],
            position: lage.position,
            dialogvariablen: text.variablen,
          });
          const zeile = page.getByTestId(text.testid);
          await expect(zeile).toBeVisible({ timeout: 20000 });
          // Die Kamera ist angekommen, die Lage der Zeile folgt data-held.
          await page.waitForTimeout(800);
          const box = await zeile.boundingBox();
          if (!box) throw new Error("Zeile ohne Lage");
          const r = {
            links: box.x,
            oben: box.y,
            rechts: box.x + box.width,
            unten: box.y + box.height,
          };
          expect(schneiden(r, await heldRechteck(page)), "Text über dem Helden").toBe(false);
          const bedienung = await rechteckVon(
            page,
            ".abenteuer-steuerkreuz, .abenteuer-aktion, .abenteuer-tagebuchknopf, .abenteuer-menueknopf, .abenteuer-sonnenstand-knopf",
          );
          const fotos = process.env.HINWEIS_FOTOS;
          const datei = `${format.name}-${lage.name}-${text.name}`.replaceAll(" ", "-");
          if (fotos) await page.screenshot({ path: `${fotos}/${datei}.png` });
          for (const b of bedienung) expect(schneiden(r, b), "Text über der Bedienung").toBe(false);
        });
      }
    }
  });
}

/**
 * Erste halbe Stunde (26.12.2026): „Leg den Daumen auf den Joystick“ blitzte vor der Einleitung auf und
 * verschwand wieder, weil gleich das erste Gespräch begann. Der Hinweis wartet jetzt eine Sekunde
 * freie Welt ab. Gemessen wird im Browser: vom ersten Bild mit Joystick bis zum Hinweis.
 */
const WARTE_MINDESTENS_MS = 900;

test("In freier Welt kommt der Steuerhinweis, aber erst nach einer Sekunde", async ({ page }) => {
  await page.addInitScript(() => {
    const zeiten: { frei?: number; hinweis?: number } = {};
    (window as { __hinweiszeiten?: typeof zeiten }).__hinweiszeiten = zeiten;
    new MutationObserver(() => {
      const da = (auswahl: string) => document.querySelector(auswahl) !== null;
      if (da(".abenteuer-steuerkreuz")) zeiten.frei ??= performance.now();
      if (da("[data-testid='abenteuer-steuerhinweis']")) zeiten.hinweis ??= performance.now();
    }).observe(document, { childList: true, subtree: true });
  });
  const park = { karte: "mapleFalls.park", x: 25, y: 14, richtung: "oben" };
  const variablen = { ...EINLEITUNG_GESEHEN, muenzenErklaert: true };
  await starteMitStand(page, { ...GRUNDSTAND, position: park, dialogvariablen: variablen });
  const zeiten = () =>
    page.evaluate(
      () => (window as { __hinweiszeiten?: { frei?: number; hinweis?: number } }).__hinweiszeiten,
    );
  await expect.poll(async () => (await zeiten())?.hinweis, { timeout: 20_000 }).toBeDefined();
  const { frei = 0, hinweis = 0 } = (await zeiten()) ?? {};
  expect(frei).toBeGreaterThan(0);
  expect(hinweis - frei).toBeGreaterThan(WARTE_MINDESTENS_MS);
});
