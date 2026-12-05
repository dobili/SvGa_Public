/**
 * Tests zum Lesen der Antworten von Lichess und Chess.com (Funktion E): Teilen der PGN, Farbe aus
 * dem Namen, Bedenkzeit, Variantenfilter, Kennungen. Beispielantworten selbst geschrieben, in der
 * Form der echten Antworten (geprüft am 5.12.2026), mit erfundenen Namen.
 */
import { describe, expect, it } from "vitest";
import {
  archiveVonChesscom,
  bedenkzeitAus,
  farbeAusNamen,
  HOECHSTZAHL,
  liesRohpartien,
  rohpartienVonChesscom,
  rohpartienVonLichess,
  teilePgn,
} from "./abrufpartien";

const JETZT = new Date("2026-12-05T12:00:00.000Z");

/** Eine Partie, wie Lichess sie schreibt. */
function lichessPartie(
  id: string,
  weiss: string,
  schwarz: string,
  ergebnis: string,
  zuege: string,
  variante = "Standard",
): string {
  return `[Event "Rated blitz game"]
[Site "https://lichess.org/game/${id}"]
[Date "2026.11.25"]
[UTCDate "2026.11.25"]
[UTCTime "19:54:01"]
[White "${weiss}"]
[Black "${schwarz}"]
[Result "${ergebnis}"]
[GameId "${id}"]
[Variant "${variante}"]
[TimeControl "180+2"]
[Termination "Normal"]

${zuege} ${ergebnis}`;
}

const NARRENMATT = "1. f3 e5 2. g4 Qh4#";
const KURZ = "1. e4 e5 2. Nf3 Nc6";
const LICHESS_ANTWORT = [
  lichessPartie("abc12345", "Testerin_A", "Gegner1", "0-1", NARRENMATT),
  lichessPartie("def67890", "Gegner2", "testerin_a", "1/2-1/2", KURZ),
  lichessPartie("ghi11111", "Testerin_A", "Gegner3", "1-0", KURZ, "Chess960"),
  lichessPartie("jkl22222", "Testerin_A", "Gegner4", "*", KURZ),
].join("\n\n\n");

describe("teilePgn", () => {
  it("trennt Partien an leeren Zeilen vor einer Kopfzeile, nicht zwischen Kopf und Zügen", () => {
    expect(teilePgn(LICHESS_ANTWORT)).toHaveLength(4);
    expect(teilePgn("")).toEqual([]);
  });
});

describe("farbeAusNamen", () => {
  it("findet die Seite ohne Rücksicht auf Groß- und Kleinschreibung", () => {
    const pgn = '[White "Ben"]\n[Black "Anna"]';
    expect(farbeAusNamen(pgn, "anna")).toBe("black");
    expect(farbeAusNamen(pgn, " BEN ")).toBe("white");
    expect(farbeAusNamen(pgn, "Clara")).toBeNull();
  });
});

describe("bedenkzeitAus", () => {
  it("liest Grundzeit und Zuschlag, Fernschach und Unbekanntes", () => {
    expect(bedenkzeitAus("180+2")).toEqual({ art: "uhr", grundSekunden: 180, zuschlagSekunden: 2 });
    expect(bedenkzeitAus("600")).toEqual({ art: "uhr", grundSekunden: 600, zuschlagSekunden: 0 });
    expect(bedenkzeitAus("1/259200")).toEqual({ art: "fern" });
    expect(bedenkzeitAus("-")).toEqual({ art: "fern" });
    expect(bedenkzeitAus("?")).toBeNull();
    expect(bedenkzeitAus(null)).toBeNull();
  });
});

