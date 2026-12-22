/** Tests der Suche in den Bildunterschriften mit den echten Buchdaten (Kapitel 1 und 7). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sucheAbbildungen, unterschriftstext } from "./abbildungssuche";
import type { Kapitel } from "./laden";

function lies(sprache: string, datei: string): Kapitel {
  const pfad = new URL(`../../public/daten/${sprache}/a1/${datei}.json`, import.meta.url);
  return JSON.parse(readFileSync(pfad, "utf8")) as Kapitel;
}

describe("Suche nach Abbildungen", () => {
  const kapitel = [lies("de", "kap01"), lies("de", "kap07")];

  it("findet Wörter der Unterschrift ohne Rücksicht auf Groß- und Kleinschreibung", () => {
    const treffer = sucheAbbildungen(kapitel, "FESSELUNG");
    expect(treffer.length).toBeGreaterThan(0);
    for (const a of treffer)
      expect(`${unterschriftstext(a)} ${a.abschnitt?.titel ?? ""}`.toLowerCase()).toContain(
        "fesselung",
      );
  });

  it("mehrere Wörter grenzen ein, in beliebiger Reihenfolge", () => {
    const eins = sucheAbbildungen(kapitel, "läufer");
    const beide = sucheAbbildungen(kapitel, "springer läufer").map((a) => a.id);
    expect(beide.length).toBeGreaterThan(0);
    expect(beide.length).toBeLessThan(eins.length);
    expect(sucheAbbildungen(kapitel, "läufer springer").map((a) => a.id)).toEqual(beide);
  });

  it("Nummer oder ihr Anfang", () => {
    expect(sucheAbbildungen(kapitel, "7.")).toHaveLength(kapitel[1]?.abbildungen.length ?? 0);
    expect(sucheAbbildungen(kapitel, "7.12").map((a) => a.id)).toEqual(["7.12"]);
  });

  it("ein Zeichen oder nichts sucht nicht, Unbekanntes findet nichts", () => {
    expect(sucheAbbildungen(kapitel, " f ")).toEqual([]);
    expect(sucheAbbildungen(kapitel, "")).toEqual([]);
    expect(sucheAbbildungen(kapitel, "xyzquark")).toEqual([]);
  });

  it("geht auch mit den englischen Daten", () => {
    expect(sucheAbbildungen([lies("en", "kap07")], "pin").length).toBeGreaterThan(0);
  });
});
