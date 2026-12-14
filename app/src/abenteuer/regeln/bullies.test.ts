/** Tests der Dialogvariablen der Bullies (regeln/bullies.ts). */
import { describe, expect, it } from "vitest";
import gegner from "../../../../inhalte/abenteuer/gegner.json";
import { BULLIES, bullyvariablen, CLIQUE_MUENZEN, cliqueMuenzen } from "./bullies";

const eintrag = (g: string, ausgang: string) => ({ gegner: g, ergebnis: { ausgang } });

describe("Variablen der Bullies", () => {
  it("zählt Niederlagen und Siege je Bully", () => {
    const v = bullyvariablen([
      eintrag("riverton.bullyZane", "niederlage"),
      eintrag("riverton.bullyZane", "niederlage"),
      eintrag("siliconBay.bullyRae", "sieg"),
    ]);
    expect(v.bullyZaneNiederlagen).toBe(2);
    expect(v.bullyZaneBesiegt).toBeUndefined();
    expect(v.bullyRaeBesiegt).toBe(true);
    expect(v.bullyCliqueBesiegt).toBeUndefined();
    expect(bullyvariablen([])).toEqual({});
  });

  it("die Clique ist besiegt, sobald alle neun einmal verloren haben", () => {
    const v = bullyvariablen(Object.keys(BULLIES).map((k) => eintrag(k, "sieg")));
    expect(v.bullyCliqueBesiegt).toBe(true);
  });

  it("ein Anführer allein schließt die Clique nicht ab", () => {
    const anfuehrer = ["riverton.bullyZane", "siliconBay.bullyRae", "capitalArena.bullyKip"];
    expect(
      bullyvariablen(anfuehrer.map((k) => eintrag(k, "sieg"))).bullyCliqueBesiegt,
    ).toBeUndefined();
  });

  it("jeder Bully ist ein Gegner der Spieldaten mit Bully-Modus", () => {
    for (const kennung of Object.keys(BULLIES)) {
      expect(gegner.gegner.find((g) => g.kennung === kennung)?.flaggen, kennung).toBe(true);
    }
  });
});

describe("Abschluss der Blitz-Clique", () => {
  const ohneKip = Object.keys(BULLIES)
    .filter((k) => k !== "capitalArena.bullyKip")
    .map((k) => eintrag(k, "sieg"));

  it("bringt Münzen statt der Karte, wenn der Held sie schon hat", () => {
    expect(cliqueMuenzen(ohneKip, "capitalArena.bullyKip", "sieg", true)).toBe(CLIQUE_MUENZEN);
    expect(cliqueMuenzen(ohneKip, "capitalArena.bullyKip", "sieg", false)).toBe(0);
  });

  it("nur beim abschließenden Sieg, nicht bei einer Revanche", () => {
    const alle = [...ohneKip, eintrag("capitalArena.bullyKip", "sieg")];
    expect(cliqueMuenzen(alle, "capitalArena.bullyKip", "sieg", true)).toBe(0);
    expect(cliqueMuenzen(ohneKip, "capitalArena.bullyKip", "niederlage", true)).toBe(0);
    expect(cliqueMuenzen(ohneKip, "mapleFalls.caleb", "sieg", true)).toBe(0);
  });
});
