/**
 * Tests für regeln/feldbelegung.ts: Zwei Figuren stehen nie auf einem Feld, und wer sich dazustellt,
 * stellt sich lieber seitlich daneben (Spieltest Akt 2 aus Kindersicht, 8.12.2026, Bündel D).
 */
import { describe, expect, it } from "vitest";
import { begleiterfeld } from "./begleiter";
import { freiesFeldBei, seitlichZuerst, senkrechtBesetzt, stufenNeben } from "./feldbelegung";
import { folgeziel } from "./gefolgeplatz";

/** Besetzt sind genau die genannten Felder. */
const auf =
  (...felder: readonly (readonly [number, number])[]) =>
  (x: number, y: number) =>
    felder.some(([fx, fy]) => fx === x && fy === y);
const WIESE = () => true;

describe("senkrechtBesetzt und seitlichZuerst", () => {
  it("Priya stellt sich links neben Big Joe statt unter ihn", () => {
    const bigJoe = auf([33, 6]);
    expect(senkrechtBesetzt({ x: 33, y: 7 }, bigJoe)).toBe(true);
    expect(senkrechtBesetzt({ x: 32, y: 6 }, bigJoe)).toBe(false);
    expect(
      seitlichZuerst(
        [
          { x: 33, y: 7 },
          { x: 32, y: 6 },
        ],
        bigJoe,
      ),
    ).toEqual([
      { x: 32, y: 6 },
      { x: 33, y: 7 },
    ]);
  });
});

describe("stufenNeben", () => {
  it("seitlich vor darüber vor darunter: niemand deckt den Helden zu", () => {
    const rechts = { x: 6, y: 4 };
    const oben = { x: 5, y: 3 };
    const unten = { x: 5, y: 5 };
    const held = auf([5, 4]);
    expect(stufenNeben([unten, oben, rechts], held)).toEqual([[rechts], [oben], [unten]]);
  });
  it("steht jemand über und unter dem Feld, zählt es als darunter", () => {
    const zwischen = { x: 5, y: 5 };
    expect(stufenNeben([zwischen], auf([5, 4], [5, 6]))).toEqual([[], [], [zwischen]]);
  });
});

describe("freiesFeldBei", () => {
  it("lässt ein freies Feld, wie es ist", () => {
    expect(freiesFeldBei({ x: 4, y: 4 }, WIESE)).toEqual({ x: 4, y: 4 });
  });
  it("weicht von einem besetzten Feld seitlich aus, nicht unter eine Figur", () => {
    const besetzt = auf([9, 19], [10, 18]);
    const frei = (x: number, y: number) => !besetzt(x, y);
    // (10, 19) läge unter der Figur auf (10, 18): dann lieber links.
    expect(freiesFeldBei({ x: 9, y: 19 }, frei, besetzt)).toEqual({ x: 8, y: 19 });
  });
  it("gibt null, wenn ringsum nichts frei ist", () => {
    expect(freiesFeldBei({ x: 1, y: 1 }, () => false)).toBeNull();
  });
});

describe("Begleiter meiden Felder über und unter anderen", () => {
  it("Ambrose erscheint nicht unter Juno", () => {
    // Held (21, 50) schaut nach rechts, Juno steht über (20, 50) → erstes Feld der Vorliebe wäre
    // (20, 49), schräg hinten oben, direkt über Juno.
    const juno = auf([20, 50]);
    const frei = (x: number, y: number) => !juno(x, y) && !(x === 21 && y === 50);
    expect(begleiterfeld({ x: 21, y: 50 }, "rechts", frei, juno)).toEqual({ x: 21, y: 49 });
  });
  it("Juno tritt im Stehen nicht unter den Helden", () => {
    const held = { x: 4, y: 6 };
    const andere = auf([4, 6], [5, 6]); // Held und Holger
    const frei = (x: number, y: number) => !andere(x, y);
    const lage = { ziel: { x: 4, y: 7 }, held, blick: "rechts" as const, aktuell: { x: 4, y: 7 } };
    expect(folgeziel(lage, frei, WIESE)).toEqual({ x: 4, y: 7 }); // im Gehen: Spur
    const feld = folgeziel({ ...lage, andere }, frei, WIESE);
    expect(senkrechtBesetzt(feld, andere)).toBe(false);
  });
});
