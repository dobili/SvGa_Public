/** Tests des kleinen Markdown-Lesers des Wikis (Paket D). */
import { describe, expect, it } from "vitest";
import { bloecke, inline, seitenbloecke, seitentitel } from "./markdown";

describe("Markdown des Wikis", () => {
  it("Überschrift, Absatz, Liste mit eingerückter Folgezeile", () => {
    const text = "# Titel\n\nErste Zeile\nzweite Zeile\n\n- [ ] N1. Punkt\n      weiter\n- b";
    expect(bloecke(text)).toEqual([
      { art: "ueberschrift", ebene: 1, text: "Titel" },
      { art: "absatz", text: "Erste Zeile zweite Zeile" },
      { art: "liste", geordnet: false, punkte: ["[ ] N1. Punkt weiter", "b"] },
    ]);
  });

  it("Codeblock und Tabelle ohne Trennzeile", () => {
    expect(bloecke("```bash\nnpm ci\n```")).toEqual([{ art: "code", text: "npm ci" }]);
    expect(bloecke("| a | b |\n| --- | --- |\n| 1 | 2 |")).toEqual([
      {
        art: "tabelle",
        zeilen: [
          ["a", "b"],
          ["1", "2"],
        ],
      },
    ]);
  });

  it("Hervorhebungen; Links nur mit http(s)", () => {
    expect(inline("Siehe **Regel 1** in `CLAUDE.md`")).toEqual([
      { art: "text", text: "Siehe " },
      { art: "fett", text: "Regel 1" },
      { art: "text", text: " in " },
      { art: "code", text: "CLAUDE.md" },
    ]);
    expect(inline("[Lichess](https://lichess.org)")).toEqual([
      { art: "link", text: "Lichess", ziel: "https://lichess.org" },
    ]);
    expect(inline("[x](javascript:alert(1))")[0]).toMatchObject({ art: "text" });
  });

  it("nummerierte Liste, Titel ohne Backticks, kein doppelter Seitentitel (N1040)", () => {
    expect(bloecke("1. eins\n2. zwei")).toEqual([
      { art: "liste", geordnet: true, punkte: ["eins", "zwei"] },
    ]);
    expect(seitentitel("Die Ordner der App (`app/src/`)")).toBe("Die Ordner der App (app/src/)");
    const text = "# Die Ordner der App (`app/src/`)\n\nText";
    expect(seitenbloecke(text, "Die Ordner der App (`app/src/`)")).toEqual([
      { art: "absatz", text: "Text" },
    ]);
    expect(seitenbloecke(text, "Anderes")).toHaveLength(2);
  });
});
