/**
 * Tests des Fußkörpers (heldkoerper.ts) und der Körpertiefe (koerpertiefe.ts), 30.11.2026.
 * Gleiche Fälle wie pipeline/tests/test_abenteuer_fusskoerper.py; Zellen von 4 Pixeln.
 */
import { describe, expect, it } from "vitest";
import { fusskachel, kachelDerLage, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";
import { tiefeReicht, tiefeReichtLage } from "./koerpertiefe";
import { querziel } from "./laufhilfe";
import { tippschrittBeimLoslassen } from "./tippschritt";

const KACHEL = 16;
/** Abfrage „Zelle frei?“ aus einer Liste gesperrter Zellen; außerhalb von 0 bis 40 gesperrt. */
const freiOhne =
  (...zu: [number, number][]) =>
  (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < 40 && y < 40 && !zu.some(([a, b]) => a === x && b === y);

describe("Fußkörper (heldkoerper.ts)", () => {
  it("liegt unten auf der Fußlinie, eine halbe Kachel unter dem Punkt", () => {
    expect(KOERPER_UNTEN).toBe(KACHEL / 2);
    expect(KOERPER_UNTEN - KOERPER_OBEN).toBe(4);
  });

  it("Kachel des Helden: dicht unter der Parkbank die Kachel der Füße, nicht die des Punkts", () => {
    // Bank sperrt bis y 208; der Held steht mit dem Punkt auf 204, der Fuß reicht bis 212.
    expect(fusskachel({ x: 56, y: 204 }, KACHEL)).toEqual({ x: 3, y: 13 });
    expect(fusskachel({ x: 56, y: 216 }, KACHEL)).toEqual({ x: 3, y: 13 });
    expect(fusskachel({ x: 56, y: 203 }, KACHEL)).toEqual({ x: 3, y: 12 });
    expect(kachelDerLage(11, 55, 4)).toEqual({ x: 3, y: 13 });
  });
});

describe("Körpertiefe (koerpertiefe.ts)", () => {
  // Bank: Zellreihen 0 und 1 (y 0 bis 8) in den Spalten 0 bis 5 gesperrt.
  const bank: [number, number][] = [];
  for (let x = 0; x < 6; x++) bank.push([x, 0], [x, 1]);

  it("der Fuß kommt von unten bis an die Bank", () => {
    expect(tiefeReicht(freiOhne(...bank), 12, 4)).toBe(true);
  });

  it("eine Ritze von einer Zelle zwischen zwei Sperren ist zu", () => {
    const ritze: [number, number][] = [];
    for (let x = 0; x < 10; x++) ritze.push([x, 0], [x, 2]);
    expect(tiefeReichtLage(freiOhne(...ritze), 2, 1)).toBe(false);
  });

  it("zwischen zwei Lagen schräg an zwei Ecken vorbei ist zu", () => {
    const frei = freiOhne([3, 3], [6, 5]);
    expect(tiefeReichtLage(frei, 3, 4)).toBe(true);
    expect(tiefeReichtLage(frei, 4, 4)).toBe(true);
    // Dazwischen (2 Pixel weiter) berührt der Streifen vier Spalten und beide Ecken.
    expect(tiefeReicht(frei, 3 * 4 + 6 + 2, 4 * 4 - KOERPER_OBEN)).toBe(false);
  });
});

describe("Laufhilfe und Tippschritt mit dem Fußkörper", () => {
  it("quer zur Laufrichtung rückt der Körper auf seine Ruhelage unten in der Kachel", () => {
    // Punkt auf der Mitte von Kachelreihe 13 (216): Mitte des Fußstreifens bei 222.
    expect(querziel({ x: 56, y: 222 }, "rechts", KACHEL, () => true)).toBe(222);
    // 4 Pixel darunter gehört er noch zur selben Kachel (die Hilfe zieht nicht eine Kachel tiefer).
    expect(querziel({ x: 56, y: 226 }, "rechts", KACHEL, () => true)).toBe(222);
  });

  it("dicht unter der Bank läuft kein Tippschritt in die Mitte der Bankkachel", () => {
    const frei = (x: number, y: number) => !(y === 12 && x <= 3);
    expect(tippschrittBeimLoslassen("links", "2,12", { x: 40, y: 204 }, KACHEL, frei)).toBeNull();
  });
});
