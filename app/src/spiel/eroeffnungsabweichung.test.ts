/**
 * Tests: die erste eigene Abweichung des Lesers von der Eröffnung des Buches (Funktion B) mit dem
 * Eröffnungsindex der echten Kapitel 2 und 3.
 */
import { describe, expect, it } from "vitest";
import { findeEigeneAbweichung, stellungskennung, zugMitNummer } from "./eroeffnungsabweichung";
import { partieAus, QUELLEN } from "./eroeffnungsabweichung.testhilfe";

/** Spanisch bis 5... Le7, danach 6. h3 statt 6. Te1 (Weiß verlässt das Buch). */
const SPANISCH_H3 = "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 h3 b5";

describe("findeEigeneAbweichung", () => {
  it("findet 6. h3 statt 6. Te1 in der Spanischen Partie", () => {
    const fund = findeEigeneAbweichung(partieAus(SPANISCH_H3, "white"), QUELLEN);
    expect(fund).toMatchObject({
      halbzug: 10,
      gespielt: "h3",
      eroeffnung: "Spanische Partie",
      kapitel: 2,
    });
    expect(fund?.buchzuege[0]).toBe("Re1");
    expect(fund?.abbildung).toBe("2.4");
  });

  it("Schottisch: 5. Lc4 statt 5. Sc3, Abbildung aus dem Abschnitt der Schottischen Partie", () => {
    const partie = partieAus("e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Bc4", "white");
    const fund = findeEigeneAbweichung(partie, QUELLEN);
    expect(fund).toMatchObject({ halbzug: 8, gespielt: "Bc4", buchzuege: ["Nc3"] });
    expect(fund).toMatchObject({ eroeffnung: "Schottische Partie", abbildung: "2.33" });
  });

  it("ein anderer Buchzug ist keine Abweichung (Italienisch statt Spanisch)", () => {
    const fund = findeEigeneAbweichung(partieAus("e4 e5 Nf3 Nc6 Bc4 Bc5 h3", "white"), QUELLEN);
    expect(fund?.halbzug).toBe(6);
    expect(fund?.eroeffnung).not.toBe("Spanische Partie");
  });

  it("weicht zuerst die Gegenseite ab, gibt es keine Abweichung", () => {
    expect(findeEigeneAbweichung(partieAus("e4 e5 Nf3 h6 h3", "white"), QUELLEN)).toBeNull();
  });

  it("als Schwarz: 2... a6 statt eines Buchzuges", () => {
    const fund = findeEigeneAbweichung(partieAus("e4 e5 Nf3 a6 Nxe5", "black"), QUELLEN);
    expect(fund).toMatchObject({ halbzug: 3, gespielt: "a6" });
    expect(fund?.buchzuege).toContain("Nc6");
  });

  it("eingelesene Partie: nur die gewählte Farbe zählt", () => {
    const importiert = { importiert: { weiss: "A", schwarz: "B" } };
    const partie = partieAus("e4 e5 Nf3 h6 h3", "white", "p1", undefined, importiert);
    expect(findeEigeneAbweichung(partie, QUELLEN)).toBeNull();
    const alsSchwarz = partieAus("e4 e5 Nf3 h6 h3", "black", "p1", undefined, importiert);
    expect(findeEigeneAbweichung(alsSchwarz, QUELLEN)?.gespielt).toBe("h6");
  });

  it("ganz im Buch: keine Abweichung", () => {
    expect(findeEigeneAbweichung(partieAus("e4 e5 Nf3 Nc6 Bb5", "white"), QUELLEN)).toBeNull();
  });

  it("Partien des Schach-Abenteuers zählen nicht", () => {
    const abenteuer = { abenteuer: { kennung: "probe" } };
    const partie = partieAus(SPANISCH_H3, "white", "p1", undefined, abenteuer);
    expect(findeEigeneAbweichung(partie, QUELLEN)).toBeNull();
  });
});

describe("Kennung und Zugnummer", () => {
  it("dieselbe Stellung mit anderen Zugzählern hat dieselbe Kennung", () => {
    const a = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
    expect(stellungskennung(a)).toBe(stellungskennung(a.replace(/ 2 3$/, " 0 9")));
    expect(stellungskennung(a)).toBe(
      "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -",
    );
  });

  it("Zug mit Nummer im Buchformat", () => {
    expect(zugMitNummer("8/8/8/8/8/8/8/8 w - - 0 6", "Le2")).toBe("6. Le2");
    expect(zugMitNummer("8/8/8/8/8/8/8/8 b - - 0 6", "Le7")).toBe("6... Le7");
  });
});
