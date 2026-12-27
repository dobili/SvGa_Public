/**
 * Tests der Texte der Spielhülle (docs/spiel/18_Spielhuelle.md, Abschnitt 3): Der Status spricht
 * in der Sprache der Geschichte, der Kopf findet das Porträt des Gegners.
 */
import { describe, expect, it } from "vitest";
import type { Partie } from "../../spiel/partie";
import {
  endgrund,
  gegnerName,
  sprecherAusPfad,
  sprecherAusSchluessel,
  statustext,
} from "./huellentexte";

describe("Spielhülle: Texte", () => {
  it("nennt den Gegner beim Namen, wenn er am Zug ist", () => {
    expect(statustext({ fehler: null, engineDenkt: true }, "Skater Jo")).toBe(
      "Skater Jo überlegt …",
    );
  });

  it("sagt dem Leser, dass er am Zug ist", () => {
    expect(statustext({ fehler: null, engineDenkt: false }, "Skater Jo")).toBe("Du bist am Zug.");
  });

  it("zeigt einen Fehler der Engine statt des Status", () => {
    expect(statustext({ fehler: "Zeit", engineDenkt: true }, "Jo")).toContain("Zeit");
  });

  it("liest die Sprecherkennung aus dem Porträtpfad", () => {
    expect(sprecherAusPfad("portraets/coach-delgado.svg")).toBe("coach-delgado");
    expect(sprecherAusPfad(undefined)).toBeNull();
  });

  it("liest die Sprecherkennung aus dem Namensschlüssel dessen, der die Aufgaben stellt", () => {
    expect(sprecherAusSchluessel("figur.coachDelgado.name")).toBe("coachDelgado");
    expect(sprecherAusSchluessel("ort.mapleFalls.name")).toBeNull();
  });

  it("nimmt den Namen aus der Partie, sonst „Gegner“", () => {
    const mitName = { einstellung: { botName: "Big Joe" } } as unknown as Partie;
    expect(gegnerName(mitName)).toBe("Big Joe");
    expect(gegnerName(null)).toBe("Gegner");
  });

  it("sagt das Ende in der Sprache der Geschichte, nicht „Die Engine hat aufgegeben.“", () => {
    const ende = (e: object) =>
      ({ einstellung: { eigeneFarbe: "white" }, ende: e }) as unknown as Partie;
    expect(endgrund(ende({ art: "aufgabe", sieger: "white" }), "Skater Jo")).toBe(
      "Skater Jo gibt auf.",
    );
    expect(endgrund(ende({ art: "aufgabe", sieger: "black" }), "Skater Jo")).toBe("Du gibst auf.");
    expect(endgrund(ende({ art: "matt", sieger: "black" }), "Jo")).toBe("Matt. Jo hat gewonnen.");
    expect(endgrund(ende({ art: "patt" }), "Jo")).toBeNull();
  });

  it("Räuberschach: Der Satz passt zum Sieger, nicht „Alles verloren und damit gewonnen“ unter Verloren", () => {
    const partie = (fen: string, sieger: "white" | "black", art = "variante") =>
      ({
        einstellung: { eigeneFarbe: "white", startFen: fen },
        zuege: [],
        ende: { art, sieger, grund: "variante.raeuberschach.ende" },
      }) as unknown as Partie;
    const nurSchwarz = "8/8/8/3r4/8/8/8/8 w - - 0 40";
    const nurWeiss = "8/8/8/3R4/8/8/8/8 b - - 0 40";
    const fest = "8/8/8/3p4/3P4/8/8/8 w - - 0 40";
    expect(endgrund(partie(nurSchwarz, "white"), "Ivy")).toMatch(
      /^Du bist zuerst alle Figuren los/,
    );
    expect(endgrund(partie(nurWeiss, "black"), "Ivy")).toMatch(/^Ivy ist zuerst alle Figuren los/);
    expect(endgrund(partie(fest, "white"), "Ivy")).toMatch(/^Du kannst nicht mehr ziehen/);
    expect(endgrund(partie(fest, "black"), "Ivy")).toMatch(/^Ivy kann nicht mehr ziehen/);
    expect(endgrund(partie(fest, "white", "varianteRemis"), "Ivy")).not.toMatch(/gewinnt/);
  });

  it("die anderen Varianten sagen nur, was geschah, ohne einen Sieger zu behaupten", () => {
    for (const v of ["dreischach", "atomschach", "koenigDerHuegel", "koenigsrennen"]) {
      for (const sieger of ["white", "black"]) {
        const partie = {
          einstellung: { eigeneFarbe: "white" },
          ende: { art: "variante", sieger, grund: `variante.${v}.ende` },
        } as unknown as Partie;
        expect(endgrund(partie, "Ivy")).not.toMatch(/gewonnen|verloren|gewinnt|Du |Ivy/);
      }
    }
  });
});
