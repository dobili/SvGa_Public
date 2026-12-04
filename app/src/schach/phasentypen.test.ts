/**
 * Tests der Endspieltypen nach Material (Wunsch des Autors, 6.11.2026, Q15-1), mit der
 * schachlichen Prüfung vom 4.12.2026: reine Typen nur bei gleichem Material je Figurenart.
 */
import { describe, expect, it } from "vitest";
import { endspieltyp, qualitaetMehr } from "./phasentypen";
import { stellungAusFen } from "./stellung";

function brett(fen: string) {
  const s = stellungAusFen(fen);
  if (!s.ok) throw new Error(s.fehler);
  return s.wert.brett;
}

/** Könige g7 und g2, Bauern f7 g6 gegen f2 g3; dazu die Figuren der Reihen 6 und 3. */
function mit(schwarz: string, weiss: string): string {
  return `8/5pk1/${schwarz}/8/8/${weiss}/5PK1/8 w - - 0 1`;
}

describe("Endspieltypen", () => {
  it("ordnet die reinen Typen nach Material", () => {
    expect(endspieltyp(brett(mit("6p1", "6P1")))).toBe("bauern");
    expect(endspieltyp(brett(mit("r5p1", "R5P1")))).toBe("turm");
    expect(endspieltyp(brett(mit("q5p1", "Q5P1")))).toBe("dame");
    expect(endspieltyp(brett(mit("b5p1", "B5P1")))).toBe("laeuferUngleich");
    expect(endspieltyp(brett(mit("1b4p1", "B5P1")))).toBe("laeuferGleich");
    expect(endspieltyp(brett(mit("n5p1", "N5P1")))).toBe("springer");
    expect(endspieltyp(brett(mit("n5p1", "B5P1")))).toBe("laeuferSpringer");
    expect(endspieltyp(brett(mit("nb4p1", "BN4P1")))).toBe("leichtfiguren");
  });

  it("Turm gegen Leichtfigur und Qualität mehr (Kapitel 9, Turm gegen Läufer; Kapitel 1)", () => {
    expect(endspieltyp(brett(mit("n5p1", "R5P1")))).toBe("turmLeichtfigur");
    const qualitaet = brett(mit("rb4p1", "RR4P1"));
    expect(endspieltyp(qualitaet)).toBe("qualitaet");
    expect(qualitaetMehr(qualitaet)).toBe("white");
    expect(qualitaetMehr(brett(mit("rr4p1", "RN4P1")))).toBe("black");
  });

  it("ungleiches Material ohne eigenen Typ ist gemischt (früher Fehlklassifikationen)", () => {
    // Turm gegen nichts hieß früher „Turmendspiel“.
    expect(endspieltyp(brett(mit("6p1", "R5P1")))).toBe("gemischt");
    // Zwei Läufer gegen einen hieß früher „gleichfarbige Läufer“.
    expect(endspieltyp(brett(mit("1b4p1", "B4BP1")))).toBe("gemischt");
    // Turm und Läufer gegen Turm und Springer hieß früher „Turm gegen Leichtfigur“.
    expect(endspieltyp(brett(mit("rn4p1", "RB4P1")))).toBe("gemischt");
    expect(endspieltyp(brett(mit("qr4p1", "QR4P1")))).toBe("gemischt");
  });
});
