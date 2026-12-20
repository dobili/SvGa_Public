// Ansicht und Teilbilder der Kartenfotos (kartenfototeile.ts): Grenzen von WebGL, Abdeckung langer
// Karten (Befund der Sichtprüfer 30.11.2026: Geysirbecken schwarz, Bergstraße verschoben).
import { describe, expect, it } from "vitest";
import {
  Abdeckung,
  bildlage,
  erreichbareFelder,
  feldNahe,
  GRENZE_FLAECHE,
  GRENZE_PX,
  grosseAnsicht,
  naechsteHeldenlage,
} from "./kartenfototeile";

const RAND = 392;
const HOCH = { breite: 390, hoehe: 844 };
const KACHEL = 48;

describe("grosseAnsicht", () => {
  it("zeigt Riverton ganz, ohne Mindestquerformat", () => {
    const plan = grosseAnsicht({ breite: 72 * KACHEL, hoehe: 56 * KACHEL }, RAND, HOCH);
    expect(plan).toEqual({ width: 3456 + 2 * RAND, height: 2688 + 2 * RAND, achse: null });
  });

  it("macht hohe Karten hoch statt 1,3 : 1 quer (Bergstraße 40 × 130)", () => {
    const plan = grosseAnsicht({ breite: 40 * KACHEL, hoehe: 130 * KACHEL }, RAND, HOCH);
    expect(plan).toEqual({ width: 1920 + 2 * RAND, height: 6240 + 2 * RAND, achse: null });
  });

  it("teilt Karten über der Grenze entlang ihrer langen Achse", () => {
    const geysir = grosseAnsicht({ breite: 30 * KACHEL, hoehe: 170 * KACHEL }, RAND, HOCH);
    expect(geysir).toEqual({ width: 1440 + 2 * RAND, height: GRENZE_PX, achse: "y" });
    const zedern = grosseAnsicht({ breite: 240 * KACHEL, hoehe: 34 * KACHEL }, RAND, HOCH);
    expect(zedern.achse).toBe("x");
    expect(zedern.width).toBe(GRENZE_PX);
  });

  it("bleibt unter der Fläche, an der der WebGL-Kontext abstürzte", () => {
    const plan = grosseAnsicht({ breite: 160 * KACHEL, hoehe: 150 * KACHEL }, 0, HOCH);
    expect(plan.width * plan.height).toBeLessThanOrEqual(GRENZE_FLAECHE);
    expect(plan.achse).not.toBeNull();
  });

  it("kleine Karten bekommen mindestens das Hochformat", () => {
    const plan = grosseAnsicht({ breite: 100, hoehe: 100 }, 0, HOCH);
    expect(plan).toEqual({ width: 390, height: 844, achse: null });
  });
});

describe("Abdeckung", () => {
  it("deckt nur Neues und lässt das Fenster um den Helden frei", () => {
    const a = new Abdeckung(100);
    expect(a.decke({ von: 0, bis: 60 }, { von: 20, bis: 30 })).toEqual([
      { von: 0, bis: 20 },
      { von: 30, bis: 60 },
    ]);
    expect(a.ersteLuecke()).toBe(20);
    expect(a.decke({ von: 10, bis: 100 })).toEqual([
      { von: 20, bis: 30 },
      { von: 60, bis: 100 },
    ]);
    expect(a.ersteLuecke()).toBeNull();
  });

  it("begrenzt Abschnitte auf die Karte", () => {
    const a = new Abdeckung(10);
    expect(a.decke({ von: -5, bis: 50 })).toEqual([{ von: 0, bis: 10 }]);
  });
});

