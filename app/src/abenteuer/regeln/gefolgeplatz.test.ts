/**
 * Tests für regeln/gefolgeplatz.ts: Begleiter stehen nie auf dem Feld des Helden oder einer Figur
 * (Spieltest Akt 1, 7.12.2026, Bündel 1).
 */
import { describe, expect, it } from "vitest";
import { Spur } from "./gefolge";
import { folgeziel, freiesFeldBeim, schritteVom } from "./gefolgeplatz";

const HELD = { x: 5, y: 5 };
const WIESE = () => true;
/** Frei, außer den genannten Feldern. */
const freiOhne =
  (...felder: readonly (readonly [number, number])[]) =>
  (x: number, y: number) =>
    !felder.some(([fx, fy]) => fx === x && fy === y);

describe("schritteVom", () => {
  it("zählt gerade Schritte und geht nicht durch Wände", () => {
    const s = schritteVom(HELD, freiOhne([6, 5]), 2);
    expect(s.get("5,5")?.schritte).toBe(0);
    expect(s.get("4,5")?.schritte).toBe(1);
    expect(s.has("6,5")).toBe(false);
    expect(s.get("7,5")).toBeUndefined(); // drei Schritte um die Wand herum
  });
});

describe("freiesFeldBeim", () => {
  it("nimmt das Seitenfeld, wenn rechts eine Figur steht", () => {
    expect(freiesFeldBeim(HELD, "oben", freiOhne([5, 5], [6, 5]), WIESE)).toEqual({ x: 4, y: 5 });
  });

  it("nimmt ein schräges Feld nur, wenn es erreichbar ist", () => {
    // Held in einem Gang nach oben: links und rechts Wand, dahinter frei.
    const wand = freiOhne([4, 5], [6, 5], [4, 6], [6, 6]);
    const frei = (x: number, y: number) => wand(x, y) && !(x === 5 && y === 5);
    expect(freiesFeldBeim(HELD, "oben", frei, wand)).toEqual({ x: 5, y: 6 });
  });

  it("weicht vor den Helden aus, wenn sonst nichts frei ist", () => {
    const besetzt = freiOhne([5, 5], [6, 5], [4, 5], [6, 6], [4, 6], [5, 6]);
    expect(freiesFeldBeim(HELD, "oben", besetzt, WIESE)).toEqual({ x: 5, y: 4 });
  });

  it("gibt null, wenn ringsum alles zu ist", () => {
    const zu = (x: number, y: number) => x === 5 && y === 5;
    expect(freiesFeldBeim(HELD, "oben", () => false, zu)).toBeNull();
  });
});

describe("folgeziel", () => {
  const lage = { held: HELD, blick: "oben" as const, aktuell: { x: 5, y: 7 } };

  it("bleibt beim freien Spurfeld", () => {
    const ziel = { x: 5, y: 6 };
    expect(folgeziel({ ...lage, ziel }, freiOhne([5, 5]), WIESE)).toEqual(ziel);
  });

  it("geht der Held auf das Feld des Begleiters zurück, tritt dieser neben ihn (Steg, Foto 00312)", () => {
    const spur = new Spur({ x: 5, y: 5 }, [{ x: 5, y: 6 }]);
    spur.merke({ x: 5, y: 6 }, 2);
    const held = { x: 5, y: 6 };
    expect(spur.ziel(1)).toEqual(held); // die Spur allein liefert das Feld des Helden
    const ziel = folgeziel(
      { ziel: spur.ziel(1), held, blick: "unten", aktuell: held },
      freiOhne([5, 6]),
      WIESE,
    );
    expect(ziel).not.toEqual(held);
    expect(Math.max(Math.abs(ziel.x - held.x), Math.abs(ziel.y - held.y))).toBe(1);
  });

  it("steht eine Figur auf dem Spurfeld, nicht dorthin (Mrs. Okafor im Archiv)", () => {
    const ziel = { x: 5, y: 6 };
    const frei = freiOhne([5, 5], [5, 6]);
    const feld = folgeziel({ ...lage, ziel }, frei, WIESE);
    expect(feld).not.toEqual(ziel);
    expect(feld).toEqual({ x: 6, y: 5 });
  });

  it("bleibt neben dem Helden stehen, statt hin und her zu gehen", () => {
    const aktuell = { x: 4, y: 5 };
    const ziel = HELD;
    expect(folgeziel({ ...lage, ziel, aktuell }, freiOhne([5, 5]), WIESE)).toEqual(aktuell);
  });

  it("zwei Begleiter nehmen zwei Felder", () => {
    const belegt = new Set(["5,5"]);
    const frei = (x: number, y: number) => !belegt.has(`${x},${y}`);
    const felder = [0, 1].map(() => {
      const f = folgeziel({ ...lage, ziel: HELD, aktuell: { x: 9, y: 9 } }, frei, WIESE);
      belegt.add(`${f.x},${f.y}`);
      return f;
    });
    expect(felder[0]).not.toEqual(felder[1]);
  });
});
