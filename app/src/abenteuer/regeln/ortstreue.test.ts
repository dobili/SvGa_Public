/**
 * Tests der Ortstreue (regeln/ortstreue.ts): Nähe zum Szenenplatz, Eigenschaften der
 * Aufstellung und die Dialogvariablen beim Ansprechen (Befund des Autors, 28.11.2026).
 */
import { describe, expect, it } from "vitest";
import {
  amPlatz,
  ausloeserfigur,
  figureigenschaften,
  nahAmPlatz,
  ortsvariablen,
  platzeigenschaften,
} from "./ortstreue";

describe("Ortstreue", () => {
  it("am Platz heißt: höchstens zwei Felder vom Szenenfeld auf derselben Karte", () => {
    expect(nahAmPlatz([9, 9], [[9, 9]])).toBe(true);
    expect(nahAmPlatz([11, 7], [[9, 9]])).toBe(true);
    expect(nahAmPlatz([12, 9], [[9, 9]])).toBe(false);
    // Dunmore abends auf der Bank draußen: Seine Szene steht in der Drechslerei.
    expect(nahAmPlatz([30, 30], [])).toBe(false);
  });

  it("drinnen gilt der ganze Raum (Odile abends auf einem Stuhl der Turnhalle)", () => {
    expect(amPlatz([14, 7], [[3, 3]], true)).toBe(true);
    expect(amPlatz([14, 7], [[3, 3]], false)).toBe(false);
    expect(amPlatz([14, 7], [], true)).toBe(false);
  });

  it("liest Eigenschaften der Figur; ohne sie stellt die Szene sie (am Platz)", () => {
    const karte = {
      layers: [
        {
          objects: [
            { name: "dunmore", type: "figur", properties: platzeigenschaften("freizeit", false) },
            { name: "okafor", type: "figur" },
          ],
        },
      ],
    };
    expect(ortsvariablen(figureigenschaften(karte, "dunmore"), 19)).toEqual({
      amplatz: false,
      ablauf: "freizeit",
      tageszeit: "abend",
    });
    expect(ortsvariablen(figureigenschaften(karte, "okafor"), 7)).toEqual({
      amplatz: true,
      ablauf: "szene",
      tageszeit: "morgen",
    });
    expect(figureigenschaften(karte, "niemand")).toBeUndefined();
  });
});

describe("ausloeserfigur (Spieltest Akt 1, 8.12.2026)", () => {
  const karte = {
    layers: [
      {
        objects: [
          { type: "figur", name: "prattSteg", properties: [{ name: "amplatz", value: false }] },
        ],
      },
    ],
  };
  const figuren = [
    { kennung: "mapleFalls.prattSteg", dialog: "maple-falls-park.steg" },
    { kennung: "mapleFalls.juno", dialog: "maple-falls-park.juno" },
  ];

  it("findet die Figur der Karte mit demselben Dialog", () => {
    expect(ausloeserfigur(figuren, "mapleFalls", karte, "maple-falls-park.steg")).toBe("prattSteg");
  });

  it("nichts, wenn die Figur nicht auf der Karte steht oder kein Dialog passt", () => {
    expect(
      ausloeserfigur(figuren, "mapleFalls", { layers: [] }, "maple-falls-park.steg"),
    ).toBeUndefined();
    expect(ausloeserfigur(figuren, "mapleFalls", karte, "maple-falls-park.plakat")).toBeUndefined();
  });
});
