/**
 * Tests für sitzplatz.ts und sitzumriss.ts (umrissAusPixeln): Sitzende rücken auf ihr Sitzmöbel
 * und liegen in der Tiefe richtig (Spieltest Variante B, 16.11.2026, F2). Werte aus den Szenen von
 * Maple Falls (Clubraum, Terrasse vor dem Whitlock-Haus) und Riverton.
 */
import { describe, expect, it } from "vitest";
import type { Moebel } from "./moebel";
import {
  bankplatz,
  blickDesSitzes,
  blickInLage,
  BODENSITZ,
  findeSitz,
  istSitzmoebel,
  SITZ_TIEFENABSTAND,
  sitzlage,
  sitzlageAuf,
  sitzmoebelAus,
  sitzsperre,
  umrissInWelt,
  type Sitzmoebel,
} from "./sitzplatz";
import { umrissAusPixeln } from "./sitzumriss";
import { FUSSFLAECHE, KOERPER_UNTEN } from "./heldkoerper";

const K = 16;

/** Schulstuhl im Clubraum: Feld (5, 7), versatz [5, 5], 16 × 32, sichtbar 12 × 21, Tiefe 141. */
const stuhlrechteck: Sitzmoebel = {
  name: "mf8SchulstuhlRechts",
  x: 85,
  y: 117,
  breite: 16,
  hoehe: 32,
  tiefe: 141,
};
const schulstuhl: Sitzmoebel = {
  ...stuhlrechteck,
  sichtbar: { x: 88, y: 118, breite: 12, hoehe: 21 },
};

function moebel(name: string, x: number, y: number, art?: string, blick?: string): Moebel {
  return {
    name,
    x,
    y,
    adresse: "",
    schluessel: "",
    angabe: {
      quelle: "",
      breite: 16,
      hoehe: 32,
      ...(art ? { art } : {}),
      ...(blick ? { blick } : {}),
    },
  };
}

describe("istSitzmoebel", () => {
  it("erkennt Stühle, Bänke und Sessel an der Art", () => {
    expect(istSitzmoebel("x", "stuhl")).toBe(true);
    expect(istSitzmoebel("x", "bank")).toBe(true);
    expect(istSitzmoebel("cc5Tisch", "tisch")).toBe(false);
  });
  it("nimmt ohne Art den Namen, mit fremder Art nie", () => {
    expect(istSitzmoebel("cc4StuhlVorn")).toBe(true);
    expect(istSitzmoebel("rvBankgebaeude", "gebaeude")).toBe(false);
  });
});

describe("findeSitz", () => {
  it("findet den Stuhl, dessen ganzes Rechteck die Feldmitte enthält", () => {
    expect(findeSitz([schulstuhl], { x: 5, y: 8 }, K)).toBe(schulstuhl);
    expect(findeSitz([schulstuhl], { x: 6, y: 8 }, K)).toBeNull();
  });
  it("nimmt bei mehreren das kleinste", () => {
    const sofa: Sitzmoebel = { ...schulstuhl, name: "sofa", x: 64, y: 112, breite: 48 };
    expect(findeSitz([sofa, schulstuhl], { x: 5, y: 8 }, K)).toBe(schulstuhl);
  });
});

