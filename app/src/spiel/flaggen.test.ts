/**
 * Tests für spiel/flaggen.ts: wann der Bully auf Zeit spielt und welchen Zug er dann nimmt.
 */
import { describe, expect, it } from "vitest";
import {
  flaggBedenkzeit,
  flaggt,
  flaggteil,
  flaggzug,
  FLAGGZUG_MS,
  nurNochKoenig,
  uhrZumFlaggen,
} from "./flaggen";
import { partieendeDurchZeit } from "./ergebnis";

const immer = () => 0;
const nie = () => 0.99;

describe("uhrZumFlaggen", () => {
  it("greift mit viel mehr Zeit, wenn der Leser knapp ist", () => {
    expect(uhrZumFlaggen(130_000, 40_000)).toBe(true);
  });
  it("greift nicht ohne Vorsprung, ohne Uhr oder wenn der Leser noch viel hat", () => {
    expect(uhrZumFlaggen(50_000, 40_000)).toBe(false);
    expect(uhrZumFlaggen(null, 40_000)).toBe(false);
    expect(uhrZumFlaggen(170_000, 100_000)).toBe(false);
  });
});

describe("flaggt", () => {
  it("nur mit klar schlechterer Stellung", () => {
    expect(flaggt(130_000, 40_000, -3.4)).toBe(true);
    expect(flaggt(130_000, 40_000, -0.8)).toBe(false);
  });
});

describe("flaggBedenkzeit", () => {
  it("bleibt zwischen den Grenzen", () => {
    expect(flaggBedenkzeit(immer)).toBe(FLAGGZUG_MS[0]);
    expect(flaggBedenkzeit(() => 1)).toBe(FLAGGZUG_MS[1]);
  });
});

describe("nurNochKoenig", () => {
  it("erkennt den nackten König und blockierte Bauern", () => {
    expect(nurNochKoenig("7k/8/6QK/8/8/8/8/8 b - - 0 1")).toBe(true);
    expect(nurNochKoenig("7k/7p/7P/8/8/8/8/4K2Q b - - 0 1")).toBe(true);
    expect(nurNochKoenig("7k/6p1/8/8/8/8/8/3QK3 b - - 0 1")).toBe(false);
    expect(nurNochKoenig("6rk/8/8/8/8/8/8/4K2Q b - - 0 1")).toBe(false);
  });
});

describe("flaggteil", () => {
  it("liest nur gültige Flaggarten", () => {
    expect(flaggteil("schach")).toEqual({ flagg: "schach" });
    expect(flaggteil("unsinn")).toEqual({});
    expect(flaggteil(undefined)).toEqual({});
  });
});

describe("flaggzug", () => {
  // Schwarz am Zug gegen die Dame: Ta1+ ist ein Schach, Kf8 ruhig, h5 ein Bauernzug.
  const fen = "r5k1/7p/8/8/3Q4/8/6PP/7K b - - 0 1";

  it("nimmt aus Trotz ein sicheres Schach", () => {
    const k = [
      { uci: "a8a1", wert: -3.4 },
      { uci: "g8f8", wert: -3.3 },
    ];
    expect(flaggzug(fen, k, immer)).toEqual({ uci: "a8a1", art: "schach" });
  });

  it("mauert sonst mit einem ruhigen Figurenzug", () => {
    const k = [
      { uci: "a8a1", wert: -3.4 },
      { uci: "g8f8", wert: -3.3 },
      { uci: "h7h5", wert: -3.5 },
    ];
    expect(flaggzug(fen, k, nie)).toEqual({ uci: "g8f8", art: "mauern" });
  });

  it("lässt unsichere Züge weg", () => {
    const k = [
      { uci: "h7h5", wert: -3.0 },
      { uci: "a8a1", wert: -6.5 },
    ];
    expect(flaggzug(fen, k, immer)).toEqual({ uci: "h7h5", art: "sicher" });
  });

  it("sucht mit dem nackten König die Ecke (Patt)", () => {
    // Schwarz: König e5 allein gegen Dame und König; die Wahl geht auf den Zug mit den
    // wenigsten freien Feldern danach (Kf5 geht nicht, die Dame deckt f5).
    const nackt = "8/8/8/4k3/8/8/8/KQ6 b - - 0 1";
    const k = [
      { uci: "e5d5", wert: -20 },
      { uci: "e5e6", wert: -20 },
      { uci: "e5f5", wert: -20 },
    ];
    const zug = flaggzug(nackt, k, immer);
    expect(zug?.art).toBe("patt");
  });

  it("gibt null ohne gültige Kandidaten", () => {
    expect(flaggzug(fen, [{ uci: "e2e4", wert: 0 }], immer)).toBeNull();
  });
});

describe("Zeit gegen einen Bully ohne Mattmaterial", () => {
  // Regel: Wer die Zeit überschreitet, verliert, außer der Gegner kann nicht mehr mattsetzen.
  // Ein Bully mit nacktem König (er sucht dann das Patt) gewinnt also nie auf Zeit.
  it("ist remis, wenn der Leser die Zeit überschreitet und der Bully nur den König hat", () => {
    const fen = "7k/8/8/8/8/8/5QPP/6K1 w - - 0 1";
    expect(nurNochKoenig(fen.replace(" w ", " b "))).toBe(true);
    expect(partieendeDurchZeit(fen, "white")).toEqual({ art: "zeitRemis" });
  });

  it("ist verloren, wenn der Bully noch einen Turm hat", () => {
    const fen = "r6k/8/8/8/8/8/5QPP/6K1 w - - 0 1";
    expect(partieendeDurchZeit(fen, "white")).toEqual({ art: "zeit", sieger: "black" });
  });
});
