/**
 * Tests für winter.ts: dieselben Farben wie pipeline/abenteuer/winter.py (Fälle aus Python
 * erzeugt) und Umfärben von Bilddaten (Jahreszeit der Karte: jahreszeitfarben.test.ts).
 */
import { describe, expect, it } from "vitest";
import { dachschnee, faerbeMoebelDaten, heckenschnee, winterfarbe } from "./winter";

/** r, g, b → Winterfarbe mit Wasser, dann ohne Wasser (Werte aus winter.py). */
const AUS_PYTHON: readonly (readonly number[])[] = [
  [106, 170, 72, 222, 221, 219, 222, 221, 219],
  [150, 110, 70, 130, 110, 90, 130, 110, 90],
  [60, 120, 200, 42, 96, 180, 60, 120, 200],
  [200, 40, 40, 200, 40, 40, 200, 40, 40],
  [20, 60, 20, 202, 200, 197, 202, 200, 197],
  [240, 240, 240, 240, 240, 240, 240, 240, 240],
  [121, 66, 189, 121, 66, 189, 121, 66, 189],
  [242, 33, 6, 242, 33, 6, 242, 33, 6],
  [240, 132, 119, 240, 132, 119, 240, 132, 119],
  [98, 240, 243, 69, 192, 219, 98, 240, 243],
  [203, 77, 118, 203, 77, 118, 203, 77, 118],
  [77, 199, 7, 217, 216, 214, 217, 216, 214],
  [32, 81, 21, 205, 203, 200, 205, 203, 200],
  [154, 15, 137, 154, 15, 137, 154, 15, 137],
  [242, 198, 218, 242, 198, 218, 242, 198, 218],
  [202, 227, 68, 228, 228, 226, 228, 228, 226],
  [187, 49, 18, 187, 49, 18, 187, 49, 18],
  [69, 253, 111, 232, 231, 230, 232, 231, 230],
  [132, 223, 154, 236, 235, 234, 236, 235, 234],
  [215, 197, 179, 206, 197, 188, 206, 197, 188],
  [208, 118, 172, 208, 118, 172, 208, 118, 172],
  [14, 143, 83, 211, 210, 208, 211, 210, 208],
  [167, 53, 108, 167, 53, 108, 167, 53, 108],
  [136, 145, 63, 218, 217, 214, 218, 217, 214],
  [32, 246, 247, 22, 197, 222, 32, 246, 247],
  [45, 176, 34, 218, 217, 215, 218, 217, 215],
  [210, 77, 10, 155, 88, 55, 155, 88, 55],
  [150, 218, 212, 105, 174, 191, 150, 218, 212],
  [60, 22, 23, 60, 22, 23, 60, 22, 23],
  [193, 169, 142, 181, 169, 155, 181, 169, 155],
  [120, 18, 158, 120, 18, 158, 120, 18, 158],
  [3, 39, 55, 2, 31, 50, 3, 39, 55],
  [16, 101, 208, 11, 81, 187, 16, 101, 208],
  [149, 134, 79, 135, 127, 100, 135, 127, 100],
  [21, 173, 160, 15, 138, 144, 21, 173, 160],
  [184, 70, 193, 184, 70, 193, 184, 70, 193],
];

describe("winterfarbe", () => {
  it("rechnet wie die Pipeline", () => {
    for (const [r, g, b, ...erwartet] of AUS_PYTHON) {
      const mit = winterfarbe(r ?? 0, g ?? 0, b ?? 0);
      const ohne = winterfarbe(r ?? 0, g ?? 0, b ?? 0, false);
      expect([...mit, ...ohne]).toEqual(erwartet);
    }
  });

  it("Gras wird Schnee, Rot bleibt", () => {
    expect(winterfarbe(106, 170, 72)).toEqual([222, 221, 219]);
    expect(winterfarbe(200, 40, 40)).toEqual([200, 40, 40]);
  });
});

/** Testbild 3 × 12 und Ergebnis aus schneekappen in winter.py (Spalten: Baum, Baum mit Glanzpunkt, Wasser). */
const KAPPEN = {
  breite: 3,
  hoehe: 12,
  ein: [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [60, 120, 200, 255],
    [20, 50, 25, 255],
    [0, 0, 0, 0],
    [60, 120, 200, 255],
    [90, 170, 70, 255],
    [20, 50, 25, 255],
    [0, 0, 0, 0],
    [90, 170, 70, 255],
    [90, 170, 70, 255],
    [0, 0, 0, 0],
    [90, 170, 70, 255],
    [235, 240, 230, 255],
    [0, 0, 0, 0],
    [60, 130, 50, 255],
    [90, 170, 70, 255],
    [0, 0, 0, 0],
    [60, 130, 50, 255],
    [90, 170, 70, 255],
    [0, 0, 0, 0],
    [60, 130, 50, 255],
    [60, 130, 50, 255],
    [0, 0, 0, 0],
    [90, 170, 70, 255],
    [60, 130, 50, 255],
    [0, 0, 0, 0],
    [60, 130, 50, 255],
    [20, 50, 25, 255],
    [0, 0, 0, 0],
    [60, 130, 50, 255],
    [140, 95, 60, 255],
    [0, 0, 0, 0],
    [140, 95, 60, 255],
    [140, 95, 60, 255],
    [0, 0, 0, 0],
  ],
  aus: [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [60, 120, 200, 255],
    [20, 50, 25, 255],
    [0, 0, 0, 0],
    [60, 120, 200, 255],
    [250, 252, 255, 255],
    [20, 50, 25, 255],
    [0, 0, 0, 0],
    [214, 226, 241, 255],
    [214, 226, 241, 255],
    [0, 0, 0, 0],
    [170, 188, 214, 255],
    [170, 188, 214, 255],
    [0, 0, 0, 0],
    [59, 91, 54, 255],
    [84, 122, 75, 255],
    [0, 0, 0, 0],
    [59, 91, 54, 255],
    [84, 122, 75, 255],
    [0, 0, 0, 0],
    [59, 91, 54, 255],
    [59, 91, 54, 255],
    [0, 0, 0, 0],
    [84, 122, 75, 255],
    [59, 91, 54, 255],
    [0, 0, 0, 0],
    [59, 91, 54, 255],
    [20, 50, 25, 255],
    [0, 0, 0, 0],
    [59, 91, 54, 255],
    [119, 97, 79, 255],
    [0, 0, 0, 0],
    [119, 97, 79, 255],
    [119, 97, 79, 255],
    [0, 0, 0, 0],
  ],
} as const;

