/** Tests für portraetblatt.ts: Felder der Porträtblätter aus inhalte/abenteuer/portraetblatt.json. */
import { describe, expect, it } from "vitest";
import aufbauDatei from "../../../../inhalte/abenteuer/portraetblatt.json";
import { blattfeld, blattpfad, type Blattaufbau } from "./portraetblatt";
import { FASSUNGEN, portraetpfad } from "./portraetpfad";

const AUFBAU = aufbauDatei as unknown as Blattaufbau;

describe("Porträtblatt", () => {
  it("findet das Feld über Stimmung und Fassung", () => {
    expect(blattfeld(AUFBAU, null)).toEqual({ spalte: 0, zeile: 0 });
    expect(blattfeld(AUFBAU, "froh")).toEqual({ spalte: 1, zeile: 0 });
    expect(blattfeld(AUFBAU, "bitter")).toEqual({ spalte: 1, zeile: 1 });
    expect(blattfeld(AUFBAU, "lacht")).toEqual({ spalte: 2, zeile: 1 });
    expect(blattfeld(AUFBAU, "ueberrascht")).toEqual({ spalte: 0, zeile: 1 });
    expect(blattfeld(AUFBAU, "unbekannt")).toEqual({ spalte: 0, zeile: 0 });
  });

  it("ordnet jede Stimmung der Dialoge einer vorhandenen Fassung zu", () => {
    for (const fassung of Object.values(AUFBAU.stimmungen)) {
      expect(AUFBAU.fassungen[fassung], fassung).toBeDefined();
    }
  });

  it("zeigt „alt“ als nachdenkliches Feld desselben Gesichts (Befund des Autors 25.12.2026)", () => {
    expect(blattfeld(AUFBAU, "alt", "ambrose")).toEqual({ spalte: 2, zeile: 0 });
    expect(FASSUNGEN).not.toContain("alt");
  });

  it("Blick zum Coach: eigenes Bild, sonst das bisherige Gesicht vom Blatt (27.12.2026)", () => {
    expect(portraetpfad("ambrose", "blickBesorgt")).toBe("portraets/ambrose-blick-besorgt.svg");
    expect(portraetpfad("ambrose", "blickLaechelt")).toBe("portraets/ambrose-blick-laechelt.svg");
    expect(blattfeld(AUFBAU, "blickLaechelt", "ambrose")).toEqual({ spalte: 1, zeile: 0 });
    expect(blattfeld(AUFBAU, "blickBesorgt", "ambrose")).toEqual({ spalte: 2, zeile: 0 });
  });

  it("bildet den Pfad des Blatts", () => {
    expect(blattpfad("coachDelgado", "froh")).toBe("portraets/blatt/coach-delgado.png");
    expect(blattpfad("ambrose", "jung")).toBe("portraets/blatt/ambrose-jung.png");
  });

  it("weicht je Figur ab, wenn die Datei es verlangt (Bündel H; Ambrose seit 8.12.2026 neu gezeichnet)", () => {
    const mitAbweichung = { ...AUFBAU, abweichungen: { ambrose: { nachdenklich: "neutral" } } };
    expect(blattfeld(mitAbweichung, "nachdenklich", "ambrose")).toEqual({ spalte: 0, zeile: 0 });
    expect(blattfeld(mitAbweichung, "nachdenklich", "ward")).toEqual({ spalte: 2, zeile: 0 });
    expect(blattfeld(AUFBAU, "nachdenklich", "ambrose")).toEqual({ spalte: 2, zeile: 0 });
    expect(blattfeld(AUFBAU, "laechelt", "ambrose")).toEqual({ spalte: 1, zeile: 0 });
  });
});
