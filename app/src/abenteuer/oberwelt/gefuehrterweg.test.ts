/**
 * Tests für gefuehrterweg.ts: Tags `#gehe` und `#stelle` lesen, kürzester Weg auf den Kacheln,
 * Endfelder neben Figuren und der Blick am Ende (geführte Wege, 20.11.2026).
 */
import { describe, expect, it } from "vitest";
import { tagsAus } from "../dialog/geschichte";
import {
  ausweichweg,
  blickZu,
  endfelder,
  stellauftrag,
  wegauftraege,
  wegZu,
  zweiterRing,
  ueberDieTheke,
} from "./gefuehrterweg";

/** Ein 6 × 5 Raum mit einer Wand bei x = 2 (y 0 bis 3), unten offen. */
const frei = (x: number, y: number) => x >= 0 && y >= 0 && x < 6 && y < 5 && !(x === 2 && y < 4);

describe("Tags", () => {
  it("lesen Figur, Ziel als Name oder Feld, mehrere Wege einer Zeile", () => {
    const tags = tagsAus(["sprecher:erzaehler", "gehe:mutterAussen>haustuer", "gehe:held>3,21"]);
    expect(wegauftraege(tags.gehe)).toEqual([
      { wer: "mutterAussen", ziel: { name: "haustuer" } },
      { wer: "held", ziel: { feld: { x: 3, y: 21 } } },
    ]);
  });

  it("lesen „rennt“ als dritten Teil eines Wegs (21.11.2026)", () => {
    expect(wegauftraege("juno>held>rennt;victor>halleAusgang")).toEqual([
      { wer: "juno", ziel: { name: "held" }, rennt: true },
      { wer: "victor", ziel: { name: "halleAusgang" } },
    ]);
  });

  it("lesen „nebenbei“: Der Dialog wartet nicht auf den Weg (Tessa, 28.11.2026)", () => {
    expect(wegauftraege("tessa>zurueckPark>rennt>nebenbei")).toEqual([
      { wer: "tessa", ziel: { name: "zurueckPark" }, rennt: true, nebenbei: true },
    ]);
  });

  it("übergehen kaputte Teile und lesen #stelle mit Haltung", () => {
    expect(wegauftraege("held;>ambrose;held>")).toEqual([]);
    expect(stellauftrag("held>13,8>liegt")).toEqual({
      wer: "held",
      feld: { x: 13, y: 8 },
      liegt: true,
    });
    expect(stellauftrag("held>13,8")?.liegt).toBe(false);
    expect(stellauftrag("held>bett")).toBeNull();
  });

  it("lesen #stelle sitzend mit Blick (Spieltest S5, Akt 4)", () => {
    expect(stellauftrag("lily>6,4>sitzt:links")).toEqual({
      wer: "lily",
      feld: { x: 6, y: 4 },
      liegt: false,
      sitzt: "links",
    });
    expect(stellauftrag("held>6,4>sitzt")?.sitzt).toBe("unten");
    expect(stellauftrag("held>6,4>sitzt:quer")?.sitzt).toBe("unten");
    expect(stellauftrag("held>6,4>steht")?.sitzt).toBeUndefined();
  });
});

