/**
 * Dauertest Zeichenerklärung der Kartenlehre (Befund des Autors, 10.12.2026: Die Kartenerklärung
 * „Sieben Warnsignale“ zeigte auf Seite 2 W1, W2 und W6, ohne sie zu erklären).
 *
 * Warum: Jede Kennung, jede Farbe und jede Zeichenart (Pfeil, Feld, Feld mit Kennung) auf dem Brett
 * einer Kartenseite muss auf derselben Seite erklärt sein. Der Test geht alle Lehren und Seiten
 * durch, wie das Spiel sie zeigt (lehrseiten), und meldet je Seite, was offen bleibt; Ziel und
 * Obergrenze sind 0 Befunde. Ein neues Werkzeug oder Brettbeispiel mit neuer Farbe oder Kennung
 * braucht ein Stichwort in ui/werkzeuge/legenden.ts, ui/werkzeuge/kennungen.ts oder im Feld
 * `zeichen` der Lehre (inhalte/abenteuer/kartenlehre.json).
 */
import { describe, expect, it } from "vitest";
import beispieldatei from "../../../../inhalte/abenteuer/brettbeispiele.json";
import lehrdatei from "../../../../inhalte/abenteuer/kartenlehre.json";
import type { Beispiel } from "../../daten/generiert/abenteuer-brettbeispiele";
import type { Lehre } from "../../daten/generiert/abenteuer-kartenlehre";
import { lehrseiten } from "./kartenlehredaten";
import { unerklaert, zeichenerklaerung } from "./zeichenerklaerung";

const LEHREN = lehrdatei.lehren as unknown as Lehre[];
const BEISPIELE = beispieldatei.beispiele as unknown as Beispiel[];

/** Alle Seiten mit ihrem Ort („warnsignale, Seite 2“). */
function alleSeiten() {
  return LEHREN.flatMap((lehre) =>
    lehrseiten(lehre, BEISPIELE).map((seite, i) => ({
      ort: `${lehre.karte}, Seite ${i + 1}`,
      seite,
    })),
  );
}

describe("Zeichenerklärung der Kartenlehre", () => {
  it("jede Markierung jeder Kartenseite ist auf derselben Seite erklärt (0 Befunde)", () => {
    const befunde = alleSeiten().flatMap(({ ort, seite }) => {
      if (!seite.brett || !seite.zeichenquelle) return [];
      const offen = unerklaert(seite.brett.markierungen, seite.zeichenquelle);
      return offen.length > 0 ? [`${ort}: ${offen.join(", ")}`] : [];
    });
    expect(befunde).toEqual([]);
  });

  it("jede Seite mit Markierungen zeigt eine Zeichenerklärung", () => {
    const ohne = alleSeiten()
      .filter(({ seite }) => (seite.brett?.markierungen.length ?? 0) > 0)
      .filter(({ seite }) => seite.zeichen.zeichen.length === 0)
      .map(({ ort }) => ort);
    expect(ohne).toEqual([]);
  });

  it("Sieben Warnsignale: W1, W2 und W6 stehen mit Bedeutung auf Seite 2", () => {
    const lehre = LEHREN.find((l) => l.karte === "warnsignale");
    const seite = lehre ? lehrseiten(lehre, BEISPIELE)[1] : undefined;
    const kennungen = seite?.zeichen.kennungen.map((k) => k.kennung) ?? [];
    expect(kennungen).toEqual(expect.arrayContaining(["W1", "W2", "W6"]));
    expect(seite?.zeichen.kennungen.find((k) => k.kennung === "W6")?.text).toBe("Gabelgeometrie");
  });

  it("jede Werkzeugseite mit Brett zeigt Markierungen des Werkzeugs (kein leeres Brett)", () => {
    // Wunsch des Spiel-Chats (10.12.2026): Ein leeres Brett erklärt nichts. Der Endspielkompass
    // zeigt deshalb Abb. 11.56, in der der König einen Weg nach vorn hat.
    const leer = alleSeiten()
      .filter(
        ({ seite }) => seite.brett && seite.zeichenquelle && "werkzeug" in seite.zeichenquelle,
      )
      .filter(({ seite }) => seite.brett?.markierungen.length === 0)
      .map(({ ort }) => ort);
    expect(leer).toEqual([]);
  });

  it("Lehren ohne Werkzeug tragen nur Stichwörter, die ihre Bretter brauchen", () => {
    const ueberzaehlig = LEHREN.filter((l) => !l.werkzeug && l.zeichen).flatMap((lehre) => {
      const amBrett = lehrseiten(lehre, BEISPIELE).flatMap((s) =>
        s.brett ? zeichenerklaerung(s.brett.markierungen, { zeichen: lehre.zeichen }).zeichen : [],
      );
      return (lehre.zeichen ?? [])
        .filter((z) => !amBrett.some((a) => a.zeichen === z.zeichen && a.farbe === z.farbe))
        .map((z) => `${lehre.karte}: ${z.zeichen} ${z.farbe}`);
    });
    expect(ueberzaehlig).toEqual([]);
  });

  it("meldet, was fehlt: Kennung ohne Bedeutung und Farbe ohne Stichwort", () => {
    const quelle = { werkzeug: "k7-warnsignale", farben: { eigen: "Weiß", gegner: "Schwarz" } };
    const offen = unerklaert(
      [
        { typ: "feld", farbe: "rot", feld: "e4", text: "W1·W9" },
        { typ: "feld", farbe: "gruen", feld: "d4" },
      ],
      quelle,
    );
    expect(offen).toEqual(["feld.gruen", "W9"]);
  });
});
