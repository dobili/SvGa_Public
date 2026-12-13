// Eigene Variantenpartien (Tandem, Ente, Nebel): Erkennung, Ende aus dem Ergebnis, Halbzüge.
import { describe, expect, it } from "vitest";
import { neuePartie, type Partie, type Partieeinstellung } from "../../spiel/partie";
import "../../spiel/varianten/alle";
import { chessopsRegeln } from "../../spiel/varianten/regelschicht";
import { registriereVariante } from "../../spiel/varianten/variante";
import { endeAusErgebnis, eigenerAblauf, gezeigteFen, merkeSchluss } from "./eigenepartie";
import { GRUNDSTELLUNG } from "./partiestart";
import { partieergebnisAus } from "./partieergebnis";
import { registriereVariantenpartie } from "./variantenpartien";

const KENNUNG = "probeEigen";
registriereVariante({
  kennung: KENNUNG,
  art: "sonderform",
  name: "variante.probeEigen.name",
  regeln: chessopsRegeln("chess", KENNUNG),
  engine: { engine: "stockfish" },
  ablauf: "eigene_partie",
});

const EINSTELLUNG: Partieeinstellung = {
  startFen: GRUNDSTELLUNG,
  eigeneFarbe: "black",
  stufe: 3,
  stufenJePhase: { eroeffnung: 3, mittelspiel: 3, endspiel: 3 },
  uhr: null,
  ruecknahmeErlaubt: false,
  abbildung: null,
  gegner: "engine",
  bot: null,
  botName: "Theron",
  stilname: "angreifer",
  hilfen: { symbole: false, werkzeuge: false },
  gewertet: false,
  eroeffnung: null,
  abenteuer: { kennung: "crossroads.probe#1", variante: KENNUNG },
};

function partie(): Partie {
  const p = neuePartie(EINSTELLUNG, "p-eigen", "2026-11-26T10:00:00Z");
  if (!p) throw new Error("Grundstellung nicht spielbar?");
  return p;
}

describe("eigene Variantenpartie", () => {
  it("erkennt den eigenen Ablauf, mit und ohne angemeldete Komponente", () => {
    expect(eigenerAblauf(partie())).toBe("fehlt");
    registriereVariantenpartie(KENNUNG, () => null);
    expect(eigenerAblauf(partie())).toBe("komponente");
    const gewoehnlich = { ...partie(), einstellung: { ...EINSTELLUNG, abenteuer: undefined } };
    expect(eigenerAblauf(gewoehnlich)).toBeNull();
  });

  it("schreibt Sieg, Niederlage, Remis und Abbruch aus Sicht des Lesers (Schwarz)", () => {
    const p = partie();
    expect(endeAusErgebnis(p, { ausgang: "sieg", halbzuege: 37 }).ende).toEqual({
      art: "variante",
      sieger: "black",
      grund: "variante.probeEigen.ende",
      halbzuege: 37,
    });
    const verloren = endeAusErgebnis(p, { ausgang: "niederlage", halbzuege: 4 }).ende;
    expect(verloren && "sieger" in verloren ? verloren.sieger : null).toBe("white");
    expect(endeAusErgebnis(p, { ausgang: "remis", halbzuege: 2 }).ende?.art).toBe("varianteRemis");
    expect(endeAusErgebnis(p, { ausgang: "abgebrochen", halbzuege: 0 }).ende).toEqual({
      art: "aufgabe",
      sieger: "white",
    });
  });

  it("das Ergebnis für die Oberwelt zählt die Halbzüge der Komponente", () => {
    const beendet = endeAusErgebnis(partie(), { ausgang: "sieg", halbzuege: 37 });
    const ergebnis = partieergebnisAus(beendet, [], "Kim", new Date("2026-11-26T10:20:00Z"));
    expect(ergebnis?.ausgang).toBe("sieg");
    expect(ergebnis?.halbzuege).toBe(37);
  });

  // Variantenprobe 13.12.2026: Nach dem Ende von Nebel, Ente oder Tandem stand die Grundstellung
  // auf dem Brett der Hülle, weil diese Partien keine Züge in die Partie der App schreiben.
  it("zeigt nach dem Ende die Schlussstellung der Komponente, nicht die Grundstellung", () => {
    const schluss = "4k3/8/8/8/8/8/8/4K2R w - - 0 1";
    const beendet = endeAusErgebnis(partie(), { ausgang: "sieg", halbzuege: 12, schluss });
    expect(beendet.ende).toMatchObject({ schluss });
    expect(gezeigteFen(beendet, GRUNDSTELLUNG, 0)).toBe(schluss);
  });

  it("zeigt nach dem Aufgeben die zuletzt gemeldete Stellung, ohne Meldung die Grundstellung", () => {
    const p = { ...partie(), id: "p-aufgabe" };
    const aufgegeben = endeAusErgebnis(p, { ausgang: "abgebrochen", halbzuege: 0 });
    expect(gezeigteFen(aufgegeben, GRUNDSTELLUNG, 0)).toBe(GRUNDSTELLUNG);
    merkeSchluss("p-aufgabe", "4k3/8/8/8/8/8/8/R3K3 b - - 0 1");
    expect(gezeigteFen(aufgegeben, GRUNDSTELLUNG, 0)).toBe("4k3/8/8/8/8/8/8/R3K3 b - - 0 1");
  });

  it("lässt gewöhnliche Partien und laufende eigene Partien unberührt", () => {
    const laufend = partie();
    merkeSchluss(laufend.id, "8/8/8/8/8/8/8/8 w - - 0 1");
    expect(gezeigteFen(laufend, GRUNDSTELLUNG, 0)).toBe(GRUNDSTELLUNG);
    const gewoehnlich = { ...partie(), einstellung: { ...EINSTELLUNG, abenteuer: undefined } };
    const beendet = { ...gewoehnlich, ende: { art: "aufgabe" as const, sieger: "white" as const } };
    expect(gezeigteFen(beendet, GRUNDSTELLUNG, 0)).toBe(GRUNDSTELLUNG);
  });
});
