/**
 * Tests der begleitenden Kamera (oberwelt/begleitkamera.ts, Vorschlag des Autors, 3.12.2026):
 * Wen die Kamera begleitet, während „Weiter“ auf einen geführten Weg wartet.
 */
import { describe, expect, it } from "vitest";
import { begleitfigur } from "./begleitkamera";
import { wegauftraege } from "./gefuehrterweg";

const HELD = { x: 100, y: 100 };
const LAGEN: Record<string, { x: number; y: number }> = {
  victor: { x: 580, y: 120 },
  dash: { x: 130, y: 100 },
};
const lage = (name: string) => LAGEN[name] ?? null;

describe("begleitfigur", () => {
  it("begleitet die wartende Figur (Silicon Bay: {rivale} über den Platz)", () => {
    expect(begleitfigur(wegauftraege("victor>held"), false, lage, HELD)).toBe("victor");
  });

  it("von mehreren die am weitesten entfernte", () => {
    expect(begleitfigur(wegauftraege("dash>held;victor>held"), false, lage, HELD)).toBe("victor");
  });

  it("ein #schwenk der Zeile hat Vorrang", () => {
    expect(begleitfigur(wegauftraege("victor>held"), true, lage, HELD)).toBeNull();
  });

  it("geht der Held selbst, folgt die Kamera ihm wie bisher", () => {
    expect(begleitfigur(wegauftraege("held>dash;victor>held"), false, lage, HELD)).toBeNull();
  });

  it("nur nebenbei: die Figur, wenn erzählt wird oder sie selbst spricht (Ghost Town, Saloon)", () => {
    const weg = wegauftraege("victor>saloonTuer>nebenbei");
    expect(begleitfigur(weg, false, lage, HELD, "erzaehler")).toBe("victor");
    expect(begleitfigur(weg, false, lage, HELD, "victor")).toBe("victor");
    expect(begleitfigur(weg, false, lage, HELD, "juno")).toBeNull();
    expect(begleitfigur(wegauftraege("held>dash>nebenbei"), false, lage, HELD, "erzaehler")).toBe(
      null,
    );
  });

  it("Wege nebenbei und Figuren, die nicht auf der Karte stehen, zählen nicht", () => {
    expect(begleitfigur(wegauftraege("victor>held>nebenbei"), false, lage, HELD, "juno")).toBe(
      null,
    );
    expect(begleitfigur(wegauftraege("mama>bigJoe"), false, lage, HELD)).toBeNull();
    expect(begleitfigur(wegauftraege("held>dash>nebenbei;victor>held"), false, lage, HELD)).toBe(
      "victor",
    );
  });
});
