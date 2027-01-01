/**
 * Lebendschach mit Begleitern und Joystick (Wunsch des Autors, 28.12.2026): Juno und Mama warten
 * neben dem Brett statt zwischen den Figuren, auch über die Gespräche zwischen den Zügen hinweg,
 * und kommen am Ende zurück; der Held geht auf dem Brett langsamer, steht nach dem Loslassen auf
 * der Feldmitte und bleibt auf seinem Zielfeld stehen, auch wenn der Daumen zu lange drückt.
 * Befund 32 des Autors (1.1.2027): Alle Figuren stehen mit den Füßen mitten im Feld, auch nach jedem
 * Zug, und ein Tipp auf das Zielfeld führt den Helden hin; sein Zug gilt erst, wenn er dort steht.
 * Mit QUER_FOTOS=ORDNER entstehen Fotos (abenteuer-quer.ts).
 */
import { expect, test, type Page } from "@playwright/test";
import { starteMitStand } from "./abenteuer-affe";
import {
  alleMittig,
  FRIST_MS,
  H7,
  probe,
  schliesseDialog,
  STAND,
  tippeFeld,
  weiterBis,
} from "./abenteuer-lebendbrett";
import { foto } from "./abenteuer-quer";

const MIT_BEGLEITERN = {
  ...STAND,
  dialogvariablen: {
    ...STAND.dialogvariablen,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    begleiter: "juno,mutter",
  },
};
/** Voller Ausschlag schräg (Rennen), je Achse, und Kachel in Kartenpixeln. */
const SCHRAEG_PX = 38;
const KACHEL = 16;
/** So weit über der Feldmitte liegt der Punkt des Helden, wenn seine Füße auf ihr stehen. */
const FUSS = 6;
/** h6: das zweite Zielfeld des Königs. */
const H6 = { x: 16, y: 90 };
/** Normales Gehen (szene.ts, TEMPO) in Kartenpixeln je Sekunde; Rennen ist 1,8-mal so schnell. */
const GEHTEMPO = 56;

interface Feld {
  readonly x: number;
  readonly y: number;
}

/** Wo die Begleiter stehen: Name → Feld (gefolgeschicht.ts, data-gefolge). */
async function gefolge(seite: Page): Promise<Record<string, Feld>> {
  const text = await seite.locator(".abenteuer-welt canvas").getAttribute("data-gefolge");
  return Object.fromEntries(
    (text ?? "")
      .split(";")
      .filter(Boolean)
      .map((t) => {
        const [name = "", ort = ""] = t.split("@");
        const [x = 0, y = 0] = ort.split(",").map(Number);
        return [name, { x, y }];
      }),
  );
}
const aufBrett = (f: Feld) => f.x >= 9 && f.x <= 16 && f.y >= 88 && f.y <= 95;

/** Joystick aus der Mitte ziehen und halten; die Rückgabe lässt los. */
async function halte(seite: Page, dx: number, dy: number): Promise<() => Promise<void>> {
  const box = await seite.getByTestId("abenteuer-joystick").boundingBox();
  if (!box) throw new Error("Joystick ohne Lage");
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await seite.mouse.move(x, y);
  await seite.mouse.down();
  await seite.mouse.move(x + dx, y + dy, { steps: 3 });
  return () => seite.mouse.up();
}
const bisFeld = (seite: Page, erreicht: (f: Feld) => boolean) =>
  expect
    .poll(async () => erreicht((await probe(seite))?.held ?? { x: 0, y: 0 }), {
      timeout: FRIST_MS,
      intervals: [30],
    })
    .toBe(true);

