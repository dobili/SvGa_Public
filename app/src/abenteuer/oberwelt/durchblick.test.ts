/** Tests des Durchblicks: deckende Pixel über einer Figur, Blenden, Zielfelder (durchblick.ts). */
import { describe, expect, it } from "vitest";
import {
  bildpixel,
  BLENDE_MS,
  deckanteile,
  deckbreite,
  deckkraftSchritt,
  deckmaskeAus,
  DURCHSICHT,
  istDuenn,
  istVerdeckt,
  sichtbarZuerst,
  type Bildlage,
  type Deckmaske,
} from "./durchblick";

/** Maske aus Zeilen („#“ deckt), wie ein Bild mit Deckkraft 255 oder 0. */
function maske(zeilen: readonly string[]): Deckmaske {
  const breite = zeilen[0]?.length ?? 0;
  const daten: number[] = [];
  for (const zeile of zeilen) {
    for (const z of zeile) daten.push(0, 0, 0, z === "#" ? 255 : 0);
  }
  return deckmaskeAus(daten, breite, zeilen.length);
}

/** Lage ohne Form: Ursprung links oben, Maßstab 1. */
function lage(x: number, y: number, breite: number, hoehe: number): Bildlage {
  return {
    x,
    y,
    ursprungX: 0,
    ursprungY: 0,
    massstabX: 1,
    massstabY: 1,
    drehung: 0,
    spiegeln: false,
    breite,
    hoehe,
  };
}

/** Baum 32 × 48: Krone in den oberen 28 Zeilen, Stamm 4 Pixel breit darunter (wie mfBaum). */
const BAUM = maske([
  ...Array.from({ length: 28 }, () => "#".repeat(32)),
  ...Array.from({ length: 20 }, () => `${".".repeat(14)}####${".".repeat(14)}`),
]);

describe("bildpixel", () => {
  it("ohne Form: Weltpunkt minus Lage", () => {
    expect(bildpixel(lage(100, 200, 16, 48), 108, 230)).toEqual({ x: 8, y: 30 });
    expect(bildpixel(lage(100, 200, 16, 48), 99, 230)).toBeNull();
  });

  it("gespiegelt: Pixel x liegt an der Stelle breite − x", () => {
    const gespiegelt = { ...lage(0, 0, 16, 16), spiegeln: true };
    expect(bildpixel(gespiegelt, 2.5, 3.5)).toEqual({ x: 13, y: 3 });
  });

  it("doppelte Auflösung (quelle_fein 2): Maßstab 0,5", () => {
    const fein = { ...lage(0, 0, 32, 32), massstabX: 0.5, massstabY: 0.5 };
    expect(bildpixel(fein, 3.5, 7.5)).toEqual({ x: 7, y: 15 });
  });

  it("anderthalbfache Auflösung (quelle_fein 1,5): Maßstab 2/3", () => {
    const fein = { ...lage(0, 0, 24, 24), massstabX: 2 / 3, massstabY: 2 / 3 };
    expect(bildpixel(fein, 3.5, 7.5)).toEqual({ x: 5, y: 11 });
  });

  it("um die Mitte gedreht (moebelform.ts): 90 Grad", () => {
    const gedreht = { ...lage(8, 8, 16, 16), ursprungX: 0.5, ursprungY: 0.5, drehung: Math.PI / 2 };
    // Ein Punkt rechts der Mitte liegt im Bild oben (Drehung im Uhrzeigersinn zurückgerechnet).
    expect(bildpixel(gedreht, 14.5, 8.5)).toEqual({ x: 8, y: 1 });
  });

  it("beschnittenes Bildteil (teilbereiche.ts): außerhalb des Zuschnitts nichts", () => {
    const teil = { ...lage(0, 0, 16, 16), zuschnitt: { x: 0, y: 8, breite: 16, hoehe: 8 } };
    expect(bildpixel(teil, 4, 4)).toBeNull();
    expect(bildpixel(teil, 4, 12)).toEqual({ x: 4, y: 12 });
  });
});

