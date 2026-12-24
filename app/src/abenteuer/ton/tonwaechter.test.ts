/** Tests zu tonwaechter.ts: wann der Wächter eingreift, in welcher Stufe, und wann nicht. */
import { describe, expect, it } from "vitest";
import {
  HOECHSTENS,
  OHNE_STUECK_MS,
  Tonwaechter,
  UNHOERBAR_MS,
  type Musikzustand,
  type Tonlage,
} from "./tonwaechter";

const NICHTS: Musikzustand = {
  spielt: null,
  laedt: false,
  einmalig: false,
  fehlt: false,
  spitze: 0,
};
const KLINGT: Musikzustand = { ...NICHTS, spielt: "riverton", spitze: 0.2 };

/** Ein Wächter mit Uhr; `sehe` blickt so viele Sekunden lang jede Sekunde einmal hin. */
function probe() {
  const waechter = new Tonwaechter();
  let jetzt = 10_000;
  let uhr = 5;
  const sehe = (sekunden: number, lage: Partial<Tonlage> & { uhrSteht?: boolean } = {}) => {
    const eingriffe: string[] = [];
    for (let i = 0; i < sekunden; i++) {
      jetzt += 1000;
      if (!lage.uhrSteht) uhr += 1;
      const e = waechter.pruefe({
        jetzt,
        soll: "riverton",
        musik: NICHTS,
        zustand: "running",
        uhr,
        ...lage,
      });
      if (e) eingriffe.push(e);
    }
    return eingriffe;
  };
  const beruehre = (zustand = "running") => waechter.beruehrung(jetzt, zustand);
  /** Ein neuer Tonerzeuger: Seine Uhr beginnt bei 0. */
  const neueUhr = () => {
    uhr = 0;
  };
  return { sehe, beruehre, neueUhr, waechter };
}

describe("Tonwaechter", () => {
  it("kein Stück spielt: Neustart nach 3 s; klingt es dann, ist Ruhe", () => {
    const p = probe();
    expect(p.sehe(OHNE_STUECK_MS / 1000)).toEqual([]);
    expect(p.sehe(2)).toEqual(["neustart"]);
    expect(p.waechter.anlass).toBe("3 s läuft kein Stück");
    expect(p.sehe(30, { musik: KLINGT })).toEqual([]);
    expect(p.beruehre()).toBeNull();
  });

  // Teil 119 des Verifizierers: Nach dem Erneuern zählte die alte Uhr weiter, das gab einen zweiten
  // Tonerzeuger und 1,4 s Stille, obwohl die Musik schon spielte.
  it("ein neuer Tonerzeuger beginnt mit eigener Uhr: kein zweiter Eingriff, wenn es klingt", () => {
    const p = probe();
    p.sehe(12);
    expect(p.beruehre()).toBe("wecken");
    p.sehe(6);
    expect(p.beruehre()).toBe("erneuern");
    p.neueUhr();
    for (let i = 0; i < 10; i++) {
      expect(p.sehe(1, { musik: KLINGT })).toEqual([]);
      expect(p.beruehre()).toBeNull();
    }
  });

  it.each([5, 1])(
    "auch ein von anderswo erneuerter Erzeuger (%i s alt) gilt nicht als stehend",
    (n) => {
      const p = probe();
      p.sehe(n, { musik: KLINGT });
      p.neueUhr();
      for (let i = 0; i < 10; i++) {
        p.sehe(1, { musik: KLINGT });
        expect(p.beruehre()).toBeNull();
      }
    },
  );

  it("hilft der Neustart nicht: wecken, dann ein neuer Tonerzeuger, je bei der Berührung", () => {
    const p = probe();
    expect(p.sehe(8)).toEqual(["neustart", "neustart"]);
    p.sehe(4);
    expect(p.beruehre()).toBe("wecken");
    p.sehe(4);
    expect(p.beruehre()).toBe("erneuern");
    expect(p.beruehre()).toBeNull();
  });

  it("greift begrenzt ein und beginnt bei einem anderen Stück neu", () => {
    const p = probe();
    let summe = 0;
    for (let i = 0; i < 60; i++) summe += p.sehe(1).length + (p.beruehre() ? 1 : 0);
    expect(summe).toBe(HOECHSTENS);
    expect(p.sehe(5, { soll: "lockport" })).toEqual(["neustart"]);
  });

  it("das Stück läuft, aber es kommt nichts an: erst nach Blende und leisen Stellen", () => {
    const p = probe();
    const stumm = { musik: { ...KLINGT, spitze: 0 } };
    expect(p.sehe(UNHOERBAR_MS / 1000, stumm)).toEqual([]);
    expect(p.sehe(2, stumm)).toEqual(["neustart"]);
  });

  it("stehende Uhr: beim nächsten Tipp wecken, dann erneuern", () => {
    const p = probe();
    const steht = { musik: KLINGT, uhrSteht: true };
    p.sehe(5, steht);
    expect(p.beruehre()).toBe("wecken");
    p.sehe(5, steht);
    expect(p.beruehre()).toBe("erneuern");
  });

  it("unterbrochen und nicht zu wecken: die zweite Berührung legt einen neuen an", () => {
    const p = probe();
    p.sehe(2, { zustand: "interrupted" });
    expect(p.beruehre("interrupted")).toBeNull();
    p.sehe(2, { zustand: "interrupted" });
    expect(p.beruehre("interrupted")).toBe("erneuern");
  });

  it("gewollte Stille: nichts verlangt, Datei fehlt, einmaliges Stück verklungen, noch gesperrt", () => {
    for (const lage of [
      { soll: null },
      { musik: { ...NICHTS, fehlt: true } },
      { musik: { ...KLINGT, spitze: 0, einmalig: true } },
      { zustand: "suspended", uhrSteht: true },
      { musik: { ...NICHTS, laedt: true } },
    ]) {
      const p = probe();
      expect(p.sehe(15, lage), JSON.stringify(lage)).toEqual([]);
      expect(p.beruehre(lage.zustand)).toBeNull();
    }
  });
});
