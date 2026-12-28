/**
 * Guckloch auf der Grafikkarte (oberwelt/gucklochzeichner.ts, lochschicht.ts): Sitzt das Loch genau um
 * die Figur, auch bei gespiegelten, verkleinerten, gedrehten und beschnittenen Bildern, und bleibt
 * das Bild sonst deckend?
 *
 * Aufbau: Der Test baut die echten Dateien mit Phaser zu einem Skript (esbuild) und zeichnet auf
 * einer leeren Seite ein rotes Bild vor grünem Grund; gemessen werden Bildpunkte. So läuft der
 * Shader auch in WebKit, ohne Spielpaket und ohne die Spielwelt. Ohne WebGL im Browser entfällt er
 * (dann blendet das Spiel das ganze Bild, durchblickschicht.ts); diesen Rückfall prüfen die beiden
 * letzten Tests, einmal am Bild und einmal am ganzen Spiel.
 */
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

const OBERWELT = join(import.meta.dirname, "../../src/abenteuer/oberwelt");
const SKRIPT = `
import Phaser from "phaser";
import { Gucklochzeichner } from "./gucklochzeichner";
import { Lochschicht } from "./lochschicht";
import { richteDurchblickEin } from "./durchblickschicht";
const FAELLE = {
  gerade: {}, gespiegelt: { flip: true }, verkleinert: { massstab: 0.5, groesse: 320 },
  gedreht: { drehung: 90 }, beschnitten: { schnitt: true },
};
window.messe = (name) => new Promise((fertig) => {
  const f = FAELLE[name];
  const groesse = f.groesse ?? 160;
  new Phaser.Game({
    type: Phaser.AUTO, width: 200, height: 200, backgroundColor: "#00ff00", banner: false,
    pixelArt: true, scale: { mode: Phaser.Scale.NONE }, audio: { noAudio: true },
    scene: { create() {
      const g = this.make.graphics({ add: false });
      g.fillStyle(0xff0000).fillRect(0, 0, groesse, groesse).generateTexture("rot", groesse, groesse);
      const bild = this.add.image(100, 100, "rot").setDepth(10).setScale(f.massstab ?? 1);
      bild.setFlipX(!!f.flip).setAngle(f.drehung ?? 0);
      if (f.schnitt) bild.setCrop(0, 0, groesse, 120);
      if (this.game.renderer.type !== Phaser.WEBGL) return fertig(null);
      // Die Kamera steht wie im Spiel verschoben und vergrößert.
      this.cameras.main.setZoom(2).centerOn(80, 80);
      const schicht = new Lochschicht(new Gucklochzeichner(this.game.renderer));
      const r = bild.getBounds();
      const bilder = () => [{ bild, grenzen: { x: r.x, y: r.y, breite: r.width, hoehe: r.height } }];
      const figur = (verdeckt) => [{
        name: "held", rechteck: { x: 53, y: 60, breite: 14, hoehe: 20 }, tiefe: 1, verdeckt }];
      const lies = (dann) => this.game.renderer.snapshot((s) => {
        const c = document.createElement("canvas"); c.width = c.height = 200;
        const x = c.getContext("2d"); x.drawImage(s, 0, 0);
        const gruen = (px, py) => x.getImageData(px, py, 1, 1).data[1];
        // Welt → Leinwand: (Welt − 30) · 2; die Figur steht in der Welt auf (60, 70).
        dann({ mitte: gruen(60, 80), rand: gruen(60, 128), daneben: gruen(160, 80), unten: gruen(140, 190) });
      });
      schicht.schritt(1000, figur(true), bilder);
      this.time.delayedCall(100, () => lies((offen) => {
        schicht.schritt(1000, figur(false), bilder);
        this.time.delayedCall(100, () => lies((zu) => fertig({ offen, zu })));
      }));
    } },
  });
});

// Der Rückfall: dieselbe Szene ohne WebGL, mit dem echten Durchblick des Spiels.
window.messeOhneWebgl = () => new Promise((fertig) => {
  const leinwand = document.body.appendChild(document.createElement("canvas"));
  new Phaser.Game({
    type: Phaser.CANVAS, canvas: leinwand, width: 200, height: 200, backgroundColor: "#00ff00",
    banner: false, audio: { noAudio: true },
    scene: { create() {
      const g = this.make.graphics({ add: false });
      g.fillStyle(0xff0000).fillRect(0, 0, 160, 160).generateTexture("rot", 160, 160);
      g.clear().fillStyle(0x0000ff).fillRect(0, 0, 14, 20).generateTexture("figur", 14, 20);
      const held = this.add.sprite(60, 70, "figur").setDepth(1);
      const merke = richteDurchblickEin(this, held);
      merke({ name: "haus", angabe: {} }, this.add.image(100, 100, "rot").setDepth(10));
      const lies = () => {
        const x = leinwand.getContext("2d");
        const gruen = (px, py) => x.getImageData(px, py, 1, 1).data[1];
        return { nah: gruen(60, 90), fern: gruen(160, 160) };
      };
      this.time.delayedCall(1000, () => {
        const verdeckt = lies();
        held.setPosition(8, 8);
        this.time.delayedCall(1000, () => fertig({ verdeckt, frei: lies() }));
      });
    } },
  });
});
`;

