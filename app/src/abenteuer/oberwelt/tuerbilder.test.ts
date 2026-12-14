/**
 * Türen, die sich öffnen (Wunsch des Autors 13.12.2026, Foto 16, Glastür der Bergstation): Bereich
 * um die Tür, Stufen der Bewegung und Bilder aus dem Katalog (tuerbilder.ts, tuerschicht.ts).
 */
import { describe, expect, it } from "vitest";
import { imTuerbereich, naechsteStufe, TUERSCHRITT_MS, tuerbilderAus } from "./tuerbilder";

const KACHEL = 16;
/** Glastür der Bergstation, 32 × 32 auf Feld (8, 8). */
const GLASTUER = { x: 8 * KACHEL, y: 8 * KACHEL, breite: 32, hoehe: 32 };

describe("Bereich um die Tür", () => {
  it("öffnet vor, in und hinter der Tür, eine Kachel weit", () => {
    expect(imTuerbereich(GLASTUER, { x: 140, y: 175 }, KACHEL)).toBe(true); // davor (Halle)
    expect(imTuerbereich(GLASTUER, { x: 140, y: 140 }, KACHEL)).toBe(true); // darin
    expect(imTuerbereich(GLASTUER, { x: 140, y: 113 }, KACHEL)).toBe(true); // dahinter (Bahnsteig)
  });

  it("bleibt zu, wenn niemand in der Nähe steht", () => {
    expect(imTuerbereich(GLASTUER, { x: 140, y: 180 }, KACHEL)).toBe(false);
    expect(imTuerbereich(GLASTUER, { x: 90, y: 140 }, KACHEL)).toBe(false);
  });
});

describe("Stufen der Bewegung", () => {
  it("läuft je Schritt eine Stufe auf, Schiebetür mit zwei Zwischenbildern", () => {
    expect(naechsteStufe(0, true, 3, TUERSCHRITT_MS - 1)).toEqual({
      stufe: 0,
      rest: TUERSCHRITT_MS - 1,
    });
    expect(naechsteStufe(0, true, 3, TUERSCHRITT_MS * 2 + 10)).toEqual({ stufe: 2, rest: 10 });
    expect(naechsteStufe(2, true, 3, TUERSCHRITT_MS * 5)).toEqual({ stufe: 3, rest: 0 });
  });

  it("schließt wieder, wenn niemand mehr da ist, und bleibt dann zu", () => {
    expect(naechsteStufe(3, false, 3, TUERSCHRITT_MS)).toEqual({ stufe: 2, rest: 0 });
    expect(naechsteStufe(1, false, 3, TUERSCHRITT_MS * 4)).toEqual({ stufe: 0, rest: 0 });
    expect(naechsteStufe(0, false, 3, 1000)).toEqual({ stufe: 0, rest: 0 });
  });

  it("Schwingtür: ein Schritt von zu nach offen", () => {
    expect(naechsteStufe(0, true, 1, TUERSCHRITT_MS)).toEqual({ stufe: 1, rest: 0 });
  });
});

describe("Bilder aus dem Katalog", () => {
  const bogen = "summit-city-1";
  const lagen: Record<string, { bogen: string; rahmen: [number, number, number, number] }> = {
    glastuer: { bogen, rahmen: [0, 0, 32, 32] },
    halb: { bogen, rahmen: [34, 0, 32, 32] },
    offen: { bogen, rahmen: [68, 0, 32, 32] },
    fremd: { bogen: "uebrige", rahmen: [0, 0, 32, 32] },
  };
  const lage = (n: string) => lagen[n];

  it("Schiebetür: zu, Zwischenbilder, offen", () => {
    const t = tuerbilderAus(
      "glastuer",
      { tuer_bewegung: "schiebetuer", tuer_offen: "offen", tuer_zwischen: ["halb"] },
      lage,
    );
    expect(t?.folge).toEqual(["glastuer", "halb", "offen"]);
    expect(t?.rahmen.offen).toEqual([68, 0, 32, 32]);
  });

  it("Schwingtür: nur zu und offen, Zwischenbilder zählen nicht", () => {
    const t = tuerbilderAus(
      "glastuer",
      { tuer_bewegung: "schwingtuer", tuer_offen: "offen", tuer_zwischen: ["halb"] },
      lage,
    );
    expect(t?.folge).toEqual(["glastuer", "offen"]);
  });

  it("ohne Bewegung, ohne Bild oder auf fremdem Bogen: keine Tür, die sich öffnet", () => {
    expect(tuerbilderAus("glastuer", { tuer_offen: "offen" }, lage)).toBeUndefined();
    expect(
      tuerbilderAus("glastuer", { tuer_bewegung: "schiebetuer", tuer_offen: "fehlt" }, lage),
    ).toBeUndefined();
    expect(
      tuerbilderAus("glastuer", { tuer_bewegung: "schiebetuer", tuer_offen: "fremd" }, lage),
    ).toBeUndefined();
  });
});