describe("sitzlage", () => {
  it("Sam sitzt auf der sichtbaren Mitte des verschobenen Schulstuhls, knapp über ihm", () => {
    // Sichtbar 88–100: Mitte 94, Feldmitte 88 → 6; Unterkante 139, Füße auf 144 → −5.
    const lage = sitzlage(schulstuhl, { x: 5, y: 8 }, K);
    expect(lage).toEqual({ dx: 6, dy: -5, tiefe: 141 + SITZ_TIEFENABSTAND });
  });
  it("Calloway rückt hoch an die Stuhlbeine (Stuhl ohne Versatz, Bild nur oben gefüllt)", () => {
    const stuhl: Sitzmoebel = {
      ...schulstuhl,
      x: 64,
      y: 480,
      tiefe: 504,
      sichtbar: { x: 66, y: 481, breite: 13, hoehe: 21 },
    };
    expect(sitzlage(stuhl, { x: 4, y: 31 }, K)).toEqual({
      dx: 1,
      dy: -10,
      tiefe: 504 + SITZ_TIEFENABSTAND,
    });
  });
  it("ohne gemessenen Umriss gilt das ganze Rechteck", () => {
    expect(sitzlage(stuhlrechteck, { x: 5, y: 8 }, K)).toMatchObject({ dx: 5, dy: 5 });
  });
  it("von hinten auf dem Stuhl mit hoher Lehne: auch davor (Akademie in Silicon Bay)", () => {
    const ruecken: Sitzmoebel = { ...schulstuhl, x: 80, y: 80, tiefe: 104 };
    expect(sitzlage(ruecken, { x: 5, y: 6 }, K).tiefe).toBe(104 + SITZ_TIEFENABSTAND);
  });
  it("von hinten auf einer Bank ohne Lehne: davor", () => {
    const bank: Sitzmoebel = { name: "bank", x: 80, y: 80, breite: 32, hoehe: 16, tiefe: 88 };
    expect(sitzlage(bank, { x: 5, y: 5 }, K).tiefe).toBe(88 + SITZ_TIEFENABSTAND);
  });
  it("auf einer breiten Bank zählt waagerecht nur der Feinschub gegen das Raster", () => {
    const bank: Sitzmoebel = {
      name: "rv8Zweierbank",
      x: 35,
      y: 176,
      breite: 32,
      hoehe: 32,
      tiefe: 200,
      sichtbar: { x: 35, y: 180, breite: 32, hoehe: 20 },
    };
    expect(sitzlage(bank, { x: 3, y: 12 }, K)).toMatchObject({ dx: 3, dy: -8 });
  });
  it("auf einer langen Bank (drei Kacheln hoch) senkrecht nur der Feinschub", () => {
    const bank: Sitzmoebel = { ...stuhlrechteck, name: "mfc9BankWest", x: 16, y: 144, hoehe: 48 };
    expect(sitzlage(bank, { x: 1, y: 10 }, K)).toMatchObject({ dx: 0, dy: 0 });
  });
  it("nach vorn: Knie an der Sitzkante, Unterschenkel hängen davor (Befund 8.12.2026)", () => {
    // Mrs. Albescu (12, 53) auf dem Klapphocker (192, 848), sichtbar 194–206 × 851–864:
    // Sitzkante 0,31 → Kante 855, Knie dort, Füße 5 darunter auf 860 (vorher 859, Figur zu weit hinten).
    const hocker: Sitzmoebel = {
      name: "ri8Klapphocker",
      einzeln: true,
      x: 192,
      y: 848,
      breite: 16,
      hoehe: 16,
      tiefe: 856,
      sichtbar: { x: 194, y: 851, breite: 12, hoehe: 13 },
      sitzkante: 0.31,
    };
    expect(sitzlage(hocker, { x: 12, y: 53 }, K, "unten")).toMatchObject({ dx: 0, dy: -4 });
    // Ohne Katalogangabe gilt die Vorgabe 0,7: Kante 860, Füße 865 (höchstens 2 unter dem Möbel).
    const ohneKante = { ...hocker, sitzkante: undefined };
    expect(sitzlage(ohneKante, { x: 12, y: 53 }, K, "unten").dy).toBe(1);
    expect(sitzlage(hocker, { x: 12, y: 53 }, K, "links")).toMatchObject({ dy: 0 });
    // Der Klapphocker hat keine Kollision (Tiefe 1): Mrs. Albescu liegt in der Tiefe ihrer Kachel.
    const flach = { ...hocker, tiefe: 1 };
    expect(sitzlage(flach, { x: 12, y: 53 }, K, "unten").tiefe).toBe(856 + SITZ_TIEFENABSTAND);
    // Ein breiter Sessel nach vorn bleibt bei der Unterkante (er zeigt seine Sitzfläche selbst).
    const sessel: Sitzmoebel = {
      name: "sessel",
      einzeln: true,
      x: 192,
      y: 848,
      breite: 32,
      hoehe: 16,
      tiefe: 856,
    };
    expect(sitzlage(sessel, { x: 12, y: 53 }, K, "unten").dy).toBe(0);
  });
  it("nie mehr als eine Kachel weit", () => {
    const weit = { ...schulstuhl, sichtbar: { x: 120, y: 60, breite: 12, hoehe: 21 } };
    expect(sitzlage(weit, { x: 5, y: 8 }, K)).toMatchObject({ dx: K, dy: -K });
  });
});

