/** Tests zu seitenhoehe.ts: Welche Wechsel oben beginnen, welche die alte Höhe holen. */
import { describe, expect, it } from "vitest";
import { hoehenwechsel } from "./seitenhoehe";
import { neuerStapel, schritt } from "./stapel";

const SPIELEN = neuerStapel("spielen");
const VARIANTEN = schritt(SPIELEN, {
  art: "navigiere",
  ansicht: { bildschirm: "spielen", seite: "varianten" },
});

describe("hoehenwechsel", () => {
  it("beginnt eine neue Ansicht und einen anderen Bereich oben", () => {
    expect(hoehenwechsel(SPIELEN, VARIANTEN)).toBe("oben");
    expect(hoehenwechsel(SPIELEN, neuerStapel("ich"))).toBe("oben");
  });

  it("holt beim Zurück die alte Höhe", () => {
    expect(hoehenwechsel(VARIANTEN, schritt(VARIANTEN, { art: "zurueck" }))).toBe("zurueck");
  });

  it("lässt das Blättern zwischen Abbildungen in Ruhe", () => {
    const buch = neuerStapel("buch");
    const abb = schritt(buch, {
      art: "navigiere",
      ansicht: { bildschirm: "abbildung", nummer: "1.26" },
    });
    const naechste = schritt(abb, {
      art: "ersetze",
      ansicht: { bildschirm: "abbildung", nummer: "1.27" },
    });
    expect(hoehenwechsel(abb, naechste)).toBe("bleibt");
    expect(hoehenwechsel(abb, abb)).toBe("bleibt");
  });
});
