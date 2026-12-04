// Tests der Lesefunktion für die Extras aus dem Spielstand (extramerkmale.ts).
import { describe, expect, it } from "vitest";
import { extramerkmale } from "./extramerkmale";

describe("extramerkmale", () => {
  it("ohne Spielstand null", () => {
    expect(extramerkmale(null)).toBeNull();
  });

  it("liest Akt, Liga und Dialogvariablen", () => {
    const stand = {
      handlung: { akt: 2, szene: "akt2.start", liga: "silber" as const, durchlauf: 1 },
      dialogvariablen: { victorGesehen: true, nadelRiverton: 1 },
    };
    expect(extramerkmale(stand)).toEqual({
      akt: 2,
      liga: "silber",
      variablen: { victorGesehen: true, nadelRiverton: 1 },
    });
  });
});
