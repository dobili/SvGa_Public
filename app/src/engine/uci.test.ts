/** Tests für das Lesen der Engine-Ausgaben und die Bewertung in Worten (Konzept 8.1). */
import { describe, expect, it } from "vitest";
import {
  leseBesterZug,
  leseInfozeile,
  merkeZeile,
  ordneVarianten,
  type Zeilenspeicher,
} from "./uci";
import { wertAlsZahl, wertInWorten } from "./wertInWorten";

describe("leseInfozeile", () => {
  it("liest Tiefe, Variante und Wert", () => {
    const info = leseInfozeile(
      "info depth 12 seldepth 18 multipv 2 score cp 34 nodes 1000 nps 250000 time 4 pv e2e4 e7e5",
      true,
    );
    expect(info).toEqual({
      tiefe: 12,
      knotenJeSekunde: 250000,
      variante: { nummer: 2, wert: { art: "bauern", bauern: 0.34 }, zuege: ["e2e4", "e7e5"] },
    });
  });

  it("dreht den Wert, wenn Schwarz am Zug ist", () => {
    const info = leseInfozeile("info depth 5 score cp -25 pv c5d4", false);
    expect(info?.variante.wert).toEqual({ art: "bauern", bauern: 0.25 });
  });

  it("liest Matt aus Sicht von Weiß", () => {
    expect(leseInfozeile("info depth 5 score mate 2 pv d1h5", false)?.variante.wert).toEqual({
      art: "matt",
      zuege: -2,
    });
  });

  it("übergeht Zwischenstände und Zeilen ohne Variante", () => {
    expect(leseInfozeile("info depth 5 score cp 10 lowerbound pv e2e4", true)).toBeNull();
    expect(leseInfozeile("info string NNUE evaluation", true)).toBeNull();
  });
});

describe("leseBesterZug", () => {
  it("liest den Zug, (none) und andere Zeilen", () => {
    expect(leseBesterZug("bestmove e2e4 ponder e7e5")).toBe("e2e4");
    expect(leseBesterZug("bestmove (none)")).toBeNull();
    expect(leseBesterZug("readyok")).toBeUndefined();
  });
});

describe("wertInWorten", () => {
  it.each([
    [0.25, "ausgeglichen", "+0,25"],
    [0.5, "Weiß steht leicht besser", "+0,50"],
    [-1.4, "Schwarz steht deutlich besser", "−1,40"],
    [3.1, "Weiß steht auf Gewinn", "+3,10"],
  ])("%d Bauern", (bauern, worte, zahl) => {
    expect(wertInWorten({ art: "bauern", bauern })).toBe(worte);
    expect(wertAlsZahl({ art: "bauern", bauern })).toBe(zahl);
  });

  it("Matt", () => {
    expect(wertInWorten({ art: "matt", zuege: -3 })).toBe("Matt in 3 für Schwarz");
    expect(wertAlsZahl({ art: "matt", zuege: 2 })).toBe("#2");
  });
});

describe("ordneVarianten", () => {
  /** Sammelt Infozeilen wie der Engine-Dienst und nennt danach die ersten Züge. */
  const ersteZuege = (zeilen: readonly string[], anzahl: number) => {
    const speicher: Zeilenspeicher = new Map();
    for (const zeile of zeilen) {
      const info = leseInfozeile(zeile, true);
      if (info) merkeZeile(speicher, info);
    }
    return ordneVarianten(speicher, anzahl).map((v) => `${v.nummer} ${v.zuege[0] ?? ""}`);
  };

  it("verliert keinen Zug, wenn zwei mitten in einer Tiefe den Platz tauschen (Abb. 12.1)", () => {
    const zeilen = [
      "info depth 14 multipv 1 score cp 500 pv d3h7",
      "info depth 14 multipv 2 score cp 480 pv d2b1",
      "info depth 14 multipv 3 score cp 100 pv a2a3",
      "info depth 15 multipv 1 score cp 520 pv d2b1",
    ];
    expect(ersteZuege(zeilen, 3)).toEqual(["1 d2b1", "2 d3h7", "3 a2a3"]);
  });

  it("folgt der letzten Reihenfolge der Engine, auch wenn sie eine kleinere Tiefe nennt", () => {
    const zeilen = [
      "info depth 15 multipv 1 score cp 100 pv f1e1",
      "info depth 14 multipv 2 score cp 300 pv d3h7",
      "info depth 14 multipv 1 score cp 300 pv d3h7",
      "info depth 15 multipv 2 score cp 100 pv f1e1",
    ];
    expect(ersteZuege(zeilen, 2)).toEqual(["1 d3h7", "2 f1e1"]);
  });

  it("nennt höchstens die verlangte Zahl, die tiefsten Zeilen zuerst", () => {
    const zeilen = [
      "info depth 5 multipv 1 score cp 30 pv e2e4",
      "info depth 6 multipv 1 score cp 35 pv d2d4",
    ];
    expect(ersteZuege(zeilen, 1)).toEqual(["1 d2d4"]);
  });
});
