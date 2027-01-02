/** Tests der Trennstellen langer Wörter (wortfugen.ts). */
import { describe, expect, it } from "vitest";
import de from "../../../../inhalte/abenteuer/texte/de.json";
import en from "../../../../inhalte/abenteuer/texte/en.json";
import { mitFugen, WEICHES_TRENNZEICHEN, WORTFUGEN } from "./wortfugen";

describe("Wortfugen", () => {
  it("setzt die Fugen auch in gebeugten Wörtern und lässt den Rest stehen", () => {
    const text = mitFugen("Zwei Landesmeisterschaften, ein Brett");
    expect(text.replaceAll(WEICHES_TRENNZEICHEN, "|")).toBe(
      "Zwei Landes|meister|schaften, ein Brett",
    );
    expect(mitFugen("Ein Brett")).toBe("Ein Brett");
  });

  it("kennt nur Wörter, die im Spiel vorkommen", () => {
    const texte = Object.values({ ...de })
      .concat(Object.values({ ...en }))
      .join("\n");
    const tot = WORTFUGEN.filter((w) => !texte.includes(w.replaceAll("|", "")));
    expect(tot).toEqual([]);
  });
});
