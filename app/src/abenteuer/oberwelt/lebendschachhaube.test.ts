/**
 * Tests zur Überlagerung „Held als schwarzer König“ (skripte/lebendschachhaube.mjs, Wunsch von S4,
 * 14.12.2026): gleicher Rahmenaufbau wie der Heldenbogen, nur Weste und Krone deckend, Füße gleich
 * weit vom unteren Rand. Einheitstests mit einem erzeugten Rahmen; mit dem privaten Paket
 * (ABENTEUER_PRIVAT) dazu der Bau aus den echten Heldenbögen.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { baueFigurenbogenMitStandbildern } from "../../../skripte/figurenbogen.mjs";
import {
  HAUBEN,
  haubenbogen,
  haubenbogenPng,
  istJacke,
  KRONENRAND,
} from "../../../skripte/lebendschachhaube.mjs";

const KANAELE = 4;
const BREITE = 32;
const HOEHE = 32;
const HAUT = [220, 170, 130, 255];
const JACKE = [40, 100, 56, 255];

/** Ein Rahmen mit Kopf (Haut, Zeilen 4 bis 15, Spalten 8 bis 23) und Jacke (Zeilen 16 bis 29). */
function heldenrahmen(): Buffer {
  const puffer = Buffer.alloc(BREITE * HOEHE * KANAELE);
  for (let y = 4; y < 30; y++) {
    for (let x = 8; x < 24; x++) puffer.set(y < 16 ? HAUT : JACKE, (y * BREITE + x) * KANAELE);
  }
  return puffer;
}

/** Alpha eines Pixels der Ausgabe. */
function alpha(aus: { pixel: Buffer; breite: number }, x: number, y: number): number {
  return aus.pixel[(y * aus.breite + x) * KANAELE + 3] ?? 0;
}

describe("Überlagerung schwarzer König", () => {
  it("erkennt die grüne Jacke, nicht Haut oder Durchsichtiges", () => {
    expect(istJacke(40, 100, 56, 255)).toBe(true);
    expect(istJacke(220, 170, 130, 255)).toBe(false);
    expect(istJacke(40, 100, 56, 0)).toBe(false);
  });

  it("Jacke wird Weste, Haut bleibt durchsichtig, Füße bleiben gleich weit vom Rand", () => {
    const aus = haubenbogen(heldenrahmen(), BREITE, HOEHE, HOEHE);
    expect(aus.rahmenhoehe).toBe(HOEHE + KRONENRAND);
    expect(aus.hoehe).toBe(HOEHE + KRONENRAND);
    // Jacke Zeile 29 → in der Überlagerung Zeile 29 + KRONENRAND, deckend und dunkel.
    expect(alpha(aus, 16, 29 + KRONENRAND)).toBe(255);
    expect(aus.pixel[((29 + KRONENRAND) * BREITE + 16) * KANAELE]).toBeLessThan(90);
    // Gesicht (Zeile 12) bleibt frei.
    expect(alpha(aus, 16, 12 + KRONENRAND)).toBe(0);
    // Krone über dem Scheitel (Zeile 4 + KRONENRAND), mittig.
    expect(alpha(aus, 15, 4 + KRONENRAND - 2)).toBe(255);
  });

  it("leere Rahmen bleiben leer", () => {
    const aus = haubenbogen(Buffer.alloc(BREITE * HOEHE * KANAELE), BREITE, HOEHE, HOEHE);
    expect(aus.pixel.every((wert) => wert === 0)).toBe(true);
  });
});

const PRIVAT = process.env["ABENTEUER_PRIVAT"];
const FIGUREN = PRIVAT ? join(PRIVAT, "figuren-neu") : "";

describe.skipIf(!PRIVAT || !existsSync(FIGUREN))("Überlagerung aus den echten Heldenbögen", () => {
  it.each(Object.keys(HAUBEN))(
    "%s: gleiche Breite und Reihen, Rahmen um KRONENRAND höher",
    async (name) => {
      const bogen = await baueFigurenbogenMitStandbildern(join(FIGUREN, name));
      expect(bogen).not.toBeNull();
      if (!bogen) return;
      const held = await sharp(bogen.bild).metadata();
      const haube = await haubenbogenPng(bogen.bild, bogen.rahmenhoehe);
      const bild = await sharp(haube.bild).metadata();
      expect(haube.rahmenhoehe).toBe(bogen.rahmenhoehe + KRONENRAND);
      expect(bild.width).toBe(held.width);
      expect((bild.height ?? 0) / haube.rahmenhoehe).toBe((held.height ?? 0) / bogen.rahmenhoehe);
    },
  );
});
