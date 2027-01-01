/** Prüft den Filter nach Namen für die Auswahllisten der Eröffnungen (Wunsch des Autors, 1.1.2027). */
import { describe, expect, it } from "vitest";
import { istGefiltert, passtZumNamen } from "./namensfilter";

describe("Filter nach Namen", () => {
  it("findet Teile des Namens ohne Groß- und Kleinschreibung", () => {
    expect(passtZumNamen("london", "London System", "London-System")).toBe(true);
    expect(passtZumNamen("London", "Italienische Partie")).toBe(false);
  });
  it("übergeht Umlaute, Akzente, Bindestriche und Apostrophe", () => {
    expect(passtZumNamen("konigs", "Königsgambit")).toBe(true);
    expect(passtZumNamen("caro kann", "Caro-Kann")).toBe(true);
    expect(passtZumNamen("queens pawn", "Queen's Pawn Game")).toBe(true);
    expect(passtZumNamen("grunfeld", "Grünfeld-Verteidigung")).toBe(true);
  });
  it("verlangt alle Wörter, in beliebiger Folge und über beide Namen", () => {
    expect(passtZumNamen("evans italienisch", "Italian Game: Evans Gambit", "Italienische")).toBe(
      true,
    );
    expect(passtZumNamen("evans spanisch", "Italian Game: Evans Gambit")).toBe(false);
  });
  it("ohne Text passt alles, Leerzeichen zählen nicht", () => {
    expect(passtZumNamen("  ", "Irgendwas")).toBe(true);
    expect(istGefiltert("  ")).toBe(false);
    expect(istGefiltert("l")).toBe(true);
  });
});
