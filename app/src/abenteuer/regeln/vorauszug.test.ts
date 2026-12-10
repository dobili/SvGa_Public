/** Tests der Vorauszüge (regeln/vorauszug.ts, Bullies, 10.12.2026). */
import { describe, expect, it } from "vitest";
import { spieleVorauszug, vorauszuegeErlaubt, vorauszugsziele } from "./vorauszug";

const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/** Nach 1.e4 d5: Schwarz ist am Zug gewesen, jetzt Weiß; für den Vorauszug ist Schwarz am Zug. */
const NACH_D5 = "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2";

describe("Vorauszüge", () => {
  it("nur in Partien unter fünf Minuten und ohne Variante", () => {
    expect(vorauszuegeErlaubt(60_000)).toBe(true);
    expect(vorauszuegeErlaubt(180_000)).toBe(true);
    expect(vorauszuegeErlaubt(600_000)).toBe(false);
    expect(vorauszuegeErlaubt(null)).toBe(false);
    expect(vorauszuegeErlaubt(60_000, "atom")).toBe(false);
  });

  it("Ziele großzügig: Springer, Bauer mit Doppelschritt und Schlagfeldern, Turm durch Figuren", () => {
    expect(vorauszugsziele(GRUND, "g1", "white").sort()).toEqual(["e2", "f3", "h3"]);
    expect(vorauszugsziele(GRUND, "e2", "white").sort()).toEqual(["d3", "e3", "e4", "f3"]);
    expect(vorauszugsziele(GRUND, "a1", "white")).toContain("a8");
    expect(vorauszugsziele(GRUND, "e1", "white")).toEqual(expect.arrayContaining(["g1", "c1"]));
  });

  it("keine Ziele für fremde Figuren oder leere Felder", () => {
    expect(vorauszugsziele(GRUND, "g8", "white")).toEqual([]);
    expect(vorauszugsziele(GRUND, "e4", "white")).toEqual([]);
  });

  it("Wiederschlag: Vorauszug exd5 geht nach …d5, sonst verfällt er", () => {
    // Weiß hat e4 gespielt und exd5 vorgemerkt; Schwarz antwortet …d5.
    const nachGegenzug = "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2";
    expect(spieleVorauszug(nachGegenzug, { von: "e4", nach: "d5" })).toMatchObject({
      art: "gespielt",
      san: "exd5",
    });
    const nachSc6 = "r1bqkbnr/pppppppp/2n5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2";
    expect(spieleVorauszug(nachSc6, { von: "e4", nach: "d5" }).art).toBe("ungueltig");
  });

  it("vorgemerkt wird auch, wenn der Gegner gerade am Zug ist (Stellung mit Schwarz am Zug)", () => {
    expect(vorauszugsziele(NACH_D5, "e4", "white")).toEqual(expect.arrayContaining(["d5", "e5"]));
  });
});
