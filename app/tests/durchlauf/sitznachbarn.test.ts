/**
 * Tests für sitznachbarn.ts: Kacheln neben Sitzenden meidet nur die strenge Stufe der Wegsuche;
 * Stehende und Möbel machen keine Umwegkacheln.
 */
import { describe, expect, it } from "vitest";
import type { Tiledkarte } from "../../src/abenteuer/oberwelt/begehbar";
import { leererAbenteuerstand } from "../../src/abenteuer/regeln/spielstand";
import { MINUTEN_JE_STUNDE } from "../../src/abenteuer/regeln/spieluhr";
import { sitznachbarn } from "./sitznachbarn";
import { kartenwissen, ladeSpieldaten } from "./welt";

const KACHEL = 16;
/** Um 17 Uhr sitzen Kit und Haraldsen beide in der Hütte (tagesablaeufe.json). */
const BEIDE_IN_DER_HUETTE = 17 * MINUTEN_JE_STUNDE;

function karte(objekte: Tiledkarte["layers"][number]["objects"]): Tiledkarte {
  return { width: 10, height: 10, layers: [{ objects: objekte }] } as unknown as Tiledkarte;
}

describe("sitznachbarn", () => {
  it("Abernathy auf der Parkbank (3,12): 2,12 und 4,12", () => {
    const k = karte([
      {
        type: "figur",
        name: "abernathy",
        x: 3 * KACHEL,
        y: 12 * KACHEL,
        properties: [{ name: "sitzt", value: "unten" }],
      },
    ] as never);
    expect([...sitznachbarn(k, KACHEL)].sort()).toEqual(["2,12", "4,12"]);
  });

  it("Stehende und Möbel sperren keine Nachbarn", () => {
    const k = karte([
      { type: "figur", name: "sam", x: 0, y: 0 },
      { type: "moebel", name: "bank", x: 0, y: 0, properties: [{ name: "sitzt", value: "unten" }] },
    ] as never);
    expect(sitznachbarn(k, KACHEL).size).toBe(0);
  });

  it("Kit und Haraldsen in der Hütte: die Kachel neben ihnen bleibt Ziel, nur die strenge Stufe meidet sie", () => {
    // Ganz gesperrt fand der Durchlauf keinen Aktionsknopf an Kit und keinen Weg zu Haraldsen
    // (Kontrolllauf Akt 4, 11.12.2026). Seit dem Befund des Autors 13.12.2026 (Fotos 2 und 5) sperrt
    // die Tischplatte zwischen den Spielern (3, 8); man tritt von der freien Seite heran.
    const stand = {
      ...leererAbenteuerstand(new Date(0), "Kim", null, false),
      spieluhr: BEIDE_IN_DER_HUETTE,
    };
    const wissen = kartenwissen(ladeSpieldaten(), "summitCity.huette", stand);
    expect(wissen.frei(3, 8)).toBe(false);
    expect(wissen.frei(5, 8)).toBe(true);
    expect(wissen.freiStreng(5, 8)).toBe(false);
    expect(wissen.frei(12, 8)).toBe(true);
  });
});
