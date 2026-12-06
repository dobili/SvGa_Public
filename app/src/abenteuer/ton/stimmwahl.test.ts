/**
 * Tests für die Wahl von Ambroses Stimme (ton/stimmwahl.ts) mit Stimmenlisten, wie sie iPhone,
 * Android-Chrome und Windows-Edge melden.
 */
import { describe, expect, it } from "vitest";
import {
  sprichtSprache,
  stimmenFuer,
  stimmpunkte,
  waehleStimme,
  type Geraetestimme,
} from "./stimmwahl";

/** Eine Stimme wie vom Gerät; Kennung gleich dem Namen. */
function stimme(name: string, lang: string, lokal = true, vorgabe = false): Geraetestimme {
  return { name, lang, voiceURI: name, localService: lokal, default: vorgabe };
}

const IPHONE = [
  stimme("Anna", "de-DE", true, true),
  stimme("Martin", "de-DE"),
  stimme("Grandpa (Deutsch (Deutschland))", "de-DE"),
  stimme("Bubbles", "en-US"),
  stimme("Samantha", "en-US"),
  stimme("Daniel", "en-GB"),
];

const ANDROID = [
  stimme("Deutsch Deutschland", "de_DE", true, true),
  stimme("English United States", "en_US"),
];

const EDGE = [
  stimme("Microsoft Katja - German (Germany)", "de-DE", true),
  stimme("Microsoft Conrad Online (Natural) - German (Germany)", "de-DE", false),
  stimme("Google Deutsch", "de-DE", false),
];

describe("Stimmwahl", () => {
  it("erkennt die Sprache auch in der Android-Schreibweise", () => {
    expect(sprichtSprache({ lang: "de_DE" }, "de")).toBe(true);
    expect(sprichtSprache({ lang: "de-AT" }, "de")).toBe(true);
    expect(sprichtSprache({ lang: "en-GB" }, "de")).toBe(false);
    expect(stimmenFuer(IPHONE, "en").map((s) => s.name)).toEqual(["Bubbles", "Samantha", "Daniel"]);
  });

  it("nimmt den alten Mann vor dem Mann vor der Frau, keine Spielerei-Stimme", () => {
    expect(waehleStimme(IPHONE, "de")?.name).toBe("Grandpa (Deutsch (Deutschland))");
    expect(waehleStimme(IPHONE.slice(0, 2), "de")?.name).toBe("Martin");
    expect(waehleStimme(IPHONE, "en")?.name).toBe("Daniel");
    expect(stimmpunkte(stimme("Bubbles", "en-US"), "en")).toBeLessThan(0);
  });

  it("nimmt eine Männerstimme mit Netz vor einer Frauenstimme auf dem Gerät", () => {
    expect(waehleStimme(EDGE, "de")?.name).toBe(
      "Microsoft Conrad Online (Natural) - German (Germany)",
    );
  });

  it("ohne erkennbares Geschlecht die Vorgabe des Geräts", () => {
    expect(waehleStimme(ANDROID, "de")?.name).toBe("Deutsch Deutschland");
  });

  it("die gewählte Stimme gilt, wenn das Gerät sie in der Sprache hat", () => {
    expect(waehleStimme(IPHONE, "de", "Anna")?.name).toBe("Anna");
    // Auf einem anderen Gerät fehlt sie: Das Spiel wählt selbst.
    expect(waehleStimme(ANDROID, "de", "Anna")?.name).toBe("Deutsch Deutschland");
    // Eine englische Stimme gilt nicht für Deutsch.
    expect(waehleStimme(IPHONE, "de", "Daniel")?.name).toBe("Grandpa (Deutsch (Deutschland))");
  });

  it("null, wenn das Gerät keine Stimme in der Sprache hat", () => {
    expect(waehleStimme(EDGE, "en")).toBeNull();
    expect(waehleStimme([], "de")).toBeNull();
  });

  it("„Tom“ steckt nicht in „Tomás“", () => {
    expect(stimmpunkte(stimme("Tomás", "es-ES", false), "es")).toBe(0);
  });
});
