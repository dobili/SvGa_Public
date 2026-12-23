/** Tests für tiere.ts: Ersatztabelle, Scharen (Auftrag Runde 7, Dokument 16, Abschnitt 5.2). */
import { describe, expect, it } from "vitest";
import {
  gangfaktor,
  mitSchwimmbildern,
  scharGroesse,
  scharstreuung,
  schwimmUrsprungY,
  scharplatz,
  standbasis,
  tierAnsicht,
  tierartVon,
  TIERBILDER,
  WASSERLINIE,
} from "./tiere";

describe("tierartVon", () => {
  it("findet eigene Bilder und nahen Ersatz", () => {
    expect(tierartVon("hund")).toBe("hund");
    expect(tierartVon("werkskatzeAussen")).toBe("katze");
    expect(tierartVon("reh")).toBe("reh");
    expect(tierartVon("wapiti")).toBe("hirsch");
    expect(tierartVon("moewen")).toBe("moewe");
    expect(tierartVon("specht")).toBe("specht");
    expect(tierartVon("wuestenfuchs")).toBe("fuchs");
    expect(tierartVon("praeriehunde")).toBe("praeriehund");
    expect(tierartVon("schwan")).toBe("schwan");
    expect(tierartVon("bisonherde")).toBe("bison");
    expect(tierartVon("eichhoernchen")).toBe("eichhoernchen");
    expect(tierartVon("drohne")).toBe("drohne");
    expect(tierartVon("saugroboter")).toBe("saugroboter");
    expect(tierartVon("schneeraeumroboter")).toBe("lieferroboter");
    expect(tierartVon("kehrroboter")).toBe("kehrroboter");
  });

  it("zeichnet nichts ohne passenden Ersatz", () => {
    expect(tierartVon("wind")).toBeNull();
    expect(tierartVon("einhorn")).toBeNull();
  });

  it("nimmt die Eigenschaft bild, wenn es den Bogen gibt", () => {
    expect(tierartVon("bishop", "hund")).toBe("hund");
    expect(tierartVon("reh", "einhorn")).toBe("reh");
  });

  it("kennt für jede Ersatzart die Rahmengröße", () => {
    for (const name of ["reh", "moewen", "pferd", "kojote", "pelikan", "roadrunner"]) {
      expect(TIERBILDER[tierartVon(name) ?? ""]).toBeDefined();
    }
  });
});

describe("scharGroesse", () => {
  it("zeichnet eine Schar als drei bis fünf Tiere, fest nach dem Namen", () => {
    for (const name of ["tauben", "moewen", "ziegen", "bisonherde", "kuehe"]) {
      const n = scharGroesse(name);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(5);
      expect(scharGroesse(name)).toBe(n);
    }
    expect(scharGroesse("hund")).toBe(1);
    expect(scharGroesse("ziege")).toBe(1);
  });
});

describe("tierAnsicht", () => {
  it("zeigt Landtiere ganz, den Fuß eine halbe Kachel unter dem Ursprung", () => {
    expect(tierAnsicht(32, 16, false)).toEqual({ sichtbar: 32, ursprungY: 24 / 32 });
  });

  it("schneidet Schwimmer an der Wasserlinie ab und lässt sie um den Rest sinken", () => {
    const { sichtbar, ursprungY } = tierAnsicht(32, 16, true);
    expect(sichtbar).toBe(Math.round(32 * WASSERLINIE));
    // Der sichtbare Unterrand liegt um den abgeschnittenen Teil tiefer als beim Landtier.
    const unterrandLand = 32 - 32 * (24 / 32);
    const unterrandSchwimmer = sichtbar - 32 * ursprungY;
    expect(unterrandSchwimmer).toBe(unterrandLand);
    expect(32 * ursprungY).toBeLessThan(24);
  });
});

describe("scharplatz", () => {
  const ente = (von: { x: number; y: number }, bis: { x: number; y: number }) => ({
    name: "enten",
    typ: "tier" as const,
    feld: von,
    von,
    bis,
    wann: "immer" as const,
    sagt: null,
    zeigt: null,
    bild: null,
    verhalten: "schwimmen" as const,
    sitzt: null,
  });

  it("Schwimmer bleiben auf ihrem Weg im Wasser, auch die letzten einer großen Schar", () => {
    // Teich im Park von Maple Falls: Weg von (24, 27) bis (27, 27), fünf Enten (Befund 25.11.2026).
    const v = ente({ x: 24, y: 27 }, { x: 27, y: 27 });
    for (let i = 0; i < 5; i++) {
      const p = scharplatz(v, i, 1);
      expect(p.von.x).toBeGreaterThanOrEqual(24);
      expect(p.von.x).toBeLessThanOrEqual(27);
      expect(p.bis).toEqual({ x: 27, y: 27 });
    }
    expect(scharplatz(v, 2, 1).von).toEqual({ x: 26, y: 27 });
  });

  it("an Land um das Feld des Objekts, mit Abstand", () => {
    const v = { ...ente({ x: 5, y: 5 }, { x: 9, y: 5 }), verhalten: "ausweichen" as const };
    expect(scharplatz(v, 1, 2).von).toEqual({ x: 7, y: 5 });
  });
});

