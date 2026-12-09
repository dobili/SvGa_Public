/** Tests der Radbilder (radbild.ts): Namen, Dauer des Aufsteigens, Richtung im Stehen. */
import { describe, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: {} }));
import {
  AUF_BILDRATE,
  aufname,
  aufsteigedauer,
  fahrname,
  radrichtungZu,
  radschluessel,
} from "./radbild";

describe("Radbild", () => {
  it("Schlüssel und Namen hängen am Gehbogen", () => {
    expect(radschluessel("figur:juno")).toBe("figur:juno:rad");
    expect(fahrname("heldfigur", "rechtsOben")).toBe("heldfigur:rad:fahr:rechtsOben");
    expect(aufname("heldfigur", "unten")).toBe("heldfigur:rad:auf:unten");
  });

  it("Auf- und Absteigen dauert so lange wie seine Bilder", () => {
    const dauer = aufsteigedauer({ spalten: 12, fahren: 11, aufsteigen: 9 });
    expect(dauer).toBeCloseTo((9 / AUF_BILDRATE) * 1000);
  });

  it("in Fahrt die Laufrichtung, im Stehen die letzte, nach einer Drehung der Blick", () => {
    expect(radrichtungZu("linksUnten", "rechts", "links")).toBe("linksUnten");
    expect(radrichtungZu(null, "rechtsUnten", "rechts")).toBe("rechtsUnten");
    expect(radrichtungZu(null, "rechtsUnten", "unten")).toBe("rechtsUnten");
    expect(radrichtungZu(null, "rechtsUnten", "links")).toBe("links");
    expect(radrichtungZu(null, null, "oben")).toBe("oben");
  });
});