describe("faerbeMoebelDaten", () => {
  it("Schneekappen wie die Pipeline: oben Schnee, darunter Wintergrün, Rand und Wasser bleiben", () => {
    const daten = new Uint8ClampedArray(KAPPEN.ein.flat());
    faerbeMoebelDaten(daten, KAPPEN.breite, KAPPEN.hoehe);
    expect([...daten]).toEqual(KAPPEN.aus.flat());
  });

  it("Gelbgrünes an Brücken und Ständen trägt Bodenschnee ohne blauen Schatten", () => {
    // Mittelstreifen der Stahlbrücke (28.12.2026): Die Kappe der Büsche gab ihm eine blaue Kante.
    const streifen = [220, 230, 120, 255];
    const daten = new Uint8ClampedArray([...streifen, ...streifen]);
    faerbeMoebelDaten(daten, 1, 2, false, 1, false);
    const boden = [...winterfarbe(220, 230, 120, false), 255];
    expect([...daten]).toEqual([...boden, ...boden]);
  });
});

// Lange Hecke Nord-Süd (Fotos des Autors 9.12.2026): Oberseite weiß bis auf Umriss und Fuß; die Werte
// rechnet heckenschnee in winter.py (pipeline/tests/test_abenteuer_winter.py prüft dieselben).
const HECKE = {
  breite: 3,
  hoehe: 12,
  ein: [
    [0, 0, 0, 0],
    [30, 90, 40, 255],
    [0, 0, 0, 0],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [30, 90, 40, 255],
    [30, 90, 40, 255],
    [30, 90, 40, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [30, 90, 40, 255],
    [30, 90, 40, 255],
    [30, 90, 40, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [30, 90, 40, 255],
    [30, 90, 40, 255],
    [30, 90, 40, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
    [70, 150, 60, 255],
  ],
  aus: [
    [0, 0, 0, 0],
    [34, 62, 39, 255],
    [0, 0, 0, 0],
    [68, 106, 64, 255],
    [218, 217, 215, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [218, 217, 215, 255],
    [68, 106, 64, 255],
    [34, 62, 39, 255],
    [207, 205, 203, 255],
    [34, 62, 39, 255],
    [68, 106, 64, 255],
    [218, 217, 215, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [218, 217, 215, 255],
    [68, 106, 64, 255],
    [34, 62, 39, 255],
    [207, 205, 203, 255],
    [34, 62, 39, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [34, 62, 39, 255],
    [34, 62, 39, 255],
    [34, 62, 39, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
    [68, 106, 64, 255],
  ],
} as const;

describe("heckenschnee", () => {
  it("Lange Hecke wie die Pipeline: innen Schnee, Umriss und Fuß Wintergrün", () => {
    const daten = new Uint8ClampedArray(HECKE.ein.flat());
    heckenschnee(daten, HECKE.breite, HECKE.hoehe);
    expect([...daten]).toEqual(HECKE.aus.flat());
  });
});

// Schneeflächen (Fotos des Autors 9.12.2026): Schnee nur im Dachrechteck, dunkle Fuge bleibt, helle
// Wand darunter bleibt Wand. Werte aus dachschnee in winter.py (test_abenteuer_winter.py).
const FLAECHEN = {
  ein: [
    [180, 60, 50, 255],
    [8, 8, 8, 255],
    [180, 60, 50, 255],
    [180, 60, 50, 255],
    [180, 60, 50, 255],
    [180, 60, 50, 255],
    [180, 60, 50, 255],
    [180, 60, 50, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
  ],
  aus: [
    [220, 219, 217, 255],
    [8, 8, 8, 255],
    [220, 219, 217, 255],
    [220, 219, 217, 255],
    [220, 219, 217, 255],
    [220, 219, 217, 255],
    [220, 219, 217, 255],
    [220, 219, 217, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
    [200, 200, 190, 255],
  ],
} as const;

describe("dachschnee mit Schneeflächen", () => {
  it("Schnee nur in den Flächen wie die Pipeline", () => {
    const daten = new Uint8ClampedArray(FLAECHEN.ein.flat());
    dachschnee(daten, 4, 4, [[0, 0, 4, 2]]);
    expect([...daten]).toEqual(FLAECHEN.aus.flat());
  });
});

describe("Fahrbahnlinie auf einer Brücke", () => {
  it("bleibt gelb wie auf der Straße daneben (Ironwood im Winter, 1.1.2027)", () => {
    // Viel Gelb macht das Bild zum „Herbstbaum“: Die Striche trugen Schnee und waren weiß.
    const daten = new Uint8ClampedArray([232, 196, 64, 255, 232, 196, 64, 255]);
    faerbeMoebelDaten(daten, 1, 2, false, 1, false);
    expect([...daten.slice(0, 3)]).toEqual([...winterfarbe(232, 196, 64, false)]);
    expect([...daten.slice(0, 3)]).toEqual([198, 180, 114]);
  });
});
