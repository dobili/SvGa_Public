/** Tests zum Vorlauf der Begleiter (vorlauf.ts): vor dem Helden auf dem Weg, am Ende zur Seite. */
import { describe, expect, it } from "vitest";
import { seitenwahl, VORSPRUNG, vorlaufziel } from "./vorlauf";

const weg = {
  punkte: [
    { x: 840, y: 248 },
    { x: 664, y: 248 },
  ],
  seite: { x: 664, y: 232 },
};

describe("Vorlauf", () => {
  it("geht vor dem Helden her, nie zurück (Juno auf dem Steg, Bus in Cedar Creek)", () => {
    expect(vorlaufziel({ x: 824, y: 248 }, { x: 840, y: 248 }, weg)).toEqual({
      x: 840 - VORSPRUNG,
      y: 248,
    });
    expect(vorlaufziel({ x: 700, y: 248 }, { x: 800, y: 248 }, weg)).toEqual({ x: 700, y: 248 });
  });

  it("tritt am Ende zur Seite und folgt sonst wie immer", () => {
    expect(vorlaufziel({ x: 668, y: 248 }, { x: 690, y: 248 }, weg)).toEqual(weg.seite);
    expect(vorlaufziel({ x: 860, y: 248 }, { x: 840, y: 248 }, weg)).toBeNull();
    expect(vorlaufziel({ x: 800, y: 280 }, { x: 840, y: 248 }, weg)).toBeNull();
  });
});

describe("Seitenfeld", () => {
  it("nimmt ein ganzes Feld daneben vor einem knapp versetzten (Standpunkte am Bus)", () => {
    const ziel = { x: 664, y: 457 };
    expect(
      seitenwahl(ziel, [
        { x: 672, y: 446 },
        { x: 664, y: 472 },
      ]),
    ).toEqual({ x: 664, y: 472 });
    expect(seitenwahl(ziel, [{ x: 672, y: 446 }])).toEqual({ x: 672, y: 446 });
    expect(seitenwahl(ziel, [])).toBeNull();
  });
});
