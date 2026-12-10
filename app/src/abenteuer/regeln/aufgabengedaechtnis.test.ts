/** Tests des Aufgabengedächtnisses (regeln/aufgabengedaechtnis.ts, Befund des Autors 10.12.2026). */
import { describe, expect, it } from "vitest";
import { frischeAufgaben, mitGesehen, type Aufgabenleser } from "./aufgabengedaechtnis";
import { abenteuerstandAus, leererAbenteuerstand } from "./spielstand";

interface A {
  readonly id: string;
  readonly s: number;
}
const LESER: Aufgabenleser<A> = { kennung: (a) => a.id, schwierigkeit: (a) => a.s };
const a = (id: string, s = 2): A => ({ id, s });
const ids = (liste: readonly A[]) => liste.map((x) => x.id);

describe("frischeAufgaben", () => {
  it("erst die ungesehenen, dann die am längsten nicht gesehenen", () => {
    const alle = [a("a"), a("b"), a("c")];
    const gesehen = { a: 200, c: 100 };
    expect(ids(frischeAufgaben(alle, 2, 2, LESER, gesehen))).toEqual(["b", "c"]);
    expect(ids(frischeAufgaben(alle, 3, 2, LESER, gesehen))).toEqual(["b", "c", "a"]);
  });

  it("bleibt im Stärkeband, solange es reicht, und erweitert es sonst", () => {
    const alle = [a("nah", 2), a("weit", 5), a("rand", 3)];
    // Im Band (Abstand höchstens 1) sind nah und rand; „weit“ bleibt draußen, auch ungesehen.
    expect(ids(frischeAufgaben(alle, 2, 2, LESER, { nah: 1 }))).toEqual(["nah", "rand"]);
    expect(ids(frischeAufgaben(alle, 3, 2, LESER, {}))).toEqual(["nah", "rand", "weit"]);
  });

  it("leer oder ohne Zahl: nichts", () => {
    expect(frischeAufgaben([], 3, 2, LESER, {})).toEqual([]);
    expect(frischeAufgaben([a("a")], 0, 2, LESER, {})).toEqual([]);
  });
});

describe("mitGesehen", () => {
  it("merkt die Aufgaben der Runde mit der Zeit jetzt", () => {
    expect(mitGesehen({ a: 1 }, ["a", "b"], 5)).toEqual({ a: 5, b: 5 });
    expect(mitGesehen(undefined, ["x"], 7)).toEqual({ x: 7 });
  });
});

describe("Gedächtnis im Spielstand", () => {
  it("übersteht Speichern und Lesen; Unbrauchbares fällt weg", () => {
    const leer = leererAbenteuerstand(new Date("2026-12-10T12:00:00Z"), "Kim", 600, false);
    const s = { ...leer, aufgabenGesehen: { a: 5, b: 7 } };
    expect(abenteuerstandAus(JSON.parse(JSON.stringify(s)))?.aufgabenGesehen).toEqual({
      a: 5,
      b: 7,
    });
    const kaputt = { ...leer, aufgabenGesehen: { a: "x" } };
    expect(abenteuerstandAus(JSON.parse(JSON.stringify(kaputt)))?.aufgabenGesehen).toBeUndefined();
  });
});
