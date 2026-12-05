/**
 * Tests der Texte zu geholten Partien (Funktion E): Bedenkzeit wie auf den Plattformen.
 */
import { describe, expect, it } from "vitest";
import { bedenkzeitText } from "./abruftexte";

describe("bedenkzeitText", () => {
  it("schreibt Minuten und Zuschlag, kurze Zeiten als Bruch, Tagespartien als Fernschach", () => {
    expect(bedenkzeitText({ art: "uhr", grundSekunden: 180, zuschlagSekunden: 2 })).toBe("3+2");
    expect(bedenkzeitText({ art: "uhr", grundSekunden: 30, zuschlagSekunden: 0 })).toBe("½+0");
    expect(bedenkzeitText({ art: "uhr", grundSekunden: 90, zuschlagSekunden: 1 })).toBe("1,5+1");
    expect(bedenkzeitText({ art: "fern" })).toBe("Fernschach");
    expect(bedenkzeitText(null)).toBe("");
  });
});
