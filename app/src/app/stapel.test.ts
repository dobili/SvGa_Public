/** Tests für die Navigation als Stapel (Konzept 6.6). */
import { describe, expect, it } from "vitest";
import { bereichDerStartansicht, istHauptseite, neuerStapel, oben, schritt } from "./stapel";

describe("Navigationsstapel", () => {
  it("öffnet, ersetzt und geht zurück", () => {
    let stapel = neuerStapel("buch");
    stapel = schritt(stapel, {
      art: "navigiere",
      ansicht: { bildschirm: "abbildung", nummer: "1.26" },
    });
    stapel = schritt(stapel, {
      art: "ersetze",
      ansicht: { bildschirm: "abbildung", nummer: "1.27" },
    });
    expect(oben(stapel)).toEqual({ bildschirm: "abbildung", nummer: "1.27" });
    expect(stapel.ansichten).toHaveLength(2);
    stapel = schritt(stapel, { art: "zurueck" });
    expect(oben(stapel)).toEqual({ bildschirm: "buch" });
  });

  it("zurück auf der untersten Ansicht ändert nichts", () => {
    const stapel = neuerStapel("ich");
    expect(schritt(stapel, { art: "zurueck" })).toBe(stapel);
  });

  it("ein Bereichswechsel beginnt einen neuen Stapel", () => {
    let stapel = neuerStapel("buch");
    stapel = schritt(stapel, {
      art: "navigiere",
      ansicht: { bildschirm: "abbildung", nummer: "1.1" },
    });
    stapel = schritt(stapel, { art: "bereich", bereich: "training" });
    expect(stapel.ansichten).toEqual([{ bildschirm: "training" }]);
  });

  it("erkennt die Startseite eines Bereichs (Sprünge aus Startwahl und Tour, Fehlertest f3)", () => {
    expect(bereichDerStartansicht({ bildschirm: "ich" })).toBe("ich");
    expect(bereichDerStartansicht({ bildschirm: "spielen" })).toBe("spielen");
    expect(bereichDerStartansicht({ bildschirm: "spielen", seite: "gegner" })).toBeNull();
    expect(bereichDerStartansicht({ bildschirm: "kapitel", nummer: 0 })).toBeNull();
    expect(bereichDerStartansicht({ bildschirm: "einstellungen" })).toBeNull();
  });
});

describe("istHauptseite", () => {
  it("gilt für die erste Ansicht aller fünf Reiter und für nichts darüber", () => {
    for (const bereich of ["buch", "training", "spielen", "nachschlagen", "ich"] as const) {
      const stapel = neuerStapel(bereich);
      expect(istHauptseite(stapel)).toBe(true);
      const trainer = { bildschirm: "trainer", kennung: "taktik" } as const;
      expect(istHauptseite(schritt(stapel, { art: "navigiere", ansicht: trainer }))).toBe(false);
      expect(istHauptseite(schritt(stapel, { art: "ersetze", ansicht: trainer }))).toBe(false);
    }
  });
});
