/** Tests der Umrechnung „entspricht etwa“ und der Kurvenrechnung. */
import { describe, expect, it } from "vitest";
import {
  CHESSCOM_MINDESTWERT,
  entsprichtEtwa,
  kurvenwert,
  umgerechnet,
  grenzeDerListe,
  vergleichsbereich,
} from "./umrechnung";

describe("Umrechnung", () => {
  it("Kurvenwert: linear zwischen Stützstellen, außerhalb der Randwert", () => {
    const kurve = [
      [0, 100],
      [10, 200],
    ] as const;
    expect(kurvenwert(kurve, 5)).toBe(150);
    expect(kurvenwert(kurve, -3)).toBe(100);
    expect(kurvenwert(kurve, 30)).toBe(200);
    expect(kurvenwert([], 1)).toBeNaN();
  });

  it("Lichess → chess.com und FIDE nach den Tabellen von chessgoals.com", () => {
    // Schnellschach 1680 Lichess ≈ 1340 chess.com Schnellschach; Klassisch 2120 ≈ FIDE 1965.
    expect(entsprichtEtwa("rapid", 1680)).toBeGreaterThanOrEqual(1300);
    expect(entsprichtEtwa("rapid", 1680)).toBeLessThanOrEqual(1380);
    expect(entsprichtEtwa("classical", 2120)).toBeGreaterThanOrEqual(1930);
    expect(entsprichtEtwa("classical", 2120)).toBeLessThanOrEqual(2000);
    expect(entsprichtEtwa("blitz", 1500)).toBeGreaterThan(900);
    expect(entsprichtEtwa("blitz", 1500)).toBeLessThan(1200);
    // FIDE erst ab etwa 1730 Lichess Klassisch; chess.com auch darunter (geschätzt).
    expect(entsprichtEtwa("classical", 1500)).toBeNull();
    expect(entsprichtEtwa("rapid", 900)).not.toBeNull();
    expect((entsprichtEtwa("rapid", 2000) ?? 1) % 10).toBe(0);
  });

  it("Bereich: für jede Zeitklasse auf beide Listen, breiter, wenn zwei Streuungen zusammenkommen", () => {
    const blitz = umgerechnet("blitz", 1500, "chesscom");
    const rapid = umgerechnet("rapid", 1680, "chesscom");
    expect(blitz?.ziel).toBe("chesscomBlitz");
    expect(rapid?.ziel).toBe("chesscomRapid");
    // Blitz → chess.com Blitz: nur die Streuung von Lichess Blitz (±70).
    expect((blitz?.bis ?? 0) - (blitz?.von ?? 0)).toBeLessThan(
      (rapid?.bis ?? 0) - (rapid?.von ?? 0),
    );
    expect(rapid?.von).toBeLessThan(rapid?.mitte ?? 0);
    expect(rapid?.bis).toBeGreaterThan(rapid?.mitte ?? 0);
    // Klassisch auf chess.com über Schnellschach, Blitz auf FIDE über chess.com Blitz.
    expect(umgerechnet("classical", 2120, "chesscom")?.ziel).toBe("chesscomRapid");
    expect(umgerechnet("blitz", 1900, "fide")?.ziel).toBe("fide");
    expect(umgerechnet("rapid", 1500, "fide")).toBeNull();
    expect(vergleichsbereich("classical", "fide")).toEqual({ von: 1730, bis: 2465 });
    expect(vergleichsbereich("blitz", "chesscom")?.von).toBe(1090);
  });

  it("unter den Tabellen: chess.com geschätzt mit gleichem Abstand, FIDE „unter 1660“", () => {
    // Befund des Autors 8.12.2026: Einsteiger sahen auf chess.com und FIDE nur „–“.
    const innen = umgerechnet("blitz", 1090, "chesscom");
    expect(innen?.mitte).toBe(500);
    expect(innen?.geschaetzt).toBe(false);
    const unten = umgerechnet("blitz", 990, "chesscom");
    expect(unten?.mitte).toBe(400);
    expect(unten?.geschaetzt).toBe(true);
    // Doppelt so breiter Bereich wie innerhalb.
    expect((unten?.bis ?? 0) - (unten?.von ?? 0)).toBe(2 * ((innen?.bis ?? 0) - (innen?.von ?? 0)));
    // Nie unter der kleinsten Zahl von chess.com.
    const ganzUnten = umgerechnet("blitz", 400, "chesscom");
    expect(ganzUnten?.mitte).toBe(CHESSCOM_MINDESTWERT);
    expect(ganzUnten?.von).toBe(CHESSCOM_MINDESTWERT);
    // Schnellschach 1000 und Klassisch 1200 bekommen auf chess.com Schnellschach eine Zahl.
    for (const [tempo, wert] of [
      ["rapid", 1000],
      ["classical", 1200],
    ] as const) {
      const u = umgerechnet(tempo, wert, "chesscom");
      expect(u?.geschaetzt).toBe(true);
      expect(u?.mitte).toBeGreaterThanOrEqual(CHESSCOM_MINDESTWERT);
    }
    // FIDE: keine Zahl, aber die Grenze.
    expect(umgerechnet("rapid", 1000, "fide")).toBeNull();
    expect(grenzeDerListe("rapid", 1000, "fide")).toEqual({ richtung: "unter", grenze: 1660 });
    expect(grenzeDerListe("rapid", 1000, "chesscom")).toBeNull();
    expect(grenzeDerListe("classical", 2120, "fide")).toBeNull();
  });

  it("über den Tabellen: chess.com geschätzt, FIDE „über 2480“", () => {
    // Befund des Autors 8.12.2026: Blitz 2800 (eine Partie) zeigte auf chess.com nur „–“.
    const oben = umgerechnet("blitz", 2800, "chesscom");
    expect(oben?.geschaetzt).toBe(true);
    expect(oben?.mitte).toBeGreaterThan(3000);
    const rapid = umgerechnet("rapid", 2850, "chesscom");
    expect(rapid?.ziel).toBe("chesscomRapid");
    expect(rapid?.mitte).toBeGreaterThan(2430);
    expect(umgerechnet("blitz", 2800, "fide")).toBeNull();
    expect(grenzeDerListe("blitz", 2800, "fide")).toEqual({ richtung: "ueber", grenze: 2480 });
  });
});
