// Werkzeugkarten und Nullzug (docs/spiel/11, K1, K2, K6) ohne Engine; Was droht? mit Stockfish.
import { afterAll, describe, expect, it } from "vitest";
import { rechneKandidatenruhe, type Kandidatenruhe } from "../../engine/kandidatenruhe";
import { festeTiefe, nodeEngine } from "../../engine/nodeEngine.testhilfe";
import type { Bewerter } from "../../engine/ruhe";
import { stellungAusFen } from "../../schach/stellung";
import type { Partie } from "../../spiel/partie";
import {
  drohart,
  drohung,
  drohungsanzeige,
  istEchteDrohung,
  mitGegnerAmZug,
  stellungNochGleich,
  waehleZaehlfeld,
  werkzeugkarte,
} from "./kartenwirkungen";

/** Weiß: Springer e5, angegriffen vom Bauern d6 und der Dame e7, nicht gedeckt. */
const HAENGT = "4k3/4q3/3p4/4N3/8/8/8/4K3 w - - 0 1";

describe("Werkzeugkarten", () => {
  it("Abzählen wählt die eigene Figur mit den meisten Angreifern", () => {
    const stellung = stellungAusFen(HAENGT);
    if (!stellung.ok) throw new Error("FEN");
    expect(waehleZaehlfeld(stellung.wert, "white")).toBe("e5");
    const anzeige = werkzeugkarte(HAENGT, "k1-zaehlen", "white");
    expect(anzeige.markierungen.length).toBeGreaterThan(0);
    expect(anzeige.text.length).toBeGreaterThan(0);
  });

  it("jede Werkzeugkarte aus karten.json liefert ein Ergebnis", async () => {
    const { default: datei } = await import("../../../../inhalte/abenteuer/karten.json");
    const start = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
    for (const karte of datei.karten) {
      const wirkung = karte.wirkung as { art: string; werkzeug?: string };
      if (wirkung.art !== "werkzeug" || !wirkung.werkzeug) continue;
      expect(werkzeugkarte(start, wirkung.werkzeug, "black").text, karte.kennung).not.toBe("");
    }
  });
});

describe("Was droht? (Nullzug)", () => {
  it("dreht das Zugrecht und löscht en passant", () => {
    const fen = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2";
    expect(mitGegnerAmZug(fen)).toBe(
      "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2",
    );
  });

  it("im Schach gibt es keinen Nullzug", () => {
    expect(mitGegnerAmZug("4k3/8/8/8/8/8/4r3/4K3 w - - 0 1")).toBeNull();
  });
});

describe("Rechnende Karten: steht die Partie noch?", () => {
  /** Nur die Felder, die die Prüfung liest. */
  const partie = (zuege: number, ende: Partie["ende"] = null) =>
    ({ zuege: Array.from({ length: zuege }, () => ({ san: "e4" })), ende }) as unknown as Partie;

  it("gleich viele Züge, Partie läuft: gilt", () => {
    expect(stellungNochGleich(partie(2), partie(2))).toBe(true);
  });

  it("inzwischen gezogen, beendet oder verschwunden: verfällt", () => {
    expect(stellungNochGleich(partie(2), partie(3))).toBe(false);
    expect(stellungNochGleich(partie(2), partie(2, { art: "aufgabe" } as Partie["ende"]))).toBe(
      false,
    );
    expect(stellungNochGleich(partie(2), null)).toBe(false);
  });
});

describe("Was droht? (Befund des Autors 9.12.2026: immer den Zug zeigen und einordnen)", () => {
  /** Schwarz mit Nullzug am Zug, ohne Schlag und ohne Schach: Der König geht nach d7. */
  const NULLZUG = "4k3/8/8/1b6/8/8/1P6/4K3 b - - 0 1";

  it("eine echte Drohung: roter Pfeil, Zug mit deutschen Figurenbuchstaben", () => {
    const anzeige = drohungsanzeige("4k3/8/8/8/1b6/8/3P4/4K3 b - - 0 1", "b4d2", "droht");
    expect(anzeige.markierungen).toEqual([{ typ: "pfeil", farbe: "rot", von: "b4", nach: "d2" }]);
    expect(anzeige.text).toBe("Der Gegner will Lxd2+ spielen.");
  });

  it("ein ruhiger Zug wird trotzdem gezeigt, blau und ohne Drohung", () => {
    const anzeige = drohungsanzeige(NULLZUG, "e8d7", "ruhig");
    expect(anzeige.markierungen).toEqual([{ typ: "pfeil", farbe: "blau", von: "e8", nach: "d7" }]);
    expect(anzeige.text).toContain("Kd7");
    expect(anzeige.text).toContain("gewinnt nicht sofort etwas");
  });

  it("ohne Zug der Engine: kein Pfeil, ehrlicher Satz", () => {
    expect(drohungsanzeige(NULLZUG, null, "ruhig").markierungen).toEqual([]);
  });
});

