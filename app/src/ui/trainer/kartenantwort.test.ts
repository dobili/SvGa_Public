/**
 * Tests der Wertung am Brett gelöster Aufgaben (Taktik, Endspiel): Im Trainer der App zählt nur
 * „ohne Fehlversuch und ohne Hinweis“ als richtig (Taktikwertung, Wiederholungskarte); in einer
 * Runde des Schach-Abenteuers gilt jede gelöste Aufgabe als gelöst (Regelwerk R31, Prüfrunde
 * 24.12.2026), die Karte bleibt streng. Dazu der Weg bis zum Ergebnis der Runde im Spiel.
 */
import { describe, expect, it, vi } from "vitest";
import { antwortergebnis } from "../../abenteuer/regeln/aufgaben";
import { mitRundenwertung, wertungAmBrett } from "./kartenantwort";
import type { Runde } from "./useRunde";

const IM_SPIEL = true;
const IN_DER_APP = false;

/** Eine Runde, die nur merkt, was `beantworte` bekommt. */
function runde(beantworte: (richtig: boolean) => void): Runde {
  return {
    index: 0,
    anzahl: 1,
    richtig: 0,
    folge: 0,
    ergebnis: null,
    versuch: 0,
    fertig: false,
    sekunden: null,
    beantworte,
    weiter: () => undefined,
    wiederhole: () => undefined,
  };
}

describe("Wertung am Brett", () => {
  it("wertet im Trainer der App unverändert: nur ohne Fehler und Hilfe richtig", () => {
    expect(wertungAmBrett(IN_DER_APP, true, true)).toEqual({ runde: true, karte: true });
    // Gelöst nach Hinweis oder Fehlversuch: wie bisher falsch, für Runde, Karte und Taktikwertung.
    expect(wertungAmBrett(IN_DER_APP, true, false)).toEqual({ runde: false, karte: false });
    // „Lösung zeigen“.
    expect(wertungAmBrett(IN_DER_APP, false, true)).toEqual({ runde: false, karte: false });
    expect(wertungAmBrett(IN_DER_APP, false, false)).toEqual({ runde: false, karte: false });
  });

  it("zählt im Spiel jede gelöste Aufgabe für die Runde, die Karte bleibt streng", () => {
    expect(wertungAmBrett(IM_SPIEL, true, true)).toEqual({ runde: true, karte: true });
    expect(wertungAmBrett(IM_SPIEL, true, false)).toEqual({ runde: true, karte: false });
    // „Ich komme nicht drauf“ bleibt falsch.
    expect(wertungAmBrett(IM_SPIEL, false, true)).toEqual({ runde: false, karte: false });
    expect(wertungAmBrett(IM_SPIEL, false, false)).toEqual({ runde: false, karte: false });
  });

  it("gibt der Runde die feste Wertung, gleich was die Karte bekommt", () => {
    const beantworte = vi.fn();
    mitRundenwertung(runde(beantworte), true).beantworte(false);
    expect(beantworte).toHaveBeenCalledWith(true);
    mitRundenwertung(runde(beantworte), false).beantworte(true);
    expect(beantworte).toHaveBeenLastCalledWith(false);
  });
});

describe("Ergebnis einer Aufgabe in der Runde des Spiels (R31)", () => {
  /** Wie AufgabenAnsicht: Hinweis und Fehlversuch merken, die Meldung der Aufgabe werten. */
  const ergebnis = (lauf: { hinweis?: boolean; fehlversuch?: boolean; geloest: boolean }) => {
    const mitHilfe = lauf.hinweis === true || lauf.fehlversuch === true;
    const w = wertungAmBrett(IM_SPIEL, lauf.geloest, !mitHilfe);
    return antwortergebnis(w.runde, mitHilfe);
  };

  it("zählt Hinweis und dann richtig als „mitHilfe“", () => {
    expect(ergebnis({ hinweis: true, geloest: true })).toBe("mitHilfe");
  });

  it("zählt Fehlversuch und dann richtig als „mitHilfe“", () => {
    expect(ergebnis({ fehlversuch: true, geloest: true })).toBe("mitHilfe");
  });

  it("zählt ohne Hilfe gelöst als „richtig“ und „Lösung zeigen“ als „falsch“", () => {
    expect(ergebnis({ geloest: true })).toBe("richtig");
    expect(ergebnis({ geloest: false })).toBe("falsch");
    expect(ergebnis({ hinweis: true, geloest: false })).toBe("falsch");
    expect(ergebnis({ fehlversuch: true, geloest: false })).toBe("falsch");
  });
});