let skript = "";
test.beforeAll(async () => {
  const ergebnis = await build({
    stdin: { contents: SKRIPT, resolveDir: OBERWELT, loader: "ts" },
    bundle: true,
    write: false,
    format: "iife",
    define: { "import.meta.env.BASE_URL": JSON.stringify("/") },
  });
  skript = ergebnis.outputFiles[0]?.text ?? "";
});

interface Messung {
  readonly mitte: number;
  readonly rand: number;
  readonly daneben: number;
  readonly unten: number;
}
type Fenster = Window & {
  messeOhneWebgl: () => Promise<Record<"verdeckt" | "frei", { nah: number; fern: number }>>;
  messe: (name: string) => Promise<{ offen: Messung; zu: Messung } | null>;
};

for (const fall of ["gerade", "gespiegelt", "verkleinert", "gedreht", "beschnitten"]) {
  test(`Loch um die Figur, sonst deckend: ${fall}`, async ({ page }) => {
    const fehler: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") fehler.push(m.text());
    });
    await page.setContent("<!doctype html><body></body>");
    await page.addScriptTag({ content: skript });
    const m = await page.evaluate((f) => (window as unknown as Fenster).messe(f), fall);
    test.skip(m === null, "Browser ohne WebGL");
    // Grün scheint in der Mitte durch (Deckkraft 0,2 → etwa 204), am Rand des Kreises teilweise.
    expect(m?.offen.mitte).toBeGreaterThan(190);
    expect(m?.offen.rand).toBeGreaterThan(60);
    expect(m?.offen.rand).toBeLessThan(180);
    expect(m?.offen.daneben).toBeLessThan(10);
    expect(m?.offen.unten).toBeLessThan(10);
    // Danach ist das Bild wieder ganz da.
    expect(m?.zu.mitte).toBeLessThan(10);
    expect(fehler).toEqual([]);
  });
}

test("ohne WebGL blendet das ganze Bild wie früher und kommt wieder", async ({ page }) => {
  await page.setContent("<!doctype html><body></body>");
  await page.addScriptTag({ content: skript });
  const m = await page.evaluate(() => (window as unknown as Fenster).messeOhneWebgl());
  // Nah bei der Figur und weit weg scheint es gleich stark durch.
  expect(m.verdeckt.nah).toBeGreaterThan(100);
  expect(m.verdeckt.fern).toBe(m.verdeckt.nah);
  expect(m.frei).toEqual({ nah: 0, fern: 0 });
});

test("ohne WebGL startet das Spiel, auch mit dem Helden hinter einem Haus", async ({ page }) => {
  test.slow();
  const fehler: string[] = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  await page.addInitScript(() => {
    const bisher = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "getContext");
    const echt = bisher?.value as (this: HTMLCanvasElement, ...a: unknown[]) => unknown;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (this: HTMLCanvasElement, art: string, ...rest: unknown[]) {
        return art.includes("webgl") ? null : echt.call(this, art, ...rest);
      },
    });
  });
  await starteMitStand(page, {
    ...GRUNDSTAND,
    position: { karte: "mapleFalls.aussen", x: 18, y: 34, richtung: "unten" },
    dialogvariablen: { ...EINLEITUNG_GESEHEN },
  });
  const leinwand = page.locator(".abenteuer-welt canvas");
  await expect(leinwand).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("abenteuer-kachel")).toHaveText("18,34");
  // Genug Zeit für das Blenden; die Leinwand ist wirklich eine ohne WebGL.
  await page.waitForTimeout(1500);
  expect(await leinwand.evaluate((c: HTMLCanvasElement) => c.getContext("2d") !== null)).toBe(true);
  expect(fehler).toEqual([]);
});
