/**
 * Tests der Schrift im Aktionsknopf (aktionsknopf.ts; Befund des Autors 3.12.2026: „Verscheuchen“
 * ragte aus dem Knopf). Geprüft werden alle Beschriftungen, die der Knopf zeigen kann.
 */
import { describe, expect, it } from "vitest";
import de from "../../../../inhalte/abenteuer/texte/de.json";
import {
  AKTION_SCHRIFT_GROSS_PX,
  AKTION_SCHRIFT_KLEIN_PX,
  aktionsschrift,
  KNOPF_HOECHSTBREITE_PX,
  KNOPF_INNENRAND_PX,
  ZEICHENBREITE_EM,
} from "./aktionsknopf";

/** Alle Texte des Aktionsknopfs: oberwelt.aktion.* (weltdaten.ts, useWarten.tsx) und Verscheuchen. */
function beschriftungen(): string[] {
  return Object.entries(de as Record<string, string>)
    .filter(
      ([schluessel]) =>
        schluessel.startsWith("oberwelt.aktion.") || schluessel === "oberwelt.verscheuchen",
    )
    .map(([, text]) => text);
}

describe("aktionsschrift", () => {
  it("kurze Wörter behalten die große Schrift", () => {
    expect(aktionsschrift("Ansehen")).toBe(AKTION_SCHRIFT_GROSS_PX);
    expect(aktionsschrift("Schlafen bis morgen")).toBe(AKTION_SCHRIFT_GROSS_PX);
    expect(aktionsschrift("")).toBe(AKTION_SCHRIFT_GROSS_PX);
  });

  it("„Verscheuchen“ wird kleiner, aber lesbar", () => {
    const groesse = aktionsschrift("Verscheuchen");
    expect(groesse).toBeLessThan(AKTION_SCHRIFT_GROSS_PX);
    expect(groesse).toBeGreaterThanOrEqual(AKTION_SCHRIFT_KLEIN_PX);
  });

  it("jede Beschriftung des Spiels passt mit ihrem längsten Wort in den Knopf", () => {
    const texte = beschriftungen();
    expect(texte).toContain("Verscheuchen");
    for (const text of texte) {
      const groesse = aktionsschrift(text);
      const laengstes = Math.max(...text.split(/\s+/u).map((wort) => [...wort].length));
      const breite = laengstes * ZEICHENBREITE_EM * groesse + KNOPF_INNENRAND_PX;
      expect(breite, text).toBeLessThanOrEqual(KNOPF_HOECHSTBREITE_PX);
      expect(groesse, text).toBeGreaterThanOrEqual(AKTION_SCHRIFT_KLEIN_PX);
    }
  });
});
