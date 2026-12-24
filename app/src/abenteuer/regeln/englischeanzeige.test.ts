/**
 * Englische Anzeige im Spiel (Funde der Prüfrunde 24.12.2026): Die Liste der Herausforderungen
 * nennt „Mrs. Schulz“ statt „Frau Schulz“, die Ergebniskarte „3.5“ statt „3,5“ Punkte.
 */
import { afterEach, describe, expect, it } from "vitest";
import { ladeSprache, setzeSprache } from "../../i18n/sprache";
import { punktetext } from "./aufgaben";
import { getroffenVariable, herausforderungen } from "./herausforderer";

const GETROFFEN = Object.fromEntries(
  ["frau-schulz", "opa-heinz"].map((bot) => [getroffenVariable(bot), true]),
);
const namen = () =>
  herausforderungen(GETROFFEN)
    .map((h) => h.bot.name)
    .sort();

describe("Namen und Zahlen folgen der Sprache der App", () => {
  afterEach(() => {
    setzeSprache("de");
  });

  it("deutsch: Frau Schulz, Opa Heinz, 3,5", () => {
    expect(namen()).toEqual(["Frau Schulz", "Opa Heinz"]);
    expect(punktetext(3.5)).toBe("3,5");
  });

  it("englisch: Mrs. Schulz, Grandpa Heinz, 3.5", async () => {
    await ladeSprache("en");
    setzeSprache("en");
    expect(namen()).toEqual(["Grandpa Heinz", "Mrs. Schulz"]);
    expect(punktetext(3.5)).toBe("3.5");
    expect(punktetext(3)).toBe("3");
  });
});
