/**
 * Tests des Verkehrs (verkehr.ts, verkehrsroute.ts; Wunsch des Autors 11.12.2026): Richtung auf 8
 * gerundet, Halten vor dem Helden, Weiterfahren, Abstand, Takt und Dichte, Entstehen und
 * Verschwinden nach Sichtnähe, Gegenspur, Haltepunkt einer Story-Fahrt, Lesen aus Tiled.
 */
import { describe, expect, it } from "vitest";
import {
  fahreAb,
  inSicht,
  lageVon,
  neuerVerkehr,
  schrittVerkehr,
  setzeEin,
  type Sicht,
} from "./verkehr";
import {
  DICHTEN,
  gegenspur,
  laenge,
  lageBei,
  liesRouten,
  streckeZu,
  type Route,
} from "./verkehrsroute";

const HAUPTSTRASSE: Route = {
  name: "hauptstrasse",
  art: "auto",
  punkte: [
    { x: 0, y: 21 },
    { x: 30, y: 21 },
    { x: 30, y: 10 },
  ],
  radien: [0, 0, 0],
  dichte: "stadt",
  takt: [60, 120],
  hoechstens: 2,
  tempo: 4,
  bilder: ["autoRot"],
  halt: null,
  wenn: null,
  gegen: 0,
};
const GANZE_KARTE: Sicht = { links: 0, oben: 0, rechts: 60, unten: 40 };
const NIEMAND = () => false;
/** Kleine Schritte wie die Bildfolge (60 je Sekunde wären zu viele für den Test). */
const DT = 0.1;

function fahre(
  sekunden: number,
  v: ReturnType<typeof neuerVerkehr>,
  belegt: (x: number, y: number) => boolean = NIEMAND,
) {
  for (let t = 0; t < sekunden; t += DT) schrittVerkehr(v, DT, GANZE_KARTE, belegt);
}

describe("Route", () => {
  it("Länge, Lage und Richtung je Abschnitt", () => {
    expect(laenge(HAUPTSTRASSE)).toBe(41);
    expect(lageBei(HAUPTSTRASSE, 10)).toMatchObject({ x: 10, y: 21, richtung: "rechts" });
    expect(lageBei(HAUPTSTRASSE, 35)).toMatchObject({ x: 30, y: 16, richtung: "oben" });
  });
  it("schräge Abschnitte runden auf eine Schräge", () => {
    const schraeg = {
      punkte: [
        { x: 0, y: 0 },
        { x: 5, y: 5 },
      ],
    };
    expect(lageBei(schraeg, 2).richtung).toBe("rechtsUnten");
  });
  it("Gegenspur: rückwärts, nach rechts zur Fahrtrichtung versetzt, gerade um die Ecke", () => {
    const g = gegenspur({ ...HAUPTSTRASSE, punkte: HAUPTSTRASSE.punkte.slice(0, 2), gegen: 1 });
    expect(g.punkte).toEqual([
      { x: 30, y: 20 },
      { x: 0, y: 20 },
    ]);
    expect(lageBei(g, 1).richtung).toBe("links");
    const ecke = gegenspur({
      ...HAUPTSTRASSE,
      punkte: [
        { x: 0, y: 20 },
        { x: 43, y: 20 },
        { x: 43, y: 28 },
      ],
      gegen: 2,
    });
    expect(ecke.punkte).toEqual([
      { x: 45, y: 28 },
      { x: 45, y: 18 },
      { x: 0, y: 18 },
    ]);
  });
  it("Haltepunkt: nächste Stelle der Route", () => {
    expect(streckeZu(HAUPTSTRASSE, { x: 12, y: 22 })).toBe(12);
  });
  it("liest Routen aus Tiled mit den Vorgaben der Dichte", () => {
    const karte = {
      layers: [
        {
          objects: [
            {
              name: "highway",
              type: "verkehr",
              properties: [
                { name: "route", value: "0,18;59,18" },
                { name: "dichte", value: "highway" },
                { name: "gegen", value: "true" },
              ],
            },
          ],
        },
      ],
    };
    const [r] = liesRouten(karte);
    expect(r?.takt).toEqual(DICHTEN.highway.takt);
    expect(r?.hoechstens).toBe(DICHTEN.highway.hoechstens);
    expect(r?.gegen).toBe(1);
  });
});

