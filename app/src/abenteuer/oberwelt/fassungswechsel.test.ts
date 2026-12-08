/**
 * Test zum Fassungswechsel im Gespräch (fassungswechsel.ts): Nach einem Gespräch, das die Fassung
 * oder die Jahreszeit der Karte umschaltet, stellt sich die Karte neu auf (Archiv, Kauf des Werks).
 */
import { describe, expect, it } from "vitest";
import { fassungGewechselt } from "./fassungswechsel";

const ARCHIV = {
  datei: "karten/cedar-creek-archiv.json",
  zustaende: { archivGeordnet: "karten/cedar-creek-archiv-geordnet.json" },
};
const IRONWOOD = {
  datei: "karten/ironwood-aussen.json",
  jahreszeit_zustaende: { "kaufGesehen und nadelDesertSprings < 1": "winter" as const },
};

describe("Fassungswechsel im Gespräch", () => {
  it("erkennt eine neue Fassung (Archiv geordnet)", () => {
    expect(fassungGewechselt(ARCHIV, {}, { archivGeordnet: true })).toBe(true);
  });

  it("erkennt eine neue Jahreszeit (erster Schnee nach dem Kauf)", () => {
    const vorher = { nadelDesertSprings: 0 };
    expect(fassungGewechselt(IRONWOOD, vorher, { ...vorher, kaufGesehen: true })).toBe(true);
  });

  it("bleibt still, wenn das Gespräch nur andere Variablen setzt", () => {
    expect(fassungGewechselt(ARCHIV, {}, { okaforGetroffen: true })).toBe(false);
    expect(fassungGewechselt(IRONWOOD, {}, { bigJoeGetroffen: true })).toBe(false);
  });
});
