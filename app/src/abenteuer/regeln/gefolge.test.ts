// Begleiter auf Wegen (Wunsch des Autors, 25.11.2026): Namen aus der Dialogvariable und die Spur.
import { describe, expect, it } from "vitest";
import orte from "../../../../inhalte/abenteuer/orte.json";
import {
  spurplatz,
  begleiterAus,
  begleiterFuer,
  begleiterGeaendert,
  eckfeld,
  schrittrichtung,
  Spur,
} from "./gefolge";

describe("Begleiter", () => {
  it("liest die Namen aus der Dialogvariable", () => {
    expect(begleiterAus({ begleiter: "juno" })).toEqual(["juno"]);
    expect(begleiterAus({ begleiter: "juno, mutter,juno" })).toEqual(["juno", "mutter"]);
    expect(begleiterAus({ begleiter: "" })).toEqual([]);
    expect(begleiterAus({})).toEqual([]);
    expect(begleiterAus({ begleiter: 3 })).toEqual([]);
  });

  it("erkennt eine Änderung", () => {
    expect(begleiterGeaendert([], ["juno"])).toBe(true);
    expect(begleiterGeaendert(["juno"], ["juno"])).toBe(false);
    expect(begleiterGeaendert(["juno"], [])).toBe(true);
  });

  it("nimmt die Begleiter des Orts dazu, deren Bedingung gilt", () => {
    const riverton = [{ name: "juno", wenn: "endeAkt1Gesehen und nicht abschiedGesehen" }];
    expect(begleiterFuer(riverton, { endeAkt1Gesehen: true })).toEqual(["juno"]);
    expect(begleiterFuer(riverton, { endeAkt1Gesehen: false })).toEqual([]);
    expect(begleiterFuer(riverton, { endeAkt1Gesehen: true, abschiedGesehen: true })).toEqual([]);
    expect(begleiterFuer(riverton, { begleiter: "juno", endeAkt1Gesehen: true })).toEqual(["juno"]);
    expect(begleiterFuer(undefined, { begleiter: "mutter" })).toEqual(["mutter"]);
  });

  it("Juno fährt nach dem Abschied in Silicon Bay heim und kommt erst in Summit City wieder (Akt 3)", () => {
    // Spieltest Akt 3 (8.12.2026, 092–111): Juno stand nach ihrer Heimfahrt weiter neben dem Helden.
    const begleiterIm = (ort: string, variablen: Readonly<Record<string, unknown>>) => {
      const eintrag = orte.orte.find((o) => o.kennung === ort);
      const liste = eintrag && "begleiter" in eintrag ? eintrag.begleiter : undefined;
      return begleiterFuer(liste, variablen);
    };
    const daheim = { endeAkt1Gesehen: true, junoHeimGesehen: true };
    expect(begleiterIm("siliconBay", { endeAkt1Gesehen: true })).toContain("juno");
    for (const ort of ["siliconBay", "riverton", "desertSprings", "wegDesertSummit"]) {
      expect(begleiterIm(ort, daheim)).not.toContain("juno");
    }
    expect(begleiterIm("desertSprings", { ...daheim, ankunftSummitGesehen: true })).toContain(
      "juno",
    );
    // Entscheidung des Autors (8.12.2026): Mama und Juno fahren ab dem Highway mit nach Summit City.
    const aufbruch = { ...daheim, endeAkt3Gesehen: true, highwayAufbruchGesehen: true };
    for (const ort of ["desertSprings", "wegDesertSummit", "summitCity"]) {
      expect(begleiterIm(ort, aufbruch)).toEqual(expect.arrayContaining(["juno", "mutter"]));
    }
    expect(begleiterIm("portDelacroix", {})).toContain("mutter");
    expect(begleiterIm("portDelacroix", { ankunftPortDelacroixGesehen: true })).not.toContain(
      "mutter",
    );
  });
});