describe("umrissInWelt", () => {
  const innen = { x: 3, y: 1, breite: 12, hoehe: 21 };
  it("ungedreht: Umriss im Rahmen plus Ecke", () => {
    expect(umrissInWelt(innen, 16, 32, { x: 85, y: 117 })).toEqual({
      x: 88,
      y: 118,
      breite: 12,
      hoehe: 21,
    });
  });
  it("gespiegelt um die Mitte", () => {
    const lage = { mitteX: 93, mitteY: 133, massstab: 1, spiegeln: true, drehung: 0 };
    expect(umrissInWelt(innen, 16, 32, { x: 85, y: 117 }, lage)).toEqual({
      x: 86,
      y: 118,
      breite: 12,
      hoehe: 21,
    });
  });
  it("halb so groß und um 90 Grad im Uhrzeigersinn gedreht", () => {
    const lage = { mitteX: 100, mitteY: 100, massstab: 0.5, spiegeln: false, drehung: 90 };
    // Unterkante des Bildes (y 22, halbiert 3 unter der Mitte) liegt gedreht links bei x 97.
    expect(umrissInWelt(innen, 16, 32, { x: 0, y: 0 }, lage)).toEqual({
      x: 97,
      y: 97.5,
      breite: 10.5,
      hoehe: 6,
    });
  });
});

describe("umrissAusPixeln", () => {
  it("findet das Rechteck der deckenden Pixel, Schatten unter 40 zählen nicht", () => {
    const daten = new Uint8ClampedArray(4 * 3 * 4);
    daten[(1 * 4 + 1) * 4 + 3] = 255;
    daten[(2 * 4 + 2) * 4 + 3] = 200;
    daten[(0 * 4 + 3) * 4 + 3] = 20;
    expect(umrissAusPixeln(daten, 4, 3)).toEqual({ x: 1, y: 1, breite: 2, hoehe: 2 });
  });
  it("ganz durchsichtig: null", () => {
    expect(umrissAusPixeln(new Uint8ClampedArray(16), 2, 2)).toBeNull();
  });
});

describe("sitzmoebelAus und sitzlageAuf", () => {
  it("nimmt nur Sitzmöbel, mit Zeichentiefe und gemessenem Umriss", () => {
    const liste = [
      moebel("mf8SchulstuhlRechts", 85, 117, "stuhl", "rechts"),
      moebel("t1", 96, 112, "tisch"),
    ];
    const sitze = sitzmoebelAus(liste, K, () => ({ x: 88, y: 118, breite: 12, hoehe: 21 }));
    expect(sitze).toEqual([
      {
        ...schulstuhl,
        schluessel: "mf8SchulstuhlRechts@85,117",
        einzeln: true,
        blick: "rechts",
      },
    ]);
    const lage = sitzlageAuf(sitze, { x: 5, y: 8 }, K);
    expect(lage?.tiefe).toBe(141 + SITZ_TIEFENABSTAND);
    // Die Lage nennt ihr Möbel: Dessen vorderer Teil verdeckt die Sitzende (vordergrund.ts).
    expect(lage?.moebel).toBe("mf8SchulstuhlRechts@85,117");
  });
  it("ohne Möbel unter dem Feld: null", () => {
    expect(sitzlageAuf([], { x: 5, y: 8 }, K)).toBeNull();
  });
});

describe("Einzelsitz breiter als eine Kachel (Wards Ohrensessel, Verdeckungsfotos)", () => {
  // sc15OhrensesselBlickLinks bei (160, 80), 32 × 32, sichtbar 166–188 × 82–110 (angenommen).
  const sessel: Sitzmoebel = {
    name: "sc15OhrensesselBlickLinks",
    x: 160,
    y: 80,
    breite: 32,
    hoehe: 32,
    tiefe: 104,
    einzeln: true,
    blick: "links",
    sichtbar: { x: 166, y: 82, breite: 22, hoehe: 28 },
  };
  it("rückt auf die sichtbare Mitte, nicht nur den Feinschub wie eine Bank", () => {
    // Mitte 177, Feld (10, 6) hat die Mitte 168 → dx 9.
    expect(sitzlage(sessel, { x: 10, y: 6 }, K).dx).toBe(9);
    // Als Bank: ein Platz vor der Lehne rechts (166 bis 181,4), Mitte 173,7 → dx 6 (bankplatz).
    expect(sitzlage({ ...sessel, einzeln: false }, { x: 10, y: 6 }, K).dx).toBe(6);
  });
  it("blickDesSitzes: Blick des Möbels unter dem Feld, sonst null", () => {
    expect(blickDesSitzes([sessel], { x: 10, y: 6 }, K)).toBe("links");
    expect(blickDesSitzes([sessel], { x: 3, y: 3 }, K)).toBeNull();
  });
});