describe("Lichess", () => {
  it("liest Gegner, Ergebnis, Farbe und Kennung; Varianten und Unfertiges werden gezählt", () => {
    const liste = liesRohpartien(
      "lichess",
      rohpartienVonLichess(LICHESS_ANTWORT),
      "testerin_a",
      JETZT,
    );
    expect(liste.uebersprungen).toEqual({ varianten: 1, sonstige: 1 });
    const [erste, zweite] = liste.partien;
    expect(liste.partien).toHaveLength(2);
    expect(erste).toMatchObject({
      id: "i-lichess-abc12345",
      gegner: "Gegner1",
      eigeneFarbe: "white",
      ergebnis: "niederlage",
      bedenkzeit: { art: "uhr", grundSekunden: 180, zuschlagSekunden: 2 },
    });
    expect(erste?.partie.einstellung.eigeneFarbe).toBe("white");
    expect(erste?.partie.begonnen).toBe("2026-11-25T19:54:01.000Z");
    expect(zweite).toMatchObject({ gegner: "Gegner2", eigeneFarbe: "black", ergebnis: "remis" });
  });

  it("„From Position“ ist normales Schach, andere Varianten nicht", () => {
    const roh = rohpartienVonLichess(
      lichessPartie("x1", "a", "b", "1-0", KURZ, "From Position") +
        "\n\n\n" +
        lichessPartie("x2", "a", "b", "1-0", KURZ, "Crazyhouse"),
    );
    expect(roh.map((r) => r.variante)).toEqual([false, true]);
  });

  it("eine Partie, in der der Name nicht vorkommt, zählt als übersprungen", () => {
    const liste = liesRohpartien("lichess", rohpartienVonLichess(LICHESS_ANTWORT), "x", JETZT);
    expect(liste.partien).toEqual([]);
    expect(liste.uebersprungen).toEqual({ varianten: 1, sonstige: 3 });
  });

  it("höchstens HOECHSTZAHL Partien, jede Kennung einmal", () => {
    const viele = Array.from({ length: HOECHSTZAHL + 5 }, (_, i) =>
      lichessPartie(`id${i % (HOECHSTZAHL + 2)}`, "a", "b", "1-0", KURZ),
    ).join("\n\n\n");
    const liste = liesRohpartien("lichess", rohpartienVonLichess(viele), "a", JETZT);
    expect(liste.partien).toHaveLength(HOECHSTZAHL);
    expect(new Set(liste.partien.map((p) => p.id)).size).toBe(HOECHSTZAHL);
  });
});

/** Eine Partie im Monatsarchiv von Chess.com. */
function chesscomPartie(nummer: number, regeln: string, weiss: string, schwarz: string) {
  return {
    url: `https://www.chess.com/game/live/${nummer}`,
    uuid: `uuid-${nummer}`,
    rules: regeln,
    time_class: "blitz",
    pgn: `[Event "Live Chess"]\n[Site "Chess.com"]\n[Date "2026.12.0${nummer}"]\n[White "${weiss}"]\n[Black "${schwarz}"]\n[Result "1-0"]\n[TimeControl "300"]\n[Termination "${weiss} won by resignation"]\n\n1. e4 {[%clk 0:04:59]} 1... e5 {[%clk 0:04:58]} 2. Qh5 1-0\n`,
  };
}

describe("Chess.com", () => {
  it("liest die Archivliste; eine fremde Antwort ergibt null", () => {
    const adressen = [
      "https://api.chess.com/pub/player/test/games/2026/11",
      "https://api.chess.com/pub/player/test/games/2026/12",
    ];
    expect(archiveVonChesscom({ archives: adressen })).toEqual(adressen);
    expect(archiveVonChesscom({ code: 0, message: "nicht gefunden" })).toBeNull();
  });

  it("dreht die Reihenfolge um, überspringt Varianten und Partien ohne PGN", () => {
    const antwort = {
      games: [
        chesscomPartie(1, "chess", "Testerin_A", "Gegner1"),
        chesscomPartie(2, "chess960", "Testerin_A", "Gegner2"),
        { url: "https://www.chess.com/game/daily/3", rules: "chess" },
        chesscomPartie(4, "chess", "Gegner4", "testerin_a"),
      ],
    };
    const roh = rohpartienVonChesscom(antwort);
    expect(roh?.map((r) => r.kennung)).toEqual(["uuid-4", "uuid-2", "uuid-1"]);
    const liste = liesRohpartien("chesscom", roh ?? [], "Testerin_A", JETZT);
    expect(liste.uebersprungen).toEqual({ varianten: 1, sonstige: 0 });
    expect(liste.partien.map((p) => [p.id, p.gegner, p.eigeneFarbe, p.ergebnis])).toEqual([
      ["i-chesscom-uuid-4", "Gegner4", "black", "niederlage"],
      ["i-chesscom-uuid-1", "Gegner1", "white", "sieg"],
    ]);
    expect(liste.partien[0]?.bedenkzeit).toEqual({
      art: "uhr",
      grundSekunden: 300,
      zuschlagSekunden: 0,
    });
    expect(rohpartienVonChesscom({ fehler: true })).toBeNull();
  });
});