describe("Fahrzeuge", () => {
  it("fahren mit ihrem Tempo und verschwinden am Ende", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0);
    setzeEin(v, HAUPTSTRASSE, NIEMAND);
    fahre(5, v);
    expect(v.fahrzeuge[0]?.strecke).toBeCloseTo(20, 0);
    fahre(6, v);
    expect(v.fahrzeuge.some((f) => f.id === 1)).toBe(false);
  });

  it("halten vor dem Helden und fahren weiter, wenn er geht", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0.99);
    const f = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    let heldDa = true;
    const belegt = (x: number, y: number) => heldDa && x === 12 && y === 21;
    fahre(6, v, belegt);
    const stand = f?.strecke ?? 0;
    expect(stand).toBeLessThan(12);
    expect(stand).toBeGreaterThan(12 - 4);
    expect(f?.tempo).toBe(0);
    heldDa = false;
    fahre(2, v, belegt);
    expect(f?.strecke ?? 0).toBeGreaterThan(stand + 2);
  });

  it("wer hält, steht still: Strecke über 600 Bilder gleich (Befund des Autors auf 0.3.201)", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0.99);
    const f = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    const vorFigur = (x: number, y: number) => x === 12 && y === 21;
    fahre(6, v, vorFigur);
    const stand = f?.strecke;
    const bild = 1 / 60;
    for (let i = 0; i < 600; i++) {
      schrittVerkehr(v, bild, GANZE_KARTE, vorFigur);
      expect(f?.strecke).toBe(stand);
      expect(f?.tempo).toBe(0);
    }
  });

  it("Anfahren mit Hysterese: ein Feld Rückzug der Figur reicht nicht, zwei schon", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0.99);
    const f = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    let figurX = 12;
    const belegt = (x: number, y: number) => x === figurX && y === 21;
    fahre(6, v, belegt);
    const stand = f?.strecke;
    figurX = 13; // knapp aus der Vorschau: noch stehen bleiben (sonst Zucken an der Grenze)
    fahre(2, v, belegt);
    expect(f?.strecke).toBe(stand);
    figurX = 14;
    fahre(2, v, belegt);
    expect(f?.strecke ?? 0).toBeGreaterThan(stand ?? 0);
  });

  it("Notbremse: wer kurz vor die Front tritt, wird nicht überfahren (Wunsch des Autors 12.12.2026)", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0.99);
    const f = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    if (f) [f.strecke, f.tempo] = [10, HAUPTSTRASSE.tempo];
    // Statist tritt ein Feld vor die Front (Front bei 11, Feld 12 belegt 11,5 bis 12,5).
    const belegt = (x: number, y: number) => x === 12 && y === 21;
    for (let i = 0; i < 120; i++) {
      schrittVerkehr(v, 1 / 60, GANZE_KARTE, belegt);
      expect((f?.strecke ?? 0) + 1).toBeLessThanOrEqual(11.5);
    }
    expect(f?.tempo).toBe(0);
  });

  it("Laufweg quer über die Fahrbahn (Statist, Hund, Ente): nie unter dem Auto", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0.99);
    const f = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    if (f) f.strecke = 4;
    const bild = 1 / 60;
    for (let i = 0; i < 600; i++) {
      // Die Figur geht auf Spalte 14 von Reihe 19 nach Reihe 27, ein Feld je Sekunde: Sie ist auf
      // Reihe 21, wenn das Auto die Spalte erreicht.
      const reihe = 19 + Math.floor(i * bild);
      const belegt = (x: number, y: number) => x === 14 && y === reihe;
      schrittVerkehr(v, bild, GANZE_KARTE, belegt);
      const [heck, front] = [(f?.strecke ?? 0) - 1, (f?.strecke ?? 0) + 1];
      if (reihe === 21) expect(front <= 13.5 || heck >= 14.5).toBe(true);
    }
    // Danach fährt es weiter.
    expect(f?.strecke ?? 0).toBeGreaterThan(14);
  });

  it("kein Einfahren, wenn jemand am Rand auf der Route steht (Route beginnt jenseits des Rands)", () => {
    const vomRand = {
      ...HAUPTSTRASSE,
      punkte: [{ x: -4, y: 21 }, ...HAUPTSTRASSE.punkte.slice(1)],
    };
    const v = neuerVerkehr([vomRand], () => 0.99);
    expect(setzeEin(v, vomRand, (x, y) => x === 2 && y === 21)).toBeNull();
    expect(setzeEin(v, vomRand, (x, y) => x === 12 && y === 21)).not.toBeNull();
  });

  it("halten Abstand zum Fahrzeug davor", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0.99);
    const vorn = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    if (vorn) [vorn.strecke, vorn.haltBei] = [10, 10];
    const hinten = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    fahre(5, v);
    expect((vorn?.strecke ?? 0) - (hinten?.strecke ?? 0)).toBeGreaterThanOrEqual(2.9);
  });

  it("lange Fahrzeuge: Vorschau ab der Front, Abstand nach beiden Längen", () => {
    const laengen = (bild: string) => (bild === "lkw" ? 11 : 2);
    const lkwRoute = { ...HAUPTSTRASSE, bilder: ["lkw"] };
    const v = neuerVerkehr([lkwRoute], () => 0.99, laengen);
    const lkw = setzeEin(v, lkwRoute, NIEMAND);
    if (lkw) lkw.strecke = 6;
    const belegt = (x: number, y: number) => x === 20 && y === 21;
    fahre(6, v, belegt);
    // Die Front (Mitte + 5,5) bleibt vor dem Helden auf Feld 20.
    expect((lkw?.strecke ?? 0) + 5.5).toBeLessThan(20);
    expect((lkw?.strecke ?? 0) + 5.5).toBeGreaterThan(20 - 4);
    const hinten = setzeEin(v, lkwRoute, NIEMAND);
    fahre(6, v, belegt);
    const luecke = (lkw?.strecke ?? 0) - (hinten?.strecke ?? 0);
    expect(luecke).toBeGreaterThanOrEqual(11 + 0.9);
  });

  it("wer seitlich an die Front tritt, hält das Fahrzeug an", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0.99);
    const f = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    if (f) f.strecke = 10;
    fahre(1, v, (x, y) => x === 10 && y === 21);
    expect(f?.strecke).toBeLessThan(10.5);
  });

  it("kein Fahrzeug steht auf einer Figur: Front mindestens ein Feld vor ihr (Hauptchat 11.12.2026)", () => {
    for (const laengeFelder of [2, 4, 11]) {
      const v = neuerVerkehr(
        [HAUPTSTRASSE],
        () => 0.99,
        () => laengeFelder,
      );
      const f = setzeEin(v, HAUPTSTRASSE, NIEMAND);
      fahre(10, v, (x, y) => x === 25 && y === 21);
      const front = (f?.strecke ?? 0) + laengeFelder / 2;
      // Figur auf Feld 25 belegt 24,5 bis 25,5; dazwischen bleibt mindestens ein Feld frei.
      expect(front).toBeLessThanOrEqual(24.5 - 1);
      expect(f?.tempo).toBe(0);
    }
  });

  it("Kreuzung: Fahrzeuge verschiedener Routen fahren nicht übereinander, keins bleibt hängen", () => {
    const quer: Route = {
      ...HAUPTSTRASSE,
      name: "quer",
      punkte: [
        { x: 12, y: 30 },
        { x: 12, y: 10 },
      ],
      radien: [0, 0],
    };
    const v = neuerVerkehr([HAUPTSTRASSE, quer], () => 0.99);
    const a = setzeEin(v, HAUPTSTRASSE, NIEMAND);
    const b = setzeEin(v, quer, NIEMAND);
    if (a) a.strecke = 8;
    if (b) b.strecke = 5;
    let naechster = Infinity;
    for (let t = 0; t < 12; t += DT) {
      schrittVerkehr(v, DT, GANZE_KARTE, NIEMAND);
      if (a && b)
        naechster = Math.min(
          naechster,
          Math.hypot(lageVon(a).x - lageVon(b).x, lageVon(a).y - lageVon(b).y),
        );
    }
    expect(naechster).toBeGreaterThan(1);
    expect(a?.strecke ?? 0).toBeGreaterThan(14);
    expect(b?.strecke ?? 0).toBeGreaterThan(9);
  });

  it("Takt: höchstens so viele Fahrzeuge je Route, wie die Dichte erlaubt", () => {
    const highway = { ...HAUPTSTRASSE, takt: [1, 1] as const, hoechstens: 2, tempo: 0.5 };
    const v = neuerVerkehr([highway], () => 0);
    fahre(20, v);
    expect(v.fahrzeuge.length).toBe(2);
  });

  it("außer Sicht: keine Fahrzeuge, später entstehen sie neu am Anfang", () => {
    const fern: Sicht = { links: 100, oben: 100, rechts: 120, unten: 120 };
    expect(inSicht(HAUPTSTRASSE, fern)).toBe(false);
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0);
    setzeEin(v, HAUPTSTRASSE, NIEMAND);
    schrittVerkehr(v, DT, fern, NIEMAND);
    expect(v.fahrzeuge).toHaveLength(0);
    schrittVerkehr(v, DT, GANZE_KARTE, NIEMAND);
    expect(v.fahrzeuge).toHaveLength(1);
    expect(v.fahrzeuge[0]?.strecke).toBeLessThan(1);
  });

  it("Story-Fahrt: hält am Haltepunkt und fährt nach fahreAb weiter", () => {
    const v = neuerVerkehr([HAUPTSTRASSE], () => 0.99);
    const f = setzeEin(v, HAUPTSTRASSE, NIEMAND, 15);
    fahre(8, v);
    expect(f?.strecke).toBe(15);
    expect(lageVon(f as NonNullable<typeof f>)).toMatchObject({ x: 15, y: 21 });
    if (f) fahreAb(f);
    fahre(1, v);
    expect(f?.strecke ?? 0).toBeGreaterThan(15);
  });
});
