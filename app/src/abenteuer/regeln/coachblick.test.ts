/** Tests für den Blick zum Coach (docs/spiel/29, Abschnitt 10): jede Regel des Gesichts. */
import { describe, expect, it } from "vitest";
import { coachgesicht, waageBefragt, type Coachstellung } from "./coachblick";

/** Sechs ausgeglichene Stellungen vor der ersten, die zählt. */
const RUHE = Array.from({ length: 6 }, (): Coachstellung => ({ chance: 50, bilanz: 0 }));
/** Stellungen aus Gewinnchancen, alle mit derselben Materialbilanz. */
const mit = (bilanz: number, ...chancen: (number | null)[]): Coachstellung[] =>
  chancen.map((chance) => ({ chance, bilanz }));
const nach = (...teile: Coachstellung[][]) => coachgesicht([...RUHE, ...teile.flat()]);

describe("Ambroses Gesicht", () => {
  it("lächelt nach drei guten Stellungen mit mehr Material", () => {
    expect(nach(mit(3, 80, 80))).toBeNull();
    expect(nach(mit(3, 75, 80, 90))).toBe("laechelt");
    expect(nach(mit(3, 80, 74, 90))).toBeNull();
  });

  it("grübelt nach drei schlechten Stellungen mit weniger Material", () => {
    expect(nach(mit(-3, 20, 20))).toBeNull();
    expect(nach(mit(-3, 25, 20, 10))).toBe("nachdenklich");
    expect(nach(mit(-3, 20, 26, 10))).toBeNull();
  });

  it("verrät nichts, was nicht am Material zu sehen ist", () => {
    expect(nach(mit(0, 90, 90, 90))).toBeNull();
    expect(nach(mit(-1, 90, 90, 90))).toBeNull();
    expect(nach(mit(0, 10, 10, 10))).toBeNull();
    expect(nach(mit(3, 90, 90), mit(0, 90))).toBeNull();
  });

  it("wird erst wieder ruhig, wenn alle drei unter 67 oder über 33 liegen", () => {
    const froh = mit(3, 80, 80, 80);
    expect(nach(froh, mit(3, 60, 60))).toBe("laechelt");
    expect(nach(froh, mit(3, 60, 60, 67))).toBe("laechelt");
    expect(nach(froh, mit(3, 60, 60, 60))).toBeNull();
    const besorgt = mit(-3, 20, 20, 20);
    expect(nach(besorgt, mit(-3, 40, 40))).toBe("nachdenklich");
    expect(nach(besorgt, mit(-3, 40, 40, 40))).toBeNull();
  });

  it("wird sofort ruhig, wenn das Fenster beide Seiten enthält", () => {
    expect(nach(mit(3, 80, 80, 80), mit(3, 40))).toBeNull();
    expect(nach(mit(-3, 20, 20, 20), mit(-3, 60))).toBeNull();
  });

  it("wird ruhig, wenn der Unterschied am Brett drei Züge lang weg ist", () => {
    expect(nach(mit(3, 80, 80, 80), mit(0, 80, 80))).toBe("laechelt");
    expect(nach(mit(3, 80, 80, 80), mit(0, 80, 80, 80))).toBeNull();
  });

  it("bleibt stehen, solange ein Wert fehlt; ohne Werte ist es ruhig", () => {
    expect(nach(mit(3, 80, 80, 80), mit(3, null, 40, 40))).toBe("laechelt");
    expect(nach(mit(3, null, null, 80, 80))).toBeNull();
    expect(nach(mit(3, null, null, 80, 80, 80))).toBe("laechelt");
  });

  it("wechselt frühestens nach dem sechsten eigenen Zug", () => {
    expect(coachgesicht(mit(3, 90, 90, 90, 90, 90, 90))).toBeNull();
    expect(coachgesicht(mit(3, 90, 90, 90, 90, 90, 90, 90))).toBe("laechelt");
  });
});

describe("Waage", () => {
  const zuege = (n: number) => Array.from({ length: n }, (_, i) => i % 2 === 0);
  const karten = (halbzug: number, einsaetze: number[] = []) => ({
    deck: [],
    wiedereinstieg: false,
    letzterHalbzug: halbzug,
    gespielt: [
      {
        kennung: "waage",
        stufe: "leicht" as const,
        halbzug,
        einsaetze: einsaetze.map((h) => ({ halbzug: h })),
      },
    ],
  });

  it("gilt bis zum nächsten Zug des Helden, auch beim zweiten Einsatz", () => {
    expect(waageBefragt(null, zuege(10))).toBe(false);
    expect(waageBefragt(karten(10), zuege(10))).toBe(true);
    expect(waageBefragt(karten(10), zuege(11))).toBe(false);
    expect(waageBefragt(karten(10, [10, 14]), zuege(14))).toBe(true);
    expect(waageBefragt(karten(10, [10, 14]), zuege(15))).toBe(false);
  });
});