describe("PixelLab-Tierbögen (23.11.2026)", () => {
  const kuh = TIERBILDER["kuh"];
  const ente = TIERBILDER["ente"];
  it("zeigt das Zustandsbild zum Verhalten, sonst Reihe 0", () => {
    expect(kuh).toBeDefined();
    if (!kuh) return;
    expect(kuh.zustaende).toEqual(["liegen", "grasen"]);
    expect(standbasis(kuh, "grasen")).toBe(48 + 4);
    expect(standbasis(kuh, "ausweichen")).toBe(0);
  });
  it("Schwimmer mit eigenen Schwimmbildern: Reihe 3, Ursprung in der Wassermitte", () => {
    expect(ente).toBeDefined();
    if (!ente) return;
    expect(mitSchwimmbildern(ente, "schwimmen")).toBe(true);
    expect(mitSchwimmbildern(ente, "fliegen")).toBe(false);
    expect(standbasis(ente, "schwimmen")).toBe(72);
    expect(schwimmUrsprungY(ente)).toBe((ente.schwimmMitte ?? 0) / ente.hoehe);
  });
  it("ohne Schwimmbilder bleibt die Wasserlinie, gemessen ab dem Fuß", () => {
    expect(tierAnsicht(40, 16, true, 30).sichtbar).toBe(Math.round(30 * WASSERLINIE));
    expect(tierAnsicht(40, 16, false, 30)).toEqual({ sichtbar: 30, ursprungY: 22 / 40 });
  });
  it("jede Art mit PixelLab-Bild hat ihren eigenen Wortstamm", () => {
    for (const art of ["eidechse", "delfin", "falke", "praeriehund", "schwan"]) {
      expect(tierartVon(art)).toBe(art);
    }
    expect(tierartVon("waschbaer")).toBe("waschbaer");
    expect(tierartVon("einhorn")).toBeNull();
  });
});

describe("gangfaktor (Rutschen beim Gehen, 23.11.2026)", () => {
  const faktor = (art: string, tempo: number) => {
    const bild = TIERBILDER[art];
    if (!bild) throw new Error(`Tierart fehlt: ${art}`);
    return gangfaktor(bild, tempo, 16);
  };
  it("große Tiere gehen ruhig und zappeln auch im Galopp nicht (Befund des Autors, 23.12.2026)", () => {
    for (const art of ["pferd", "pony", "kuh", "bison", "hirsch", "reh"]) {
      expect(faktor(art, 0.8), art).toBeLessThanOrEqual(1);
      expect(faktor(art, 2.5), art).toBeLessThanOrEqual(1.3);
      expect(faktor(art, 2.5), art).toBeGreaterThan(faktor(art, 0.8));
    }
    expect(faktor("pferd", 0)).toBe(1);
    // Mit Rennbildern (16 statt 10 je Sekunde) nie schneller als deren eigene Bildrate.
    const pferd = TIERBILDER["pferd"];
    if (pferd) expect(gangfaktor(pferd, 2.5, 16, true) * 16).toBeCloseTo(16);
  });
  it("kleine Tiere trippeln schneller, höchstens anderthalbmal", () => {
    expect(faktor("katze", 2.5)).toBe(1.5);
    expect(faktor("hund", 0.8)).toBe(1);
  });
  it("ohne gemessenen Fußweg (Flieger) bleibt es bei 1", () => {
    const taube = TIERBILDER["taube"];
    if (taube) expect(gangfaktor(taube, 3, 16)).toBe(1);
  });
});

describe("scharstreuung", () => {
  it("lässt das erste Tier auf dem Feld und streut die übrigen ungleich (kein Raster)", () => {
    expect(scharstreuung("moewen", 0, false)).toEqual({ dx: 0, dy: 0 });
    const lagen = [1, 2, 3, 4].map((i) => scharstreuung("moewen", i, false));
    for (const l of lagen) {
      expect(Math.abs(l.dx)).toBeLessThanOrEqual(5);
      expect(Math.abs(l.dy)).toBeLessThanOrEqual(5);
    }
    expect(new Set(lagen.map((l) => `${l.dx},${l.dy}`)).size).toBeGreaterThan(1);
    expect(scharstreuung("moewen", 2, false)).toEqual(scharstreuung("moewen", 2, false));
  });

  it("Schwimmer streuen quer zum Weg höchstens 2 Pixel", () => {
    for (const i of [1, 2, 3, 4])
      expect(Math.abs(scharstreuung("enten", i, true).dy)).toBeLessThanOrEqual(2);
  });
});
