/**
 * Tests für das Verzeichnis der Werkzeuge: Erklärung und Legende der Markierungen für jedes
 * Werkzeug (Legende in der Karte, Wunsch des Autors).
 */
import { describe, expect, it } from "vitest";
import { t } from "../i18n/sprache";
import { erklaerungVon, legendeVon, ohneDoppeltePfeile, werkzeugeFuer } from "./register";

/** Die Eröffnung setzt keine Markierungen am Brett; alle anderen brauchen eine Legende. */
const OHNE_MARKIERUNGEN: ReadonlySet<string> = new Set(["k2-eroeffnung"]);
/** Letztes Kapitel des Buches: bis dahin sind alle Werkzeuge freigeschaltet. */
const LETZTES_KAPITEL = 12;

describe("Verzeichnis der Werkzeuge", () => {
  const alle = werkzeugeFuer(LETZTES_KAPITEL).map((w) => w.id);

  it.each(alle)("%s hat eine Erklärung", (id) => {
    const schluessel = erklaerungVon(id);
    expect(schluessel).not.toBeNull();
    if (schluessel) expect(t(schluessel).length).toBeGreaterThan(0);
  });

  it.each(alle.filter((id) => !OHNE_MARKIERUNGEN.has(id)))(
    "%s hat eine Legende der Markierungen",
    (id) => {
      const schluessel = legendeVon(id);
      expect(schluessel).not.toBeNull();
      if (schluessel) expect(t(schluessel)).toMatch(/gold|rot|grau|Gold|Rot|Grau/);
    },
  );

  it("unbekannte Werkzeuge haben weder Erklärung noch Legende", () => {
    expect(erklaerungVon("k99-gibtsnicht")).toBeNull();
    expect(legendeVon("k99-gibtsnicht")).toBeNull();
  });
});

describe("ohneDoppeltePfeile", () => {
  it("zeichnet jeden Pfeil nur einmal (Abb. 10.23: f8=S# und f8=D)", () => {
    const ergebnis = ohneDoppeltePfeile([
      { typ: "pfeil", farbe: "gold", von: "f7", nach: "f8" },
      { typ: "feld", farbe: "gold", feld: "f8" },
      { typ: "pfeil", farbe: "gold", von: "f7", nach: "f8" },
      { typ: "pfeil", farbe: "gold", von: "f8", nach: "f7" },
    ]);
    expect(ergebnis).toEqual([
      { typ: "pfeil", farbe: "gold", von: "f7", nach: "f8" },
      { typ: "feld", farbe: "gold", feld: "f8" },
      { typ: "pfeil", farbe: "gold", von: "f8", nach: "f7" },
    ]);
  });

  it("behält bei gleicher Linie die wichtigere Farbe an der ersten Stelle (Abb. 4.25: e2–e8)", () => {
    const ergebnis = ohneDoppeltePfeile([
      { typ: "pfeil", farbe: "grau", von: "e2", nach: "e8" },
      { typ: "pfeil", farbe: "gold", von: "e4", nach: "f6" },
      { typ: "pfeil", farbe: "rot", von: "e2", nach: "e8" },
    ]);
    expect(ergebnis).toEqual([
      { typ: "pfeil", farbe: "rot", von: "e2", nach: "e8" },
      { typ: "pfeil", farbe: "gold", von: "e4", nach: "f6" },
    ]);
  });
});