describe("naechsteHeldenlage", () => {
  it("setzt den Held so, dass die Ansicht kurz vor der Lücke beginnt", () => {
    expect(naechsteHeldenlage(7500, 4000, 96, 20000, 192)).toBe(11404);
  });

  it("stellt ihn am Kartenende vor die Lücke, damit sein Fenster sie nicht verdeckt", () => {
    expect(naechsteHeldenlage(8900, 4000, 96, 9120, 192)).toBe(8516);
  });

  it("beginnt vor einer Lücke am Kartenanfang mit der Überlappung", () => {
    expect(naechsteHeldenlage(0, 3910, 96, 9120, 192)).toBe(3814);
  });

  it("deckt den Kanalweg, obwohl die Kamera den Helden nicht mittig hält", () => {
    // Nachbau des Fehlers vom 20.12.2026: Kanalweg 9120 px hoch, Ansicht 8000, der Held steht
    // 3910 px vom Anfang der Ansicht; der erste Teil liegt am unteren Rand (1360 bis 9120).
    const laenge = 190 * KACHEL;
    const sicht = 8000;
    const versatz = 3910;
    const fenster = 4 * KACHEL;
    const abdeckung = new Abdeckung(laenge);
    const ansicht = (held: number) => {
      const von = Math.min(held - versatz, laenge - sicht);
      return { von: Math.max(0, von), bis: Math.min(laenge, von + sicht) };
    };
    abdeckung.decke({ von: 1360, bis: laenge });
    let heldImBild = sicht / 2; // erster Teil am Rand: Annahme „Mitte“ wie kartenfotobild.ts
    let teile = 1;
    for (let luecke = abdeckung.ersteLuecke(); luecke !== null; luecke = abdeckung.ersteLuecke()) {
      const ziel = naechsteHeldenlage(luecke, heldImBild, 2 * KACHEL, laenge, fenster);
      const held = Math.floor(ziel / KACHEL) * KACHEL + KACHEL / 2;
      const ab = ansicht(held);
      const neu = abdeckung.decke(ab, { von: held - fenster, bis: held + fenster });
      expect(neu.length).toBeGreaterThan(0);
      if (ab.von > 0 && ab.bis < laenge) heldImBild = held - ab.von; // gemessen wie im Spiel
      teile += 1;
      expect(teile).toBeLessThan(6);
    }
    expect(teile).toBeLessThanOrEqual(4);
  });

  it("deckt den Zedernpfad in wenigen Teilen (Kamera hält an den Rändern)", () => {
    // Nachbau: Ansicht 8000 breit, Kamera mittig auf dem Helden, an den Kartenrändern begrenzt.
    const laenge = 240 * KACHEL;
    const sicht = 8000;
    const fenster = 4 * KACHEL;
    const abdeckung = new Abdeckung(laenge);
    const ansicht = (held: number) => {
      const von = Math.min(Math.max(0, held - sicht / 2), laenge - sicht);
      return { von, bis: von + sicht };
    };
    abdeckung.decke(ansicht(3 * KACHEL));
    let teile = 1;
    for (let luecke = abdeckung.ersteLuecke(); luecke !== null; luecke = abdeckung.ersteLuecke()) {
      const held = naechsteHeldenlage(luecke, sicht / 2, 2 * KACHEL, laenge, fenster);
      const neu = abdeckung.decke(ansicht(held), { von: held - fenster, bis: held + fenster });
      expect(neu.length).toBeGreaterThan(0);
      teile += 1;
      expect(teile).toBeLessThan(6);
    }
    expect(teile).toBeLessThanOrEqual(3);
  });
});

describe("Felder für weitere Teile", () => {
  it("findet nur erreichbare Felder, nicht die Nische hinter dem Zaun", () => {
    // 5 × 3: Spalte 2 ist Wand bis auf Zeile 0; rechts unten liegt eine abgeschlossene Nische.
    const plan = [".....", "..#.#", "..##."];
    const frei = (x: number, y: number) => plan[y]?.[x] === ".";
    const felder = erreichbareFelder(frei, { x: 0, y: 2 }, { breite: 5, hoehe: 3 });
    expect(felder).toHaveLength(10);
    expect(felder.some((f) => f.x === 4 && f.y === 2)).toBe(false);
    expect(feldNahe(felder, "x", 4, 1)).toEqual({ x: 4, y: 0 });
  });

  it("nimmt die Nachbarn, wenn der Start selbst gesperrt ist (vor einer Tür)", () => {
    const frei = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < 3 && y < 3 && !(x === 1 && y === 0);
    const felder = erreichbareFelder(frei, { x: 1, y: 0 }, { breite: 3, hoehe: 3 });
    expect(felder).toHaveLength(8);
  });

  it("wählt bei gleicher Lage entlang der Achse das Feld nahe der Mitte quer", () => {
    const felder = [
      { x: 5, y: 150 },
      { x: 1, y: 157 },
      { x: 18, y: 157 },
    ];
    expect(feldNahe(felder, "y", 157, 18)).toEqual({ x: 18, y: 157 });
    expect(feldNahe([], "y", 157, 18)).toBeNull();
  });
});

describe("bildlage", () => {
  it("nimmt das Archiv ganz mit Randstreifen auf allen Seiten", () => {
    const karte = { x: 516, y: 300, breite: 672, hoehe: 528 };
    expect(bildlage(karte, { breite: 1706, hoehe: 1312 }, 48)).toEqual({
      aufnahme: { x: 468, y: 252, breite: 768, hoehe: 624 },
      innen: { x: 48, y: 48, breite: 672, hoehe: 528 },
      lage: { x: 0, y: 0, breite: 672, hoehe: 528 },
      seiten: { links: true, rechts: true, unten: true },
    });
  });

  it("schneidet einen Teil einer langen Karte auf den Bildschirm zu", () => {
    const karte = { x: -3000, y: 392, breite: 11520, hoehe: 1632 };
    const g = bildlage(karte, { breite: 8000, hoehe: 2416 }, 48);
    expect(g?.lage).toEqual({ x: 3000, y: 0, breite: 8000, hoehe: 1632 });
    expect(g?.seiten).toEqual({ links: false, rechts: false, unten: true });
  });

  it("meldet null, wenn die Karte ganz außerhalb liegt", () => {
    expect(
      bildlage({ x: 9000, y: 0, breite: 100, hoehe: 100 }, { breite: 8000, hoehe: 900 }, 48),
    ).toBeNull();
  });
});