describe("Was droht? Drohung heißt Material gewinnen oder mattsetzen (Kapitel 1)", () => {
  const dienst = nodeEngine();
  afterAll(() => dienst.beendeEngine());
  // Feste Tiefe statt fester Zeit: gleiches Ergebnis auf jedem Rechner (nodeEngine.testhilfe.ts).
  const bewerter = festeTiefe(dienst);

  /** Dieselbe Stellung mit dem Leser am Zug, wie sie in der Partie steht. */
  const vorNullzug = (nullzug: string) =>
    nullzug.replace(/ ([wb]) /, (_, w: string) => ` ${w === "w" ? "b" : "w"} `);

  it.each([
    // Umwandlung: weder Schlag noch Schach, gewinnt aber eine Dame.
    ["Umwandlung", "8/7P/8/4n3/8/8/k7/2K5 w - - 0 1", "rot"],
    // Der Läufer schlägt den ungedeckten Springer c3 mit Schach.
    ["Springergewinn", "r1bqk2r/pppp1ppp/2n2n2/8/1b1PP3/1PN5/P4PPP/R1BQKBNR b KQkq - 0 6", "rot"],
    // Te8 gewinnt den Springer nicht wirklich: Schwarz wird in zwei Zügen matt.
    ["Gewinn vor dem Matt", "1q3r1k/4Nppp/8/7Q/8/3R4/5PPP/6K1 b - - 0 1", "blau"],
  ])("%s: %s ist %s", async (_name, nullzug, farbe) => {
    const anzeige = await drohung(vorNullzug(nullzug), bewerter);
    expect(anzeige.markierungen).toMatchObject([{ typ: "pfeil", farbe }]);
  });

  it("Te8 gewinnt den Springer, dann wird Schwarz matt: der Satz behauptet nichts", async () => {
    const fen = "1q3r1k/4Nppp/8/7Q/8/3R4/5PPP/6K1 b - - 0 1";
    const ruhe = await rechneKandidatenruhe(bewerter, fen, "f8e8", 1);
    expect(ruhe && drohart(ruhe, "black")).not.toBe("droht");
    expect(drohart({ ...(ruhe as Kandidatenruhe), bilanz: 3, matt: "wird" }, "black")).toBe(
      "offen",
    );
    expect(drohart({ ...(ruhe as Kandidatenruhe), bilanz: 0, matt: "wird" }, "black")).toBe(
      "ruhig",
    );
    expect(drohungsanzeige(fen, "f8e8", "offen").text).not.toContain("gewinnt nicht");
  });

  it("ein bloßer Tausch ist keine Drohung (dxe4)", async () => {
    const fen = "r1bq1rk1/pp1nbppp/2p1p3/3p4/2PPP3/2N5/PP2BPPP/R1BQ1RK1 b - - 0 1";
    const ruhe = await rechneKandidatenruhe(bewerter, fen, "d5e4", 1);
    expect(ruhe && istEchteDrohung(ruhe, "black")).toBe(false);
  });

  it("Matt zählt nur für den, der es setzt; ohne Matt entscheidet das Material", () => {
    const matt = { bilanz: 0, matt: null, wert: { art: "matt", zuege: -2 } } as const;
    expect(istEchteDrohung(matt, "black")).toBe(true);
    expect(istEchteDrohung({ ...matt, bilanz: 3 }, "white")).toBe(false);
    const ruhig = { bilanz: 0, matt: null, wert: { art: "bauern", bauern: 4 } } as const;
    expect(istEchteDrohung(ruhig, "white")).toBe(false);
    expect(istEchteDrohung({ ...ruhig, bilanz: 1 }, "white")).toBe(true);
  });

  it("scheitert die zweite Rechnung, bleibt der Pfeil blau statt falsch rot", async () => {
    let aufrufe = 0;
    const kaputt: Bewerter = {
      bewerte: (fen, zeit, varianten) => {
        aufrufe += 1;
        return aufrufe === 1
          ? bewerter.bewerte(fen, zeit, varianten)
          : Promise.reject(new Error("Engine weg"));
      },
    };
    const anzeige = await drohung("8/7P/8/4n3/8/8/k7/2K5 b - - 0 1", kaputt);
    expect(anzeige.markierungen).toMatchObject([{ farbe: "blau" }]);
    expect(anzeige.text).toContain("spielte er h8=D");
    expect(anzeige.text).not.toContain("gewinnt nicht");
  });
});
