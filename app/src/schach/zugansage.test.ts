/** Tests der Zugansage für Bildschirmleser (zugansage.ts, Prüfung rv2, 12/2026). */
import { afterEach, describe, expect, it } from "vitest";
import { ladeSprache, setzeSprache } from "../i18n/sprache";
import { zugansage, zugansageText } from "./zugansage";

const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const NACH_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";

describe("zugansage", () => {
  afterEach(() => {
    setzeSprache("de");
  });

  it("sagt einen gewöhnlichen Zug an", () => {
    expect(zugansage(GRUND, NACH_E4, "e2", "e4")).toEqual({ farbe: "w", san: "e4", ende: null });
  });

  it("erkennt Matt (Narrenmatt: 1. f3 e5 2. g4 Dh4#)", () => {
    const vorher = "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2";
    const nachher = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
    const ansage = zugansage(vorher, nachher, "d8", "h4");
    expect(ansage).toEqual({ farbe: "b", san: "Qh4", ende: "matt" });
    expect(ansage && zugansageText(ansage)).toBe("Schwarz: Dh4, Matt");
  });

  it("erkennt Schach, Rochade und Umwandlung", () => {
    const schach = zugansage(
      "4k3/8/8/8/8/8/8/R3K3 w Q - 0 1",
      "R3k3/8/8/8/8/8/8/4K3 b - - 1 1",
      "a1",
      "a8",
    );
    expect(schach).toEqual({ farbe: "w", san: "Ra8", ende: "schach" });
    const rochade = zugansage(
      "4k3/8/8/8/8/8/8/4K2R w K - 0 1",
      "4k3/8/8/8/8/8/8/5RK1 b - - 1 1",
      "e1",
      "g1",
    );
    expect(rochade?.san).toBe("O-O");
    const umwandlung = zugansage(
      "k7/4P3/8/8/8/8/8/K7 w - - 0 1",
      "k3N3/8/8/8/8/8/8/K7 b - - 0 1",
      "e7",
      "e8",
    );
    expect(umwandlung?.san).toBe("e8=N");
  });

  it("schweigt bei einem Sprung, der kein Zug ist", () => {
    expect(zugansage(GRUND, NACH_E4, "d2", "d4")).toBeNull();
    expect(zugansage(GRUND, GRUND, "e2", "e4")).toBeNull();
  });

  it("spricht in der Sprache der Oberfläche", async () => {
    const ansage = { farbe: "b", san: "Nf6", ende: "schach" } as const;
    expect(zugansageText(ansage)).toBe("Schwarz: Sf6, Schach");
    await ladeSprache("en");
    setzeSprache("en");
    expect(zugansageText(ansage)).toBe("Black: Nf6, check");
    expect(zugansageText({ ...ansage, ende: null })).toBe("Black: Nf6");
  });
});
