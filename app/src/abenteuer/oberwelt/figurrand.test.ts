/**
 * Tests zum Rand über dem Kopf der Figurenbögen (skripte/figurrand.mjs, Befund des Autors 14.12.2026:
 * Haar und Mütze oben gerade abgeschnitten). Einheitstests mit erzeugten Rahmen; mit dem privaten Paket
 * (ABENTEUER_PRIVAT) dazu der Dauertest: In keinem Figurenbogen liegt in der obersten Zeile eines
 * Rahmens ein deckendes Pixel (sonst wäre die Figur dort abgeschnitten).
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  baueFigurenbogenMitStandbildern,
  laufrahmen,
  RAHMEN,
  zeilenVon,
} from "../../../skripte/figurenbogen.mjs";
import { mitRand, obereZeileBelegt, obersteZeile } from "../../../skripte/figurrand.mjs";

/** Kanäle je Pixel (RGBA). */
const KANAELE = 4;

/** Ein Rahmen 32 × zeilen mit einem deckenden Pixel je Zeile von `oben` bis `unten`. */
function rahmen(zeilen: number, oben: number, unten: number): Buffer {
  const puffer = Buffer.alloc(RAHMEN * zeilen * KANAELE);
  for (let y = oben; y <= unten; y++) puffer[(y * RAHMEN + RAHMEN / 2) * KANAELE + 3] = 255;
  return puffer;
}

describe("Rand über dem Kopf", () => {
  it("mitRand erhöht die Leinwand um den Rand, 0 lässt sie", () => {
    expect(mitRand({ breite: 32, hoehe: 32 }, 2)).toEqual({ breite: 32, hoehe: 34, oben: 2 });
    expect(mitRand({ breite: 24, hoehe: 32 }, 0)).toEqual({ breite: 24, hoehe: 32, oben: 0 });
  });

  it("obersteZeile findet die erste deckende Zeile, leer gibt die Höhe", () => {
    expect(obersteZeile(rahmen(32, 3, 30))).toBe(3);
    expect(obersteZeile(Buffer.alloc(RAHMEN * 32 * KANAELE))).toBe(32);
  });

  it("obereZeileBelegt findet einen Rahmen, der oben anstößt", () => {
    // Bogen aus zwei Reihen mit je einem Rahmen 32 × 32.
    const frei = Buffer.concat([rahmen(32, 1, 30), rahmen(32, 2, 30)]);
    const belegt = Buffer.concat([rahmen(32, 1, 30), rahmen(32, 0, 30)]);
    expect(obereZeileBelegt(frei, RAHMEN, 32, 2)).toBe(false);
    expect(obereZeileBelegt(belegt, RAHMEN, 32, 2)).toBe(true);
  });

  it("laufrahmen mit Rand holt die Zeilen über dem 32er-Ausschnitt dazu, die Füße bleiben", () => {
    // 48er-Laufbild: Figur von Zeile 7 bis 39; der 32er-Ausschnitt (Zeilen 8 bis 39) schneidet Zeile 7 ab.
    const pixel = Buffer.alloc(48 * 48 * KANAELE);
    for (let y = 7; y <= 39; y++) pixel[(y * 48 + 24) * KANAELE + 3] = 255;
    const bild = { pixel, breite: 48, hoehe: 48 };
    const ohne = laufrahmen(bild, 32, 32);
    const mit = laufrahmen(bild, 32, 33, 1);
    expect(obersteZeile(ohne)).toBe(0);
    expect(zeilenVon(mit)).toBe(33);
    expect(obersteZeile(mit)).toBe(0);
    // Die Füße stehen in beiden Rahmen gleich weit über dem unteren Rand.
    const untersteVon = (r: Buffer) => {
      for (let y = zeilenVon(r) - 1; y >= 0; y--)
        if (r[(y * RAHMEN + RAHMEN / 2) * KANAELE + 3]) return zeilenVon(r) - y;
      return 0;
    };
    expect(untersteVon(mit)).toBe(untersteVon(ohne));
  });

  const privat = process.env.ABENTEUER_PRIVAT ?? "";
  const figuren = join(privat, "figuren-neu");
  it.skipIf(!privat || !existsSync(figuren))(
    "kein Figurenbogen im Paket hat deckende Pixel in der obersten Rahmenzeile",
    async () => {
      const abgeschnitten: string[] = [];
      for (const name of readdirSync(figuren)) {
        const bogen = await baueFigurenbogenMitStandbildern(join(figuren, name));
        if (!bogen) continue;
        const { data, info } = await sharp(bogen.bild)
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        const reihen = info.height / bogen.rahmenhoehe;
        for (let reihe = 0; reihe < reihen; reihe++) {
          const y = reihe * bogen.rahmenhoehe;
          for (let x = 0; x < info.width; x++) {
            if ((data[(y * info.width + x) * KANAELE + 3] ?? 0) > 0) {
              abgeschnitten.push(`${name} Reihe ${reihe} Rahmen ${Math.floor(x / RAHMEN)}`);
              break;
            }
          }
        }
      }
      expect(abgeschnitten).toEqual([]);
    },
    120_000,
  );
});
