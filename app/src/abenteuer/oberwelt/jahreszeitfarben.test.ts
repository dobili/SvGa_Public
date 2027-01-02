/**
 * Tests für jahreszeitfarben.ts und dachschnee (winter.ts): Winter ohne Schnee im Süden
 * und Schnee auf Dächern (RO53.5). Die Prüfsummen stehen gleich in
 * pipeline/tests/test_abenteuer_winter.py: App und Pipeline färben Pixel für Pixel gleich.
 */
import { describe, expect, it } from "vitest";
import {
  fahlfarbe,
  faerbeDaten,
  verschneieRasen,
  herbstgras,
  herbstlaub,
  jahreszeitDer,
  sorte,
} from "./jahreszeitfarben";
import { nadelgruen } from "./nadelgruen";
import { dachende, dachschnee } from "./winter";

const BREITE = 24;
const HOEHE = 32;

/** Runde Krone (Radius 10) über braunem Stamm, darunter ein halbdurchsichtiger Schatten. */
function probebaum(farbe: readonly [number, number, number] = [70, 150, 60]): Uint8ClampedArray {
  const pixel: number[] = [];
  for (let y = 0; y < HOEHE; y++) {
    for (let x = 0; x < BREITE; x++) {
      if ((x - 12) ** 2 + (y - 11) ** 2 <= 100) {
        pixel.push(...((x + y) % 5 ? [...farbe, 255] : [30, 60, 40, 255]));
      } else if (x >= 10 && x <= 13 && y < 30) pixel.push(110, 75, 45, 255);
      else if (y >= 29 && x >= 6 && x <= 18) pixel.push(60, 110, 60, 160);
      else pixel.push(0, 0, 0, 0);
    }
  }
  return new Uint8ClampedArray(pixel);
}

/** Dieselbe Prüfsumme wie _pruefsumme in test_abenteuer_winter.py. */
function pruefsumme(d: Uint8ClampedArray): number {
  let summe = 0;
  for (let i = 0; i < d.length / 4; i++) {
    const wert =
      (d[i * 4] ?? 0) * 3 +
      (d[i * 4 + 1] ?? 0) * 5 +
      (d[i * 4 + 2] ?? 0) * 7 +
      (d[i * 4 + 3] ?? 0) * 11;
    summe = (summe + (i + 1) * wert) % 1_000_000_007;
  }
  return summe;
}

describe("Herbst im Epilog (epilogHerbst)", () => {
  it("Gras gilbt, Laub wird rot, orange, gelb, der Rand rotbraun", () => {
    expect(herbstgras(106, 170, 72)).toEqual([114, 155, 75]);
    expect(herbstgras(150, 110, 70)).toEqual([150, 110, 70]);
    expect(herbstlaub(60, 120, 50)).toEqual([187, 84, 33]);
    expect(herbstlaub(150, 210, 110)).toEqual([232, 180, 64]);
    expect(herbstlaub(20, 50, 20)).toEqual([70, 22, 15]);
    expect(herbstlaub(31, 97, 79)).toEqual([31, 97, 79]);
    expect(herbstlaub(31, 97, 79, 0.5)).toEqual([151, 57, 30]);
  });

  it("Baum und Busch Pixel für Pixel wie die Pipeline, Nadelbaum bleibt", () => {
    const baum = probebaum();
    faerbeDaten("laubbaum", "herbst", baum, BREITE, HOEHE);
    expect(pruefsumme(baum)).toBe(515226902);
    const busch = probebaum();
    faerbeDaten("busch", "herbst", busch, BREITE, HOEHE);
    expect(pruefsumme(busch)).toBe(515554265);
    const nadel = probebaum();
    faerbeDaten("nadelbaum", "herbst", nadel, BREITE, HOEHE);
    expect([...nadel]).toEqual([...probebaum()]);
  });

  it("die Karteneigenschaft herbst wird gelesen", () => {
    expect(jahreszeitDer({ properties: [{ name: "jahreszeit", value: "herbst" }] })).toBe("herbst");
  });
});

describe("Winter ohne Schnee", () => {
  it("Gras wird fahl, Erde bleibt", () => {
    expect(fahlfarbe(106, 170, 72)).toEqual([124, 135, 80]);
    expect(fahlfarbe(150, 110, 70)).toEqual([150, 110, 70]);
  });

  it("entlaubt keinen Baum durch Rechnen: der Umriss bleibt, Nadelbäume bleiben ganz", () => {
    // Der Autor möchte den gerechneten kahlen Baum nicht mehr sehen (22.12.2026); kahle Bäume sind
    // gezeichnet (test_abenteuer_kahle_baeume.py prüft die Karten).
    const deckung = (d: Uint8ClampedArray) => d.filter((_, i) => i % 4 === 3);
    const nadel = probebaum();
    faerbeDaten("nadelbaum", "winter_mild", nadel, BREITE, HOEHE);
    expect([...nadel]).toEqual([...probebaum()]);
    const laub = probebaum();
    faerbeDaten("laubbaum", "winter_mild", laub, BREITE, HOEHE);
    expect([...deckung(laub)]).toEqual([...deckung(probebaum())]);
    const pflanze = probebaum();
    faerbeDaten("pflanze", "winter_mild", pflanze, BREITE, HOEHE);
    expect([...laub]).toEqual([...pflanze]);
  });
});

