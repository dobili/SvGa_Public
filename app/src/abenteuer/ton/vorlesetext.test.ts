/**
 * Tests für das Herrichten der Zeilen zum Vorlesen (ton/vorlesetext.ts): Zugnotation in Worten,
 * störende Zeichen fort. Beispiele aus Ambroses Zeilen (Erinnerung London 1851, Wegweiser).
 */
import { describe, expect, it } from "vitest";
import { vorlesetext, zugnotationInWorten } from "./vorlesetext";

describe("Zugnotation in Worten", () => {
  it("liest deutsche Kurzschrift mit Figur, Schlag, Schach und Zugnummer", () => {
    expect(zugnotationInWorten("Ich nahm: 37. Txd7.", "de")).toBe(
      "Ich nahm: Zug 37: Turm schlägt d7.",
    );
    expect(zugnotationInWorten("Ich zog: 39. Dg3+.", "de")).toBe(
      "Ich zog: Zug 39: Dame g3, Schach.",
    );
    expect(zugnotationInWorten("er schlägt zurück: 40. Kxg3.", "de")).toBe(
      "er schlägt zurück: Zug 40: König schlägt g3.",
    );
    expect(zugnotationInWorten("Sf3", "de")).toBe("Springer f3");
    expect(zugnotationInWorten("Lb5", "de")).toBe("Läufer b5");
  });

  it("Bauernschlag, Umwandlung, Rochade, Matt, Ausgangsfeld und Figurzeichen", () => {
    expect(zugnotationInWorten("exd5", "de")).toBe("Bauer e schlägt d5");
    expect(zugnotationInWorten("e8=D", "de")).toBe("e8, Umwandlung in Dame");
    expect(zugnotationInWorten("O-O und 0-0-0", "de")).toBe("kurze Rochade und lange Rochade");
    expect(zugnotationInWorten("Th8#", "de")).toBe("Turm h8, matt");
    expect(zugnotationInWorten("Sbd2", "de")).toBe("Springer b d2");
    expect(zugnotationInWorten("♘f3", "de")).toBe("Springer f3");
    expect(zugnotationInWorten("1...e5", "de")).toBe("Zug 1: e5");
  });

  it("liest englische Kurzschrift", () => {
    expect(zugnotationInWorten("Nf3", "en")).toBe("Knight f3");
    expect(zugnotationInWorten("Bxc4+", "en-US")).toBe("Bishop takes c4, check");
    expect(zugnotationInWorten("O-O-O", "en")).toBe("castles queenside");
  });

  it("lässt bloße Felder und Wörter mit Ziffern unberührt", () => {
    expect(zugnotationInWorten("Natürlich b5. König nach h1.", "de")).toBe(
      "Natürlich b5. König nach h1.",
    );
    expect(zugnotationInWorten("Bus S1, Papier A4, der K2, Dax3er", "de")).toBe(
      "Bus S1, Papier A4, der K2, Dax3er",
    );
  });
});

describe("Säubern zum Vorlesen", () => {
  it("nimmt Anführungszeichen, Pfeile und Platzhalterreste fort", () => {
    expect(vorlesetext("Ein Wegweiser: „Summit City ↑ 2 Meilen.“", "de")).toBe(
      "Ein Wegweiser: Summit City 2 Meilen.",
    );
    expect(vorlesetext("Sag {rv_ihm}, es wäre mir eine Ehre.", "de")).toBe(
      "Sag, es wäre mir eine Ehre.",
    );
    expect(vorlesetext("<b>Achtung</b> *jetzt* [bitte]", "de")).toBe("Achtung jetzt bitte");
  });

  it("macht Gedankenstrich und Auslassung zur Pause", () => {
    expect(vorlesetext("Dieser Zug, Lou – dieser Zug.", "de")).toBe("Dieser Zug, Lou, dieser Zug.");
    expect(vorlesetext("Der gewissenhafte, unerträgliche …", "de")).toBe(
      "Der gewissenhafte, unerträgliche.",
    );
    expect(vorlesetext("Ich … ich weiß.", "de")).toBe("Ich, ich weiß.");
  });

  it("behält Apostrophe im Wort und liest „&“ als Wort", () => {
    expect(vorlesetext("Don’t worry, it's “fine” & calm.", "en")).toBe(
      "Don’t worry, it's fine and calm.",
    );
  });

  it("liefert leer, wenn nichts Sprechbares bleibt", () => {
    expect(vorlesetext(" … ↑ ", "de")).toBe("");
  });
});