describe("Sessel von der Seite (Befund des Autors 27.12.2026, Hütte Summit City)", () => {
  // Dieselben Zahlen wie test_abenteuer_stationslage.py.
  const sessel = {
    name: "sc27OhrensesselBlickRechts",
    x: 96,
    y: 80,
    breite: 32,
    hoehe: 32,
    tiefe: 104,
    einzeln: true,
    blick: "rechts",
    sichtbar: { x: 98, y: 84, breite: 19, hoehe: 27 },
  } as const;

  it("Gesäßlinie auf dem Polster, in der Mitte des Sessels (Befund 2.1.2027)", () => {
    const lage = sitzlage({ ...sessel, sitzlinie: 0.444 }, { x: 6, y: 6 }, K, "rechts");
    expect(lage.dx).toBe(4);
    expect(lage.gesaess).toBeCloseTo(84 + 27 * 0.444 - 112);
  });

  it("ohne Sitzlinie und zum Betrachter hin keine Gesäßlinie", () => {
    expect(sitzlage(sessel, { x: 6, y: 6 }, K, "rechts").gesaess).toBeUndefined();
    const vorn = sitzlage({ ...sessel, sitzlinie: 0.444 }, { x: 6, y: 6 }, K, "unten");
    expect(vorn.gesaess).toBeUndefined();
  });
});

describe("Sitzen am Boden (Lily auf dem Bordstein)", () => {
  it("ohne Sitzmöbel: keine Lage auf einem Möbel, dafür BODENSITZ ohne Verschiebung", () => {
    expect(sitzlageAuf([], { x: 14, y: 24 }, 16)).toBeNull();
    expect(BODENSITZ).toMatchObject({ dx: 0, dy: 0, amBoden: true });
  });
});

describe("sitzsperre: was eine Sitzende sperrt (Fußstreifen, seit 30.11.2026 abends)", () => {
  it("Sam (dx 6, dy −9): Fußstreifen am Punkt bis zu den Füßen im Bild, 18 × 13", () => {
    expect(sitzsperre(6, -9)).toEqual({ x: -6, y: -5, breite: 18, hoehe: 13 });
  });
  it("nach links unten gerückt: die Fläche wächst nach links und unten", () => {
    expect(sitzsperre(-4, 3)).toEqual({ x: -10, y: 4, breite: 16, hoehe: 7 });
  });
  it("am Boden (Lily, keine Verschiebung): genau der Fußstreifen wie beim Helden", () => {
    expect(sitzsperre(0, 0)).toEqual(FUSSFLAECHE);
  });
  it("in einer Enge: die ganze Fußkachel und die Füße im Bild", () => {
    expect(sitzsperre(0, 0, false)).toEqual({ x: -8, y: -8, breite: K, hoehe: K });
    expect(sitzsperre(6, -9, false)).toEqual({ x: -8, y: -8, breite: 20, hoehe: K });
  });
  it("über Sam kommt der Held mit den Füßen nur bis an dessen Füße im Bild", () => {
    // Füße im Bild: Fußlinie (8 unter dem Punkt) 9 höher; die Sperre beginnt 4 darüber.
    expect(sitzsperre(6, -9).y).toBe(KOERPER_UNTEN - 9 - FUSSFLAECHE.hoehe);
  });
});

