/**
 * Tests der Kartenlehre aus dem Paket (anbindung/kartenlehredaten.ts): Jede Lehre ergibt Seiten
 * mit Text und Brett; Werkzeugkarten zeigen die Markierungen und die Legende des Werkzeugs der App.
 */
import { describe, expect, it } from "vitest";
import beispieldatei from "../../../../inhalte/abenteuer/brettbeispiele.json";
import lehrdatei from "../../../../inhalte/abenteuer/kartenlehre.json";
import type { Beispiel } from "../../daten/generiert/abenteuer-brettbeispiele";
import type { Lehre } from "../../daten/generiert/abenteuer-kartenlehre";
import { lehrseiten, werkzeugAufBrett } from "./kartenlehredaten";

const LEHREN = lehrdatei.lehren as unknown as readonly Lehre[];
const BEISPIELE = beispieldatei.beispiele as unknown as readonly Beispiel[];

/** Die Lehre einer Karte (der Test bricht ab, wenn sie fehlt). */
function lehreVon(karte: string): Lehre {
  const lehre = LEHREN.find((l) => l.karte === karte);
  if (!lehre) throw new Error(`keine Lehre für ${karte}`);
  return lehre;
}

describe("Kartenlehre aus dem Paket", () => {
  it("gibt jeder Seite jeder Lehre einen Text, und jede Lehre hat ein Brett", () => {
    for (const lehre of LEHREN) {
      const seiten = lehrseiten(lehre, BEISPIELE);
      expect(seiten.length, lehre.karte).toBeGreaterThan(0);
      for (const seite of seiten) {
        expect(seite.text.length, lehre.karte).toBeGreaterThan(0);
        expect(seite.text, lehre.karte).not.toMatch(/^(karte|kartenlehre|werkzeug)\./);
      }
      expect(
        seiten.some((s) => s.brett),
        lehre.karte,
      ).toBe(true);
    }
  });

  it("zeigt beim Fingerzeig erst das Feld, dann die Pfeile der Abbildung", () => {
    const [erste, zweite] = lehrseiten(lehreVon("fingerzeig"), BEISPIELE);
    expect(erste?.brett?.markierungen).toEqual([{ typ: "feld", feld: "d3", farbe: "gold" }]);
    expect(zweite?.brett?.markierungen.some((m) => m.typ === "pfeil")).toBe(true);
    expect(erste?.marke).toEqual({ kennung: "karteFingerzeig", bild: 0 });
  });

  it("wendet beim Abzählen das Werkzeug der App auf Abb. 1.26 an (Feld d4)", () => {
    const seiten = lehrseiten(lehreVon("abzaehlen"), BEISPIELE);
    const legende = seiten[1];
    expect(legende?.vorsatz).toBeTruthy();
    expect(legende?.befund).toBeTruthy();
    expect(legende?.brett?.markierungen.length).toBeGreaterThan(0);
  });

  it("gibt ohne Werkzeug kein Ergebnis", () => {
    expect(werkzeugAufBrett({}, "4k3/8/8/8/8/8/8/4K3 w - - 0 1")).toBeNull();
  });
});
