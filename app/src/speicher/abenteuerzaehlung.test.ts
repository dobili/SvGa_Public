/**
 * Tests: Was eine Partie aus dem Schach-Abenteuer in der Schach-App zählt (Entscheidung A2,
 * Partieauftrag.zaehltFuerApp). Prüfung vom 4.12.2026: Vorher zählte jede Begegnung für
 * Tagesprotokoll, Rekorde und Ziele, und Begegnungen mit App-Bots (tom, marie …) für die Duelle.
 */
import { describe, expect, it } from "vitest";
import { gibAuf, leserzug, neuePartie, ziehe, type Partie } from "../spiel/partie";
import { duellgegner } from "../training/duelle";
import { leereDaten } from "./format";
import { mitPartie } from "./partien";
import { nachPartieende } from "./partieprotokoll";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const JETZT = new Date("2026-12-04T10:00:00.000Z");

/** Eine gewonnene Partie gegen Bot „lotte“; mit `zaehlt` als Abenteuerpartie (undefined: ohne Angabe). */
function beendet(abenteuer: boolean, zaehlt?: boolean): Partie {
  const p = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "white",
      stufe: 2,
      uhr: null,
      ruecknahmeErlaubt: false,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 2, mittelspiel: 2, endspiel: 2 },
      gegner: "engine",
      bot: "lotte",
      hilfen: { symbole: false, werkzeuge: false },
      gewertet: false,
      ...(abenteuer
        ? {
            abenteuer: {
              kennung: "probe",
              ...(zaehlt === undefined ? {} : { zaehltFuerApp: zaehlt }),
            },
          }
        : {}),
    },
    "partie-1",
    JETZT.toISOString(),
  );
  const gezogen = p ? ziehe(p, leserzug("e4")) : null;
  if (!gezogen) throw new Error("Partie");
  return { ...gibAuf(gezogen), ende: { art: "aufgabe", sieger: "white" } };
}

/** Wendet die Wirkungen nach dem Partieende auf frische Daten an. */
function nachEnde(partie: Partie) {
  const daten = leereDaten(JETZT);
  const mit = { ...daten, spiel: mitPartie(daten.spiel, partie) };
  return { vorher: mit, nachher: nachPartieende(mit, partie, false, JETZT) };
}

describe("Abenteuerpartien in der Zählung der App", () => {
  it("zählen für das Tagesprotokoll nur mit zaehltFuerApp", () => {
    const zaehlt = nachEnde(beendet(true, true));
    expect(zaehlt.nachher.aktivitaet).not.toEqual(zaehlt.vorher.aktivitaet);
    const nicht = nachEnde(beendet(true, false));
    expect(nicht.nachher).toBe(nicht.vorher);
    // Ältere Abenteuerpartien ohne Angabe zählen nicht.
    const alt = nachEnde(beendet(true));
    expect(alt.nachher).toBe(alt.vorher);
  });

  it("zählen nie für Duelle, auch gegen einen Bot der App", () => {
    expect(duellgegner(beendet(true, true))).toBeNull();
    expect(duellgegner(beendet(false))).toBe("lotte");
  });
});
