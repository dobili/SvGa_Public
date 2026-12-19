/**
 * Tests zu dialog/loseseite.ts: Fundzeile einer losen Buchseite
 * erkennen und den Bleistiftvermerk von Seite und Fenster trennen (Wunsch des Autors 19.12.2026).
 */
import { describe, expect, it } from "vitest";
import { istLoseSeite, ohneVermerk, teileVermerk } from "./loseseite";

const SEITE = { kennung: "fund.seite07", bild: 0 };

describe("lose Buchseite im Dialog", () => {
  it("ist nur die Fundzeile des Erzählers mit einer Fundmarke", () => {
    expect(istLoseSeite("erzaehler", SEITE)).toBe(true);
    expect(istLoseSeite("wanderer", SEITE)).toBe(false);
    expect(istLoseSeite("erzaehler", { kennung: "springergabel", bild: 0 })).toBe(false);
    expect(istLoseSeite("erzaehler", null)).toBe(false);
  });

  it("teilt den deutschen Vermerk in Anführungszeichen ab", () => {
    expect(teileVermerk("Mit Bleistift darunter: „Ein Springer, zwei Ziele.“")).toEqual({
      vor: "Mit Bleistift darunter: ",
      vermerk: "„Ein Springer, zwei Ziele.“",
      nach: "",
    });
  });

  it("teilt den englischen Vermerk ab und lässt den Rest stehen", () => {
    const teile = teileVermerk("Beneath it, in pencil: “One knight, two targets.” Nothing else.");
    expect(teile.vermerk).toBe("“One knight, two targets.”");
    expect(teile.nach).toBe(" Nothing else.");
  });

  it("lässt eine Zeile ohne Anführungszeichen ganz", () => {
    expect(teileVermerk("Eine lose Seite.")).toEqual({
      vor: "Eine lose Seite.",
      vermerk: null,
      nach: "",
    });
  });

  it("lässt den Vermerk für das Fenster unter der Seite weg", () => {
    expect(ohneVermerk("Mit Bleistift darunter: „Ein Springer, zwei Ziele.“")).toBe(
      "Mit Bleistift darunter:",
    );
    expect(ohneVermerk("Eine lose Seite.")).toBe("Eine lose Seite.");
  });
});