describe("Spur", () => {
  it("der Begleiter geht den Weg des Helden ein Feld dahinter, auch um die Ecke", () => {
    const spur = new Spur({ x: 5, y: 5 }, [{ x: 4, y: 5 }]);
    expect(spur.ziel(1)).toEqual({ x: 4, y: 5 });
    spur.merke({ x: 6, y: 5 }, 2);
    expect(spur.ziel(1)).toEqual({ x: 5, y: 5 });
    spur.merke({ x: 6, y: 4 }, 2);
    expect(spur.ziel(1)).toEqual({ x: 6, y: 5 });
    expect(spur.ziel(2)).toEqual({ x: 5, y: 5 });
  });

  it("ein Schritt zurück schneidet die Spur ab, der Begleiter bleibt hinter dem Helden", () => {
    const spur = new Spur({ x: 5, y: 5 });
    spur.merke({ x: 6, y: 5 }, 3);
    spur.merke({ x: 7, y: 5 }, 3);
    spur.merke({ x: 6, y: 5 }, 3);
    expect(spur.ziel(1)).toEqual({ x: 5, y: 5 });
  });

  it("bleibt auf demselben Feld unverändert und hat nie mehr Felder als nötig", () => {
    const spur = new Spur({ x: 1, y: 1 });
    spur.merke({ x: 1, y: 1 }, 1);
    expect(spur.ziel(1)).toEqual({ x: 1, y: 1 });
    spur.merke({ x: 2, y: 1 }, 1);
    spur.merke({ x: 3, y: 1 }, 1);
    expect(spur.ziel(5)).toEqual({ x: 2, y: 1 });
  });

  it("nennt die Richtung eines Schritts", () => {
    expect(schrittrichtung({ x: 5, y: 5 }, { x: 6, y: 5 })).toBe("rechts");
    expect(schrittrichtung({ x: 5, y: 5 }, { x: 5, y: 4 })).toBe("oben");
    expect(schrittrichtung({ x: 5, y: 5 }, { x: 5, y: 5 })).toBeNull();
  });

  it("schräg: Eckfeld nur an einer Wandecke, auf freier Wiese geht der Begleiter schräg", () => {
    const offen = () => true;
    const frei = new Spur({ x: 5, y: 5 });
    frei.merke({ x: 6, y: 4 }, 3, offen);
    expect(frei.ziel(1)).toEqual({ x: 5, y: 5 });
    const mitWand = new Spur({ x: 5, y: 5 });
    mitWand.merke({ x: 6, y: 4 }, 3, (x, y) => !(x === 6 && y === 5));
    expect(mitWand.ziel(1)).toEqual({ x: 5, y: 4 });
    expect(eckfeld({ x: 1, y: 1 }, { x: 3, y: 2 }, offen)).toBeNull();
  });

  it("Treppe des Helden: die Stufe fällt weg, wenn beide Ecken frei sind, an der Wand nicht", () => {
    const wiese = new Spur({ x: 5, y: 5 });
    wiese.merke({ x: 6, y: 5 }, 3, () => true);
    wiese.merke({ x: 6, y: 6 }, 3, () => true);
    expect(wiese.ziel(1)).toEqual({ x: 5, y: 5 });
    const ecke = new Spur({ x: 5, y: 5 });
    const wand = (x: number, y: number) => !(x === 5 && y === 6);
    ecke.merke({ x: 6, y: 5 }, 3, wand);
    ecke.merke({ x: 6, y: 6 }, 3, wand);
    expect(ecke.ziel(1)).toEqual({ x: 6, y: 5 });
  });
});

describe("spurplatz (Abstand auf dem Rad, 9.12.2026)", () => {
  it("zu Fuß ein Feld je Begleiter, auf dem Rad zwei", () => {
    expect([0, 1].map((n) => spurplatz(n, false))).toEqual([1, 2]);
    expect([0, 1].map((n) => spurplatz(n, true))).toEqual([2, 4]);
  });
});

describe("Spur nach dem Versetzen (S5 Punkt 7, 9.12.2026)", () => {
  it("beginnt neu, wenn der Held mehr als zwei Felder springt", () => {
    const spur = new Spur({ x: 138, y: 18 }, [{ x: 137, y: 18 }]);
    spur.merke({ x: 72, y: 11 }, 3);
    expect(spur.ziel(1)).toEqual({ x: 72, y: 11 });
  });

  it("ein gewöhnlicher Schritt bleibt auf der Spur", () => {
    const spur = new Spur({ x: 5, y: 5 }, [{ x: 4, y: 5 }]);
    spur.merke({ x: 6, y: 5 }, 3);
    expect(spur.ziel(1)).toEqual({ x: 5, y: 5 });
  });
});