describe("Kahl gezeichneter Baum im Schnee", () => {
  it("Rasenfleck am Stamm wird Schnee, wie die Pipeline (kahlschnee)", () => {
    const baum = probebaum([56, 140, 80]);
    for (let x = 6; x <= 18; x++) baum.set([63, 63, 75, 255], (31 * BREITE + x) * 4);
    faerbeDaten("kahl", "winter", baum, BREITE, HOEHE);
    expect(pruefsumme(baum)).toBe(736464467);
  });
});

describe("Schnee auf Dächern", () => {
  it("rechnet wie die Pipeline", () => {
    const haus = probebaum([180, 60, 50]);
    dachschnee(haus, BREITE, HOEHE);
    expect(pruefsumme(haus)).toBe(495197706);
  });

  it("endet am Katalogfeld dach (Großkacheln Riverton 6.12.2026)", () => {
    const ohne = probebaum([180, 60, 50]);
    const mit = probebaum([180, 60, 50]);
    dachschnee(ohne, BREITE, HOEHE);
    dachschnee(mit, BREITE, HOEHE, 1);
    expect([...mit]).not.toEqual([...ohne]);
    const unten = BREITE * (HOEHE - 1) * 4;
    expect(mit.slice(unten)).toEqual(ohne.slice(unten));
  });

  it("Giebeldach mit Stützstellen wie die Pipeline (Durchsicht Riverton 6.12.2026)", () => {
    expect([0, 23, 24, 47].map((x) => dachende([44, 28, 44], 48, x))).toEqual([44, 28, 28, 44]);
    expect(dachende([68, 89, 90, 89, 68], 128, 32)).toBe(89);
    const haus = probebaum([180, 60, 50]);
    dachschnee(haus, BREITE, HOEHE, [20, 6, 20]);
    expect(pruefsumme(haus)).toBe(574946948);
  });
});

describe("Sorte und Jahreszeit", () => {
  it("ordnet Möbel nach Art und Name", () => {
    expect(sorte("pw7Tanne", "baum")).toBe("nadelbaum");
    // Fichten galten als Laubbaum und verloren am Geysirbecken ihre Nadeln (22.12.2026)
    expect(sorte("ntFichteGross", "baum")).toBe("nadelbaum");
    expect(sorte("wg4Laubbaum", "baum")).toBe("laubbaum");
    expect(sorte("cc4Hecke", undefined)).toBe("busch");
    expect(sorte("ws5Jungtrieb", "pflanze")).toBe("pflanze");
    expect(sorte("sa8Baeckerei", "gebaeude")).toBe("haus");
    // Gezeichneter Grashang am Bahndamm: fahl wie das Gras (22.12.2026)
    expect(sorte("wc9BoeschungNord", "boden")).toBe("pflanze");
  });

  it("liest die Eigenschaft jahreszeit", () => {
    expect(jahreszeitDer({ properties: [{ name: "jahreszeit", value: "winter" }] })).toBe("winter");
    expect(jahreszeitDer({ properties: [{ name: "jahreszeit", value: "winter_mild" }] })).toBe(
      "winter_mild",
    );
    expect(jahreszeitDer({ properties: [{ name: "toenung", value: "nebel" }] })).toBeNull();
    expect(jahreszeitDer({})).toBeNull();
  });
});

describe("Offene Halle im Schnee (Pavillon Riverton, 22.12.2026)", () => {
  it("im Bild des Geländers verschneit nur der Rasen, Metall, Holz und Leeres bleiben", () => {
    const [gras, metall, holz] = [
      [106, 170, 72, 255],
      [150, 150, 190, 255],
      [150, 110, 70, 255],
    ];
    const bild = Uint8ClampedArray.from([...gras, ...metall, ...holz, 0, 0, 0, 0]);
    verschneieRasen(bild);
    expect(Math.min(...bild.slice(0, 3))).toBeGreaterThan(200); // Schnee
    expect([...bild.slice(4, 8)]).toEqual(metall);
    expect([...bild.slice(8, 12)]).toEqual(holz);
    expect([...bild.slice(12)]).toEqual([0, 0, 0, 0]);
  });
});

describe("nadelgruen", () => {
  it("gelbgrüne Nadeln werden Wintergrün statt beige, der Stamm bleibt braun", () => {
    // Kiefer in Riverton (28.12.2026); dieselben Werte prüft test_abenteuer_winter.py.
    const daten = new Uint8ClampedArray([170, 150, 60, 255, 130, 90, 60, 255]);
    nadelgruen(daten);
    expect([...daten]).toEqual([165, 170, 60, 255, 130, 90, 60, 255]);
  });
});

describe("Steg und Brücke im Schnee", () => {
  it("tragen mit leerer Liste `dach` keine Kappe (Kanalweg, 2.1.2027)", () => {
    const bohlen = () =>
      new Uint8ClampedArray(Array.from({ length: 10 }, () => [214, 160, 86, 255]).flat());
    const mitKappe = bohlen();
    faerbeDaten("sonst", "winter", mitKappe, 1, 10);
    expect([...mitKappe.slice(0, 3)]).not.toEqual([...mitKappe.slice(36, 39)]);
    const ohne = bohlen();
    faerbeDaten("sonst", "winter", ohne, 1, 10, { dach: [] });
    expect([...ohne.slice(0, 3)]).toEqual([...ohne.slice(36, 39)]);
  });
});