for (const [name, viewport] of [
  ["hoch", { width: 390, height: 844 }],
  ["quer", { width: 844, height: 390 }],
] as const) {
  test.describe(`Lebendschach am Rand, ${name}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test("Begleiter warten neben dem Brett, der Held trifft sein Feld", async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== "chromium", "Prüft Zeiten der Bewegung, nur in Chromium");
      test.slow();
      await starteMitStand(page, MIT_BEGLEITERN);
      await weiterBis(page, "Ezra: „König schlägt h7“");
      const warten = async () => Object.values(await gefolge(page));
      await expect.poll(async () => (await warten()).some(aufBrett), { timeout: 8000 }).toBe(false);
      await page.waitForTimeout(1500);
      const plaetze = await gefolge(page);
      expect(Object.keys(plaetze).sort()).toEqual(["juno", "mutter"]);
      for (const f of Object.values(plaetze)) {
        expect(f.x < 9 ? 9 - f.x : f.x - 16).toBeLessThanOrEqual(2);
        expect(f.y === 89 || f.y === 90).toBe(false); // Laufweg der Geschlagenen
      }
      await foto(page, "lebendschach-rand-beginn", name);

      // Von g8 schräg nach h7, voller Ausschlag: trotzdem langsamer als normales Gehen.
      const los = await halte(page, SCHRAEG_PX, SCHRAEG_PX);
      const tempo = await page.evaluate(async () => {
        const lies = () =>
          (
            globalThis as { __lebendschach?: () => { px: { x: number; y: number } } }
          ).__lebendschach?.().px ?? { x: 0, y: 0 };
        const [von, t] = [lies(), performance.now()];
        await new Promise((f) => setTimeout(f, 250));
        const nach = lies();
        return (Math.hypot(nach.x - von.x, nach.y - von.y) * 1000) / (performance.now() - t);
      });
      expect(tempo).toBeGreaterThan(0);
      expect(tempo).toBeLessThan(GEHTEMPO * 0.85);
      // Auf dem Zielfeld drückt der Daumen noch zwei Sekunden weiter: Er bleibt dort stehen.
      await bisFeld(page, (f) => f.x === H7.x && f.y === H7.y);
      await page.waitForTimeout(2000);
      await los();
      await expect
        .poll(async () => (await probe(page))?.px, { timeout: 3000 })
        .toEqual({ x: (H7.x + 0.5) * KACHEL, y: (H7.y + 0.5) * KACHEL - FUSS });
      expect((await probe(page))?.held).toEqual(H7);
      await foto(page, "lebendschach-rand-ziel", name);

      // Gespräche nach dem zweiten und dritten Halbzug: Die Begleiter bleiben, wo sie sind.
      await weiterBis(page, "Ezra: „König h6“");
      const dialog = page.getByTestId("abenteuer-dialog");
      for (let i = 0; i < 40; i++) {
        // Solange gesprochen wird, liegt die Ansage nicht über dem Text.
        if (await dialog.isVisible()) {
          await expect(page.locator(".abenteuer-lebendschach:not([data-ruht])")).toHaveCount(0);
          await dialog
            .getByRole("button", { name: "Weiter" })
            .click({ timeout: 2000 })
            .catch(() => undefined);
        }
        await page.waitForTimeout(100);
      }
      await expect(page.getByTestId("abenteuer-lebendschach")).toBeVisible();
      expect(await gefolge(page)).toEqual(plaetze);
      await foto(page, "lebendschach-rand-koenig-h6", name);
    });

    test("Alle stehen mittig, und ein Tipp auf das Zielfeld führt hin", async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== "chromium", "Prüft Lagen in Kartenpixeln, nur in Chromium");
      test.slow();
      await starteMitStand(page, MIT_BEGLEITERN);
      await weiterBis(page, "Ezra: „König schlägt h7“");
      await alleMittig(page, 27);
      await foto(page, "lebendschach-mitte-beginn", name);

      // Neben das Zielfeld getippt (f7): nichts geschieht.
      const vorher = (await probe(page))?.px;
      await tippeFeld(page, { x: 14, y: 89 });
      await page.waitForTimeout(600);
      expect((await probe(page))?.px).toEqual(vorher);

      // Auf das Zielfeld: Der Zug gilt erst, wenn der König mitten auf h7 steht.
      const beimZug = page.evaluate(
        () =>
          new Promise<{ x: number; y: number } | undefined>((fertig) => {
            const lies = () =>
              (
                globalThis as {
                  __lebendschach?: () => { halbzug: number; px: { x: number; y: number } };
                }
              ).__lebendschach?.();
            const uhr = setInterval(() => {
              const p = lies();
              if (p?.halbzug !== 2) return;
              clearInterval(uhr);
              fertig(p.px);
            }, 10);
          }),
      );
      await tippeFeld(page, H7);
      expect(await beimZug).toEqual({
        x: (H7.x + 0.5) * KACHEL,
        y: (H7.y + 0.5) * KACHEL - FUSS,
      });
      await weiterBis(page, "Ezra: „König h6“");
      await alleMittig(page, 25);
      if (await page.getByTestId("abenteuer-dialog").isVisible()) await schliesseDialog(page);
      await tippeFeld(page, H6);
      await expect.poll(async () => (await probe(page))?.halbzug, { timeout: FRIST_MS }).toBe(4);
      await alleMittig(page, 25);
      await foto(page, "lebendschach-mitte-h6", name);
    });
  });
}

test("Nach dem letzten Zug schließen die Begleiter wieder auf", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Laufen mit gehaltener Taste nur in Chromium");
  test.slow();
  const stand = {
    ...MIT_BEGLEITERN,
    dialogvariablen: { ...MIT_BEGLEITERN.dialogvariablen, lebendschachHalbzug: 7 },
  };
  await starteMitStand(page, stand);
  await weiterBis(page, "Ezra: „König f4“");
  await expect
    .poll(async () => Object.values(await gefolge(page)).some(aufBrett), { timeout: 8000 })
    .toBe(false);
  // g5 (15,91) nach f4 (14,92): schräg nach links unten.
  await page.keyboard.down("ArrowLeft");
  await page.keyboard.down("ArrowDown");
  await expect.poll(() => probe(page), { timeout: FRIST_MS, intervals: [30] }).toBeNull();
  await page.keyboard.up("ArrowLeft");
  await page.keyboard.up("ArrowDown");
  await expect(page.getByTestId("abenteuer-dialog")).toBeVisible({ timeout: FRIST_MS });
  const nah = async () =>
    Object.values(await gefolge(page)).every((f) => Math.hypot(f.x - 14, f.y - 92) <= 3);
  await expect.poll(nah, { timeout: FRIST_MS }).toBe(true);
});