describe("Bänke im Park von Maple Falls (Befund 25.11.2026 abends)", () => {
  // Seitenbank 16 × 48 bei (240, 352), Lehne rechts, Blick links (mf6BankSeiteLinks).
  const seitenbank: Sitzmoebel = {
    name: "mf6BankSeiteLinks",
    x: 240,
    y: 352,
    breite: 16,
    hoehe: 48,
    tiefe: 392,
    blick: "links",
    sichtbar: { x: 240, y: 352, breite: 16, hoehe: 48 },
  };

  it("gespiegelt und gedreht dreht der Blick mit (Jo schaute in die Lehne)", () => {
    expect(blickInLage("links", { spiegeln: true, drehung: 0 })).toBe("rechts");
    expect(blickInLage("links", { spiegeln: false, drehung: 0 })).toBe("links");
    expect(blickInLage("rechts", { spiegeln: false, drehung: 90 })).toBe("unten");
    expect(blickInLage("unten", { spiegeln: true, drehung: 0 })).toBe("unten");
  });

  it("seitlich sitzt man vor der Lehne, nicht auf ihr", () => {
    // Sichtbare Mitte 248; ohne die Lehne rechts (30 %) liegt die Sitzmitte bei 245,6, links 250,4.
    expect(sitzlage(seitenbank, { x: 15, y: 23 }, K).dx).toBe(-2);
    expect(sitzlage({ ...seitenbank, blick: "rechts" }, { x: 15, y: 23 }, K).dx).toBe(2);
  });

  it("oben und unten nicht auf der Armlehne (Coach auf dem oberen Ende)", () => {
    // Füße 368 → mindestens 352 + 24 = 376; unten höchstens 400 − 6 = 394.
    expect(sitzlage(seitenbank, { x: 15, y: 22 }, K).dy).toBe(8);
    expect(sitzlage(seitenbank, { x: 15, y: 24 }, K).dy).toBe(-8);
    expect(sitzlage(seitenbank, { x: 15, y: 23 }, K).dy).toBe(0);
  });

  it("von vorn sitzt man auf der Bank, nicht davor (Abernathy an der Schachbank)", () => {
    const schachbank: Sitzmoebel = {
      name: "mfBank",
      x: 52,
      y: 184,
      breite: 24,
      hoehe: 24,
      tiefe: 200,
      blick: "unten",
      sichtbar: { x: 52, y: 184, breite: 24, hoehe: 24 },
    };
    // Ohne Katalogangabe Sitzkante 0,7: Kante 201, Knie dort, Füße 206 (2 über der Kachelkante 208).
    expect(sitzlage(schachbank, { x: 3, y: 12 }, K).dy).toBe(-2);
  });
});

describe("bankplatz: Plätze auf langen Bänken (Befund des Autors, 1.12.2026: „leicht überstehend“)", () => {
  // mfBank mit Maßstab 0,75 vor dem Handyladen in Riverton (Albescu abends auf 9, 37).
  const flaeche = { x: 134.25, y: 590.75, breite: 19.5, hoehe: 16.5 };
  const kleineBank: Sitzmoebel = {
    name: "mfBank",
    x: 132,
    y: 584,
    breite: 24,
    hoehe: 24,
    tiefe: 600,
    blick: "unten",
    sichtbar: flaeche,
  };

  it("eine Bank unter anderthalb Kacheln hat einen Platz in ihrer Mitte", () => {
    // Vorher: Feinschub 4 → Mitte 156, 8 Pixel über dem rechten Rand (153,75).
    expect(bankplatz(flaeche, "unten", 156)).toBe(144);
    expect(sitzlage(kleineBank, { x: 9, y: 37 }, K).dx).toBe(-8);
  });

  it("die Parkbank (24 px) trägt zwei, jede auf ihrem Platz (Abernathy und Sam)", () => {
    const parkbank = { x: 52, y: 190, breite: 24, hoehe: 18 };
    expect(bankplatz(parkbank, "unten", 76)).toBe(70);
    expect(bankplatz(parkbank, "unten", 60)).toBe(58);
  });

  it("seitlich ohne die Lehne", () => {
    const seitlich = { x: 0, y: 0, breite: 40, hoehe: 16 };
    // Lehne links (Blick rechts): 12 Pixel; der Rest von 28 teilt sich in zwei Plätze.
    expect(bankplatz(seitlich, "rechts", 0)).toBe(19);
    expect(bankplatz(seitlich, "rechts", 39)).toBe(33);
  });
});
