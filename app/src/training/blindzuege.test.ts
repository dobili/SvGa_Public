/**
 * Tests der Übung „Blind ziehen“ (Blindschach): Lesen der Eingabe in deutscher und englischer
 * Notation, Auswahl kurzer Aufgaben aus dem Taktiktrainer, Stufen und Prüfung der Lösung.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Taktikdaten } from "../daten/trainerdaten";
import { blindaufgaben, blindrunde, blindstufe, eigeneZuege, leseBlindzug, steine } from "./blindzuege";
import { pruefeTaktikzug } from "./taktiktrainer";
import { festerZufall } from "./zufall";

const DATEI = new URL("../../../inhalte/de/trainer/taktik.json", import.meta.url);
const daten = JSON.parse(readFileSync(DATEI, "utf8")) as Taktikdaten;
const GRUNDREIHE = "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1";
const ZWEI_TUERME = "6k1/5ppp/8/8/8/8/5PPP/R4RK1 w - - 0 1";
const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const ROCHADE = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";
const RUNDE = 5;

describe("Zug ohne Brett lesen", () => {
  it("deutsch und englisch, mit und ohne x und Schachzeichen", () => {
    for (const eingabe of ["Td8", "Txd8", "Td8#", "Rd8", "1. Td8!", " td8 ".replace("t", "T")])
      expect(leseBlindzug(GRUNDREIHE, eingabe)).toEqual({ art: "zug", san: "Rd8#" });
    expect(leseBlindzug(GRUNDSTELLUNG, "Sf3")).toEqual({ art: "zug", san: "Nf3" });
    expect(leseBlindzug(GRUNDSTELLUNG, "e4")).toEqual({ art: "zug", san: "e4" });
  });

  it("Rochade als 0-0 und O-O", () => {
    expect(leseBlindzug(ROCHADE, "0-0")).toEqual({ art: "zug", san: "O-O" });
    expect(leseBlindzug(ROCHADE, "O-O-O")).toEqual({ art: "zug", san: "O-O-O" });
  });

  it("leer, unmöglich, mehrdeutig", () => {
    expect(leseBlindzug(GRUNDREIHE, "  ")).toEqual({ art: "leer" });
    expect(leseBlindzug(GRUNDREIHE, "Th8")).toEqual({ art: "unmoeglich" });
    expect(leseBlindzug(GRUNDREIHE, "xyz")).toEqual({ art: "unmoeglich" });
    expect(leseBlindzug(ZWEI_TUERME, "Td1")).toEqual({ art: "mehrdeutig" });
    expect(leseBlindzug(ZWEI_TUERME, "Tad1")).toEqual({ art: "zug", san: "Rad1" });
  });
});

describe("Aufgaben für „Blind ziehen“", () => {
  it("Steine, eigene Züge und Stufe", () => {
    expect(steine(GRUNDREIHE)).toBe(9);
    expect(eigeneZuege(["Rh1+", "Kd2", "Rxa1"])).toBe(2);
    const aufgabe = daten.aufgaben.find((a) => a.id === "taktik-b-7.6");
    if (!aufgabe) throw new Error("Abb. 7.6 fehlt");
    expect(blindstufe(aufgabe)).toBe("leicht");
  });

  it("nur kurze Aufgaben, jede Stufe vorhanden", () => {
    const alle = blindaufgaben(daten.aufgaben);
    expect(alle.length).toBeGreaterThan(100);
    for (const b of alle) expect(eigeneZuege(b.aufgabe.loesung)).toBeLessThanOrEqual(2);
    expect(new Set(alle.map((b) => b.stufe))).toEqual(new Set(["leicht", "mittel", "schwer"]));
  });

  it("eine Runde der Stufe lässt sich mit der Lösung blind lösen", () => {
    for (const stufe of ["leicht", "mittel", "schwer"] as const) {
      const runde = blindrunde(daten.aufgaben, RUNDE, festerZufall(4), stufe);
      expect(runde).toHaveLength(RUNDE);
      for (const { zugaufgabe, stufe: s } of runde) {
        expect(s).toBe(stufe);
        const erster = zugaufgabe.linien[0]?.[0] ?? "";
        const gelesen = leseBlindzug(zugaufgabe.fen, erster);
        expect(gelesen.art).toBe("zug");
        if (gelesen.art === "zug")
          expect(pruefeTaktikzug(zugaufgabe, [], gelesen.san).art).not.toBe("falsch");
      }
    }
  });
});
