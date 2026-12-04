/**
 * Tests der Ziele beim Ausspielen (training/zielpartie.ts): Matt in N, Aufgabe der Engine,
 * gehaltenes Remis, gekippte Stellung, Auftrag aus einem Abbildungsziel.
 */
import { describe, expect, it } from "vitest";
import type { Abbildungsziel } from "../daten/trainerdaten";
import { AUFGABE_AB, auftragAusZiel, leserzuege, urteilNachLeserzug } from "./zielpartie";
import { HALTEN_ZUEGE } from "./endspieltrainer";

const MASSSTAB = { gewinnAb: 2, remisBis: 0.8 };
// Abb. 8.4: Dame gegen König, Weiß am Zug.
const DAMENMATT = "8/4k3/2Q5/8/3K4/8/8/8 w - - 0 1";

function ziel(teil: Partial<Abbildungsziel>): Abbildungsziel {
  return {
    abbildung: "8.4",
    fen: DAMENMATT,
    leser: "w",
    ziel: "gewinn",
    mattIn: null,
    quelle: "tablebase",
    wert: 94,
    ...teil,
  };
}

describe("leserzuege", () => {
  it("zählt die Züge der Seite am Zug, wenn sie beginnt", () => {
    const auftrag = auftragAusZiel(ziel({}));
    expect(leserzuege(auftrag, ["Qc5", "Ke6", "Ke4"])).toBe(2);
  });
});

describe("urteilNachLeserzug", () => {
  it("verfehlt „Matt in 2“ nach dem zweiten eigenen Zug ohne Matt", () => {
    const auftrag = auftragAusZiel(ziel({ ziel: "matt", mattIn: 2, wert: 98 }));
    expect(urteilNachLeserzug(auftrag, MASSSTAB, 97, ["Qc5"], null)).toBeNull();
    expect(urteilNachLeserzug(auftrag, MASSSTAB, 97, ["Qc5", "Ke6", "Qd5+"], null)).toEqual({
      art: "verfehlt",
      grund: "zuLang",
      gehalten: null,
    });
  });

  it("lässt die Engine bei klarem Gewinn aufgeben, wenn die Stellung anfangs knapper war", () => {
    const auftrag = auftragAusZiel(ziel({ wert: 4.2 }));
    expect(auftrag.aufgabeAb).toBe(AUFGABE_AB);
    expect(urteilNachLeserzug(auftrag, MASSSTAB, 5, ["Qc5"], null)).toBeNull();
    expect(urteilNachLeserzug(auftrag, MASSSTAB, AUFGABE_AB + 1, ["Qc5"], null)).toEqual({
      art: "erreicht",
      grund: "aufgabe",
    });
  });

  it("verlangt bei anfangs schon klar gewonnener Stellung das Matt selbst", () => {
    const auftrag = auftragAusZiel(ziel({ wert: 94 }));
    expect(auftrag.aufgabeAb).toBeNull();
    expect(urteilNachLeserzug(auftrag, MASSSTAB, 95, ["Qc5"], null)).toBeNull();
  });

  it("meldet eine gekippte Stellung mit dem Zug, der gehalten hätte", () => {
    const auftrag = auftragAusZiel(ziel({ wert: 4.2 }));
    expect(urteilNachLeserzug(auftrag, MASSSTAB, 0.3, ["Qc5"], "Qg6")).toEqual({
      art: "verfehlt",
      grund: "gekippt",
      gehalten: "Qg6",
    });
  });

  it("wertet beim Remisziel zwölf gehaltene Züge als erreicht", () => {
    const auftrag = auftragAusZiel(ziel({ ziel: "remis", wert: 0 }));
    const zuege = Array.from({ length: HALTEN_ZUEGE * 2 - 1 }, () => "Kd1");
    expect(urteilNachLeserzug(auftrag, MASSSTAB, 0, zuege.slice(0, -2), null)).toBeNull();
    expect(urteilNachLeserzug(auftrag, MASSSTAB, 0, zuege, null)).toEqual({
      art: "erreicht",
      grund: "gehalten",
    });
  });
});

describe("auftragAusZiel", () => {
  it("macht aus „matt“ ein Gewinnziel mit Zugzahl und ohne Aufgabe der Engine", () => {
    expect(auftragAusZiel(ziel({ ziel: "matt", mattIn: 3, wert: 97 }))).toEqual({
      fen: DAMENMATT,
      leser: "w",
      ziel: "gewinn",
      mattIn: 3,
      aufgabeAb: null,
    });
  });
});