describe("Weg", () => {
  it("geht um die Wand herum, kürzester Weg, ohne den Start", () => {
    const weg = wegZu({ x: 0, y: 0 }, [{ x: 4, y: 0 }], frei);
    expect(weg?.at(-1)).toEqual({ x: 4, y: 0 });
    expect(weg).toHaveLength(12);
    expect(weg?.some((f) => f.x === 2 && f.y < 4)).toBe(false);
  });

  it("ist leer am Ziel und null ohne Weg; ein gesperrter Start (Bett) ist erlaubt", () => {
    expect(wegZu({ x: 1, y: 1 }, [{ x: 1, y: 1 }], frei)).toEqual([]);
    expect(wegZu({ x: 0, y: 0 }, [{ x: 9, y: 9 }], frei)).toBeNull();
    expect(wegZu({ x: 2, y: 0 }, [{ x: 1, y: 0 }], frei)).toEqual([{ x: 1, y: 0 }]);
  });

  it("verlässt das Bett trotz Schrittabfrage (CI 2.12.2026: Held blieb in der ersten Nacht liegen)", () => {
    // Bett auf 0,0 gesperrt; die Schrittabfrage kennt dort keine Standlage und sagt immer nein.
    const frei = Object.assign((x: number, y: number) => x >= 0 && x < 4 && y === 0 && x !== 0, {
      schritt: (von: { x: number; y: number }) => von.x !== 0,
    });
    expect(wegZu({ x: 0, y: 0 }, [{ x: 3, y: 0 }], frei)).toEqual([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
    ]);
  });

  it("endet neben einer Figur auf freien Feldern und schaut sie an", () => {
    expect(endfelder({ x: 3, y: 1 }, true, frei)).toEqual([
      { x: 4, y: 1 },
      { x: 3, y: 2 },
      { x: 3, y: 0 },
    ]);
    expect(endfelder({ x: 3, y: 1 }, false, frei)).toEqual([{ x: 3, y: 1 }]);
    expect(blickZu({ x: 3, y: 2 }, { x: 3, y: 1 })).toBe("oben");
    expect(blickZu({ x: 4, y: 1 }, { x: 3, y: 1 })).toBe("links");
    expect(blickZu({ x: 3, y: 1 }, { x: 3, y: 1 })).toBeNull();
  });
});

describe("Platz machen und dazustellen (Spieltest P7, 7.12.2026)", () => {
  it("der Held tritt aus dem Gang, damit eine Figur aus der Nische kommt", () => {
    // Nische (0, 0) über einem Gang (0, 1)..(0, 3), seitlich eine Ausbuchtung (1, 2), dann frei
    // nach rechts in Reihe 3.
    const raum = (x: number, y: number) =>
      (x === 0 && y >= 0 && y <= 3) || (y === 3 && x >= 0 && x < 4) || (x === 1 && y === 2);
    const freiMit = (h: { x: number; y: number } | null) => (x: number, y: number) =>
      raum(x, y) && !(h && h.x === x && h.y === y);
    const ziel = [{ x: 3, y: 3 }];
    const weg = ausweichweg({ x: 0, y: 1 }, { x: 0, y: 0 }, freiMit, () => ziel);
    // Er geht in die Ausbuchtung (im Gang stünde er weiter im Weg), nicht über die Nische.
    expect(weg).toEqual([
      { x: 0, y: 2 },
      { x: 1, y: 2 },
    ]);
    const platz = { x: 1, y: 2 };
    expect(wegZu({ x: 0, y: 0 }, ziel, freiMit(platz))).not.toBeNull();
  });

  it("stellt sich in den zweiten Ring, wenn neben dem Ziel alles besetzt ist", () => {
    const ring = zweiterRing({ x: 5, y: 5 }, (x, y) => !(Math.abs(x - 5) + Math.abs(y - 5) <= 1));
    expect(ring).toHaveLength(8);
    expect(ring[0]).toEqual({ x: 7, y: 5 });
  });
});

describe("ueberDieTheke (Spieltest 8.12.2026: Okoro, Darlene, Ticketschalter)", () => {
  // Raum 9 × 7; Theke auf Zeile 2 von x = 1 bis 7, Durchgang nur ganz links und rechts (x = 0, 8).
  // Die Verkäuferin steht hinter der Theke auf (4, 1), der Held kommt von (4, 6).
  const theke = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < 9 && y < 7 && !(y === 2 && x >= 1 && x <= 7);
  const figur = { x: 4, y: 1 };
  const nebenan = endfelder(figur, true, theke);

  it("endet vor der Theke, statt hinten herum auf die Verkäuferseite zu gehen", () => {
    expect(nebenan.every((f) => f.y <= 1)).toBe(true);
    expect(ueberDieTheke({ x: 4, y: 6 }, figur, nebenan, theke)).toEqual([{ x: 4, y: 3 }]);
  });

  it("geht im offenen Raum weiter neben die Figur", () => {
    const offen = (x: number, y: number) => x >= 0 && y >= 0 && x < 9 && y < 7;
    const daneben = endfelder(figur, true, offen);
    expect(ueberDieTheke({ x: 4, y: 6 }, figur, daneben, offen)).toEqual(daneben);
  });

  it("bleibt neben der Figur, wenn der Gehende schon auf ihrer Seite steht", () => {
    expect(ueberDieTheke({ x: 1, y: 0 }, figur, nebenan, theke)).toEqual(nebenan);
  });
});
