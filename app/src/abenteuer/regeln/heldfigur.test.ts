/** Tests zu regeln/heldfigur.ts: Lesen der gewählten Figur, Ersatz für alte Stände. */
import { describe, expect, it } from "vitest";
import { ERSATZFIGUR, gehoertZurFigur, heldbogenpfad, heldfigurAus } from "./heldfigur";
import { abenteuerstandAus, leererAbenteuerstand } from "./spielstand";

describe("heldfigur", () => {
  it("liest die Heldin und fällt sonst auf den Helden zurück", () => {
    expect(heldfigurAus("heldin-0")).toBe("heldin-0");
    expect(heldfigurAus("held-0")).toBe("held-0");
    expect(heldfigurAus(undefined)).toBe(ERSATZFIGUR);
    expect(heldfigurAus("drache")).toBe(ERSATZFIGUR);
  });

  it("nennt den Bogen im Paket", () => {
    expect(heldbogenpfad("heldin-0")).toBe("figuren/heldin-0.png");
  });

  it("legt den Stand mit der gewählten Figur an und liest alte Stände als Held", () => {
    const neu = leererAbenteuerstand(new Date(0), "Kim", null, false, "heldin-0");
    expect(abenteuerstandAus(neu)?.held.figur).toBe("heldin-0");
    const alt = { ...neu, held: { name: "Kim", variante: 0 } };
    expect(abenteuerstandAus(alt)?.held).toEqual({ name: "Kim", figur: "held-0" });
  });

  it("lädt von den Szenenbildern nur die Fassung der gewählten Figur", () => {
    const held = { pfad: "bilder/bruecke-zeugnis.held.webp" };
    const heldin = { pfad: "bilder/sammlung-wanderer.heldin.en.webp" };
    expect(gehoertZurFigur(held, "held-0")).toBe(true);
    expect(gehoertZurFigur(held, "heldin-0")).toBe(false);
    expect(gehoertZurFigur(heldin, "heldin-0")).toBe(true);
    expect(gehoertZurFigur(heldin, null)).toBe(false);
    expect(gehoertZurFigur({ pfad: "bilder/busfahrt.webp" }, null)).toBe(true);
    const grund = { pfad: "bilder/bruecke-zeugnis.webp", ersetzt: true };
    expect(gehoertZurFigur(grund, "held-0")).toBe(false);
    expect(gehoertZurFigur({ pfad: "figuren32/heldin-0.webp" }, "held-0")).toBe(true);
  });

  it("behält die Spieluhr beim Lesen (Befund 23.11.2026)", () => {
    const neu = leererAbenteuerstand(new Date(0), "Kim", null, false);
    expect(abenteuerstandAus({ ...neu, spieluhr: 1620 })?.spieluhr).toBe(1620);
    expect(abenteuerstandAus({ ...neu, spieluhr: "abends" })?.spieluhr).toBeUndefined();
  });
});
