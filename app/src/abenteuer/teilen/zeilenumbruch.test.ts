/**
 * Tests des Zeilenumbruchs für die Leinwand: Umbruch an Leerzeichen und die Wahl der
 * Schriftgröße, bei der ein Satz in die erlaubten Zeilen passt.
 */
import { describe, expect, it } from "vitest";
import { passendeSchrift, umbrich } from "./zeilenumbruch";

/** Zehn Einheiten je Zeichen. */
const messe = (text: string) => text.length * 10;
/** Breite eines Zeichens wächst mit der Schriftgröße (halbe Größe je Zeichen). */
const messeBei = (groesse: number) => (text: string) => (text.length * groesse) / 2;
const GRENZEN = { groesse: 52, kleinste: 30, schritt: 2, hoechstens: 2 };

describe("umbrich", () => {
  it("lässt kurzen Text auf einer Zeile", () => {
    expect(umbrich("Kim hat gewonnen.", 400, messe)).toEqual(["Kim hat gewonnen."]);
  });

  it("bricht an Leerzeichen um", () => {
    expect(umbrich("Kim hat Coach Delgado besiegt.", 210, messe)).toEqual([
      "Kim hat Coach Delgado",
      "besiegt.",
    ]);
  });

  it("lässt ein zu langes Wort ganz und gibt für leeren Text keine Zeile", () => {
    expect(umbrich("Donaudampfschifffahrt ahoi", 100, messe)).toEqual([
      "Donaudampfschifffahrt",
      "ahoi",
    ]);
    expect(umbrich("  ", 100, messe)).toEqual([]);
  });
});

describe("passendeSchrift", () => {
  it("bleibt bei der größten Schrift, wenn der Satz passt", () => {
    const satz = passendeSchrift("Kim hat Coach Delgado besiegt.", 864, GRENZEN, messeBei);
    expect(satz).toEqual({ groesse: 52, zeilen: ["Kim hat Coach Delgado besiegt."] });
  });

  it("verkleinert, bis der Satz in zwei Zeilen passt", () => {
    const lang = "Alexandra-Marie hat Professor Okafor in der Bibliothek von Cedar Creek besiegt.";
    const satz = passendeSchrift(lang, 864, GRENZEN, messeBei);
    expect(satz.zeilen).toHaveLength(2);
    expect(satz.groesse).toBeLessThan(52);
    for (const z of satz.zeilen) expect(messeBei(satz.groesse)(z)).toBeLessThanOrEqual(864);
  });

  it("hört bei der kleinsten Schrift auf und schneidet nichts ab", () => {
    const satz = passendeSchrift("eins zwei drei vier fünf sechs", 60, GRENZEN, messeBei);
    expect(satz.groesse).toBe(30);
    expect(satz.zeilen.join(" ")).toBe("eins zwei drei vier fünf sechs");
  });
});
