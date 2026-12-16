/**
 * Tests der Variantenpartien der App (spiel/variantenstart.ts, spiel/appvariante.ts): Einstellung
 * aus der Wahl, Stärke und Stufe, Lesen aus dem Speicher und die Variante einer Einstellung.
 */
import { describe, expect, it } from "vitest";
import { appvarianteAus, varianteDerEinstellung, variantenelo } from "./appvariante";
import { besprechbarePartie } from "./besprechbar";
import { neuePartie, varianteDer } from "./partie";
import {
  eloDerStaerke,
  farbeDerWahl,
  stufeZurElo,
  varianteneinstellung,
  type Variantenwahl,
} from "./variantenstart";

const WAHL: Variantenwahl = {
  kennung: "dreischach",
  gegner: "engine",
  staerke: "mittel",
  farbe: "white",
  uhr: null,
};

describe("Einstellung einer Variantenpartie", () => {
  it("Drei-Schach, Mittel: Variante mit Elo 900, Stufe 3, nicht gewertet, ohne Hilfen", () => {
    const e = varianteneinstellung(WAHL, () => 0, "Gegner");
    expect(e?.variante).toEqual({ kennung: "dreischach", elo: 900 });
    expect(e?.stufe).toBe(3);
    expect(e?.gewertet).toBe(false);
    expect(e?.hilfen).toEqual({ symbole: false, werkzeuge: false });
    expect(e && varianteDerEinstellung(e)).toBe("dreischach");
    expect(e && variantenelo(e)).toBe(900);
  });

  it("Blindschach spielt gegen die Stufe der App (Elo null) und lässt sich besprechen", () => {
    const e = varianteneinstellung({ ...WAHL, kennung: "blind", staerke: "stark" }, () => 0, "x");
    expect(e?.variante).toEqual({ kennung: "blind", elo: null });
    expect(e?.stufe).toBe(4);
    expect(e && besprechbarePartie(e)).toBe(true);
  });

  it("Varianten mit eigenen Regeln werden nicht besprochen", () => {
    const e = varianteneinstellung(WAHL, () => 0, "x");
    expect(e && besprechbarePartie(e)).toBe(false);
  });

  it("Schach960 lost eine gemischte Grundreihe aus, die Partie beginnt", () => {
    const e = varianteneinstellung({ ...WAHL, kennung: "schach960" }, () => 0.42, "x");
    expect(e?.startFen).not.toBe("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    const partie = e && neuePartie(e, "p1", "2026-12-14T10:00:00Z");
    expect(partie && varianteDer(partie)).toBe("schach960");
  });

  it("unbekannte Variante ergibt keine Einstellung", () => {
    expect(varianteneinstellung({ ...WAHL, kennung: "xyz" }, () => 0, "x")).toBeNull();
  });

  it("Stärken, Stufen und Farbe", () => {
    expect(eloDerStaerke("leicht")).toBe(600);
    expect(eloDerStaerke("sehrStark")).toBe(1600);
    expect(stufeZurElo(1600)).toBe(5);
    expect(stufeZurElo(50)).toBe(1);
    expect(farbeDerWahl("zufall", () => 0.3)).toBe("white");
    expect(farbeDerWahl("zufall", () => 0.7)).toBe("black");
    expect(farbeDerWahl("black", () => 0.1)).toBe("black");
  });
});

describe("Variante aus dem Speicher", () => {
  it("liest bekannte Varianten und eine gültige Elo", () => {
    expect(appvarianteAus({ kennung: "atomschach", elo: 1400 })).toEqual({
      variante: { kennung: "atomschach", elo: 1400 },
    });
    expect(appvarianteAus({ kennung: "blind", elo: null })).toEqual({
      variante: { kennung: "blind", elo: null },
    });
  });

  it("verwirft Unbekanntes und kaputte Angaben", () => {
    expect(appvarianteAus({ kennung: "xyz", elo: 900 })).toEqual({});
    expect(appvarianteAus("dreischach")).toEqual({});
    expect(appvarianteAus(undefined)).toEqual({});
    expect(appvarianteAus({ kennung: "dreischach", elo: 99999 })).toEqual({
      variante: { kennung: "dreischach", elo: null },
    });
  });

  it("die Variante des Abenteuers gilt weiter", () => {
    expect(varianteDerEinstellung({ abenteuer: { kennung: "jo", variante: "drache" } })).toBe(
      "drache",
    );
    expect(varianteDerEinstellung({})).toBeUndefined();
  });
  it("gegen einen zweiten Spieler: kein Bot, Weiß unten, ohne Elo", () => {
    const e = varianteneinstellung({ ...WAHL, gegner: "mensch", farbe: "black" }, () => 0, "x");
    expect(e?.gegner).toBe("mensch");
    expect(e?.eigeneFarbe).toBe("white");
    expect(e?.variante).toEqual({ kennung: "dreischach", elo: null });
    expect(e?.gewertet).toBe(false);
  });
});