describe("deckanteile und istVerdeckt", () => {
  const baum = lage(0, 0, 32, 48);

  it("Held unter der Krone (Spieltest P6, Ronja): Kopf und Rumpf gedeckt", () => {
    const held = { x: 2, y: 12, breite: 14, hoehe: 21 };
    const anteile = deckanteile(baum, BAUM, held);
    expect(anteile.oben).toBe(1);
    expect(istVerdeckt(anteile, false)).toBe(true);
  });

  it("Held neben dem Stamm unter der Krone, nur die Füße frei: verdeckt", () => {
    const held = { x: 20, y: 20, breite: 14, hoehe: 21 };
    expect(istVerdeckt(deckanteile(baum, BAUM, held), false)).toBe(true);
  });

  it("Held hinter dem Stamm, Krone weit über ihm: nur der Stamm, nicht verdeckt", () => {
    const held = { x: 9, y: 34, breite: 14, hoehe: 14 };
    const anteile = deckanteile(baum, BAUM, held);
    expect(anteile.ganz).toBeGreaterThan(0);
    expect(istVerdeckt(anteile, false)).toBe(false);
  });

  it("Zaun vor den Beinen bleibt deckend (untere Hälfte, unter 60 %)", () => {
    const zaun = maske(Array.from({ length: 10 }, () => "#".repeat(32)));
    const held = { x: 4, y: -11, breite: 14, hoehe: 21 };
    const anteile = deckanteile(lage(0, 0, 32, 10), zaun, held);
    expect(anteile.oben).toBe(0);
    expect(istVerdeckt(anteile, false)).toBe(false);
  });

  it("an der Grenze flackert es nicht: verdeckt bleibt bis NACHLASS darunter", () => {
    expect(istVerdeckt({ ganz: 0.3, oben: 0.5 }, false)).toBe(true);
    expect(istVerdeckt({ ganz: 0.3, oben: 0.4 }, false)).toBe(false);
    expect(istVerdeckt({ ganz: 0.3, oben: 0.4 }, true)).toBe(true);
    expect(istVerdeckt({ ganz: 0.3, oben: 0.3 }, true)).toBe(false);
  });

  it("dünnes Möbel (Stehlampe, Befund 22.12.2026): nur die ganze Figur zählt, der Kopf nicht", () => {
    expect(istVerdeckt({ oben: 0.8, ganz: 0.5 }, false, true)).toBe(false);
    expect(istVerdeckt({ oben: 0.8, ganz: 0.5 }, false)).toBe(true);
    expect(istVerdeckt({ oben: 0.9, ganz: 0.7 }, false, true)).toBe(true);
    expect(istVerdeckt({ oben: 0.9, ganz: 0.5 }, true, true)).toBe(true);
  });

  it("dünn heißt: deckend schmaler als die Figur; gedreht oder beschnitten nie", () => {
    const deckt = Uint8Array.from([0, 1, 0, 0, 0, 1, 1, 0]);
    expect(deckbreite({ breite: 4, hoehe: 2, deckt })).toBe(2);
    expect(deckbreite({ breite: 4, hoehe: 2, deckt: new Uint8Array(8) })).toBe(0);
    const lampe = lage(0, 0, 16, 48);
    expect(istDuenn(lampe, 15, 18.4)).toBe(true);
    expect(istDuenn(lampe, 40, 18.4)).toBe(false);
    expect(istDuenn({ ...lampe, massstabX: 0.5 }, 30, 18.4)).toBe(true);
    expect(istDuenn({ ...lampe, drehung: 1 }, 15, 18.4)).toBe(false);
    const teil = { x: 0, y: 0, breite: 10, hoehe: 10 };
    expect(istDuenn({ ...lampe, zuschnitt: teil }, 15, 18.4)).toBe(false);
  });

  it("ohne Fläche: nichts gedeckt", () => {
    expect(deckanteile(baum, BAUM, { x: 0, y: 0, breite: 0, hoehe: 0 })).toEqual({
      ganz: 0,
      oben: 0,
    });
  });
});

describe("deckkraftSchritt", () => {
  it("weich in BLENDE_MS von 1 bis DURCHSICHT und zurück", () => {
    expect(deckkraftSchritt(1, DURCHSICHT, BLENDE_MS / 2)).toBeCloseTo((1 + DURCHSICHT) / 2);
    expect(deckkraftSchritt(1, DURCHSICHT, BLENDE_MS)).toBe(DURCHSICHT);
    expect(deckkraftSchritt(DURCHSICHT, 1, BLENDE_MS * 2)).toBe(1);
  });

  it("ohne gültigen Zeitschritt oder mit NaN als Deckkraft gleich das Ziel, nie NaN (Befund 8.12.2026)", () => {
    expect(deckkraftSchritt(1, DURCHSICHT, Number.NaN)).toBe(DURCHSICHT);
    expect(deckkraftSchritt(Number.NaN, 1, BLENDE_MS / 2)).toBe(1);
  });
});

describe("sichtbarZuerst", () => {
  type F = { x: number; y: number };
  const bank: F = { x: 3, y: 4 };
  const wiese: F = { x: 5, y: 4 };
  const ring: F = { x: 6, y: 4 };
  const verdeckt = (f: F) => f === bank;

  it("Juno in der Parkbank (Spieltest P6): das freie Nachbarfeld statt der Bank", () => {
    const suche = (ziele: readonly F[]) => ziele[0] ?? null;
    expect(sichtbarZuerst([[bank, wiese], [ring]], suche, verdeckt)).toBe(wiese);
  });

  it("freies Nachbarfeld unerreichbar: lieber der zweite Ring als die Bank", () => {
    const suche = (ziele: readonly F[]) => ziele.find((f) => f !== wiese) ?? null;
    expect(sichtbarZuerst([[bank, wiese], [ring]], suche, verdeckt)).toBe(ring);
  });

  it("nur verdeckte Felder erreichbar: dann doch dorthin (lieber verdeckt als gar nicht)", () => {
    const suche = (ziele: readonly F[]) => ziele.find((f) => f === bank) ?? null;
    expect(sichtbarZuerst([[bank, wiese], undefined], suche, verdeckt)).toBe(bank);
  });

  it("ohne Prüfung wie bisher: erste Liste zuerst", () => {
    const suche = (ziele: readonly F[]) => ziele[0] ?? null;
    expect(sichtbarZuerst([[bank, wiese], [ring]], suche)).toBe(bank);
  });
});
