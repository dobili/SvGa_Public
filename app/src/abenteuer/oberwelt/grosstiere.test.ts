/**
 * Tests der großen Tiere (grosstiere.ts): Jede Kuh einer Herde sperrt, der Held kommt trotzdem immer
 * in höchstens etwa vier Sekunden frei, und große Tiere laufen nicht ineinander.
 * Der Held wird mit seinem Fußkörper gegen die Sperren bewegt wie im Spiel (belebungsschicht.ts,
 * schalteSperre: Sperre aus, solange er darin steckt oder das Tier ihn durchlässt).
 */
import { describe, expect, it } from "vitest";
import type { Belebung, Feld, Tierverhalten } from "./belebung";
import {
  neueBewegung,
  schritt,
  sperreAn,
  type Bewegung,
  type Sperrflaeche,
  type Umgebung,
} from "./belebungsbewegung";
import {
  brauchtAbstand,
  grossesTierVor,
  koerperflaeche,
  mitAbstand,
  sperrtInSchar,
} from "./grosstiere";
import { FUSSFLAECHE } from "./heldkoerper";
import type { Richtung } from "./szene";
import { sperreAus, Tierweg } from "./tierweg";

const DT = 0.05;
const TEMPO = 3.5; // Kacheln je Sekunde, der Held geht
const FREI_HOECHSTENS_S = 4;
const BLICKE: readonly Richtung[] = ["oben", "rechts", "unten", "links"];
const VOR: Readonly<Record<Richtung, Feld>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};

const tier = (
  name: string,
  x: number,
  y: number,
  verhalten: Tierverhalten = "stehen",
): Belebung => ({
  name,
  typ: "tier",
  feld: { x, y },
  von: { x, y },
  bis: { x, y },
  wann: "immer",
  sagt: null,
  zeigt: null,
  bild: null,
  verhalten,
  sitzt: null,
});

interface Darsteller {
  readonly v: Belebung;
  readonly b: Bewegung;
}

/** Die Sperrfläche des Tiers in Kacheln, wie belebungsschicht.ts sie setzt. */
function koerper(d: Darsteller): Sperrflaeche {
  const f = koerperflaeche(d.v, d.b, FUSSFLAECHE);
  return { x: f.x / 16, y: f.y / 16, breite: f.breite / 16, hoehe: f.hoehe / 16 };
}

/** Stößt der Held an (x, y) an eine eingeschaltete Sperre oder eine gesperrte Kachel? */
function frei(
  p: Feld,
  jetzt: Feld,
  herde: readonly Darsteller[],
  karte: (x: number, y: number) => boolean,
): boolean {
  const an = (d: Darsteller) => sperreAn(jetzt, d.b.x, d.b.y, koerper(d)) && !sperreAus(d.v, d.b);
  if (herde.some((d) => an(d) && !sperreAn(p, d.b.x, d.b.y, koerper(d)))) return false;
  const ecken = [-0.375, 0.37].map((dx) => ({
    x: Math.round(p.x + dx),
    y: Math.round(p.y + 0.35),
  }));
  return ecken.every((e) => karte(e.x, e.y));
}

/** Der Held drängt `blick` lang; Ausgabe: Sekunden, bis er drei Kacheln weit weg ist, oder null. */
function draenge(
  herde: Darsteller[],
  start: Feld,
  blick: Richtung,
  karte: (x: number, y: number) => boolean,
): number | null {
  const weg = new Tierweg(() => herde);
  const held = { ...start };
  for (let t = 0; t < FREI_HOECHSTENS_S * 2; t += DT) {
    const belegt = weg.belegt(held);
    const u: Umgebung = {
      held: { ...held },
      frei: (x, y) => karte(x, y) && !belegt(x, y),
      belegt,
      zufall: () => 0.5,
      heldBlick: blick,
      heldGeht: true,
    };
    for (const d of herde) schritt(d.b, d.v, DT, weg.umgebungFuer(d, u));
    weg.nachBild(u, DT);
    const neu = { x: held.x + VOR[blick].x * TEMPO * DT, y: held.y + VOR[blick].y * TEMPO * DT };
    if (frei(neu, held, herde, karte)) Object.assign(held, neu);
    if (Math.hypot(held.x - start.x, held.y - start.y) >= 3) return t;
  }
  return null;
}

const herdeAuf = (felder: readonly [number, number][], verhalten: Tierverhalten = "stehen") =>
  felder.map(([x, y]) => {
    const v = tier("kuehe", x, y, verhalten);
    return { v, b: neueBewegung(v.feld) };
  });

describe("Wer in einer Herde sperrt", () => {
  it("jede Kuh, jedes Pferd; von kleinen Tieren und rennenden Herden nur das erste", () => {
    expect([0, 1, 3].map((i) => sperrtInSchar(tier("kuehe", 0, 0), i))).toEqual([true, true, true]);
    expect(sperrtInSchar(tier("wildpferde", 0, 0, "ausweichen"), 2)).toBe(true);
    expect(sperrtInSchar(tier("wildpferde", 0, 0, "rennen"), 1)).toBe(false);
    for (const name of ["tauben", "schafe", "ziegen", "huehner"])
      expect([0, 1].map((i) => sperrtInSchar(tier(name, 0, 0), i))).toEqual([true, false]);
  });
});

describe("Der Held wird nie eingesperrt", () => {
  const wiese = () => true;

  it("vier Kühe rund um ihn: in jede Richtung in höchstens vier Sekunden hinaus", () => {
    const rund: [number, number][] = [
      [9, 10],
      [11, 10],
      [10, 9],
      [10, 11],
    ];
    for (const verhalten of ["stehen", "grasen", "liegen", "ausweichen"] as const)
      for (const blick of BLICKE) {
        const zeit = draenge(herdeAuf(rund, verhalten), { x: 10, y: 10 }, blick, wiese);
        expect(zeit ?? Infinity, `${verhalten} ${blick}`).toBeLessThanOrEqual(FREI_HOECHSTENS_S);
      }
  });

  it("acht Kühe rund um ihn, auch schräg und zwischen den Kacheln", () => {
    const ring: [number, number][] = [9, 10, 11].flatMap((x) =>
      [9, 10, 11].filter((y) => x !== 10 || y !== 10).map((y): [number, number] => [x, y]),
    );
    for (const start of [
      { x: 10, y: 10 },
      { x: 10.12, y: 9.9 },
      { x: 9.9, y: 10.12 },
    ])
      for (const blick of BLICKE) {
        const zeit = draenge(herdeAuf(ring), start, blick, wiese);
        expect(zeit ?? Infinity, `${start.x},${start.y} ${blick}`).toBeLessThanOrEqual(
          FREI_HOECHSTENS_S,
        );
      }
  });

  it("vier Kühe nebeneinander vor dem Zaun, der Held dahinter in der Ecke", () => {
    // Zaun links (Spalte 9) und oben (Reihe 9), Kühe in Spalte 11 und Reihe 11.
    const karte = (x: number, y: number) => x > 9 && y > 9;
    const felder: [number, number][] = [
      [11, 10],
      [11, 11],
      [10, 11],
      [12, 10],
    ];
    for (const blick of ["rechts", "unten"] as const) {
      const zeit = draenge(herdeAuf(felder), { x: 10, y: 10 }, blick, karte);
      expect(zeit ?? Infinity, blick).toBeLessThanOrEqual(FREI_HOECHSTENS_S);
    }
  });

  it("ein Pferd vor ihm tritt zur Seite, statt immer wieder vor ihm herzulaufen (Landstraße)", () => {
    const weide = (x: number, y: number) => x >= 18 && x <= 31 && y >= 20 && y <= 24;
    for (const y of [20, 22, 24]) {
      const pferd = { v: tier("wildpferde", 25, y), b: neueBewegung({ x: 25, y }) };
      const zeit = draenge([pferd], { x: 26, y }, "links", weide);
      expect(zeit ?? Infinity, `Reihe ${y}`).toBeLessThanOrEqual(2.5);
    }
  });

  it("steht das Pferd eine Spur neben der Kachelmitte, geht es trotzdem gleich los", () => {
    // Held rechts neben ihm, Ziel oben: Der kleine Ausgleich nach rechts darf es nicht umdrehen.
    const held = { x: 24.85, y: 23 };
    const u: Umgebung = {
      held,
      frei: () => true,
      belegt: (x, y) => x === 25 && y === 23,
      zufall: () => 0.5,
    };
    const v = tier("wildpferde", 24, 23);
    const b = { ...neueBewegung({ x: 23.95, y: 23 }, "oben"), ziel: { x: 24, y: 21 } };
    b.verscheucht = true;
    for (let t = 0; t < 0.5; t += DT) schritt(b, v, DT, u);
    expect(b.y).toBeLessThan(22);
  });

  it("im Gang ohne Platz zur Seite: einmal geradeaus, dann lässt die Kuh ihn durch", () => {
    const gang = (x: number, y: number) => y === 10 && x > 0;
    const zeit = draenge(herdeAuf([[20, 10]], "liegen"), { x: 21, y: 10 }, "links", gang);
    expect(zeit ?? Infinity).toBeLessThanOrEqual(FREI_HOECHSTENS_S);
  });

  it("zwischen zwei Kacheln hält ihn die Kuh auf, an der er wirklich hängt", () => {
    const herde = herdeAuf([[10, 5]]);
    expect(grossesTierVor({ x: 9.5, y: 6 }, "oben", herde)).toBe(herde[0]);
    expect(grossesTierVor({ x: 9.1, y: 6 }, "oben", herde)).toBeNull();
    expect(grossesTierVor({ x: 10, y: 6 }, "unten", herde)).toBeNull();
    const taube = [{ v: tier("tauben", 10, 5), b: neueBewegung({ x: 10, y: 5 }) }];
    expect(grossesTierVor({ x: 9.5, y: 6 }, "oben", taube)).toBeNull();
  });
});

describe("Der Held steckt nie im Körper eines großen Tiers (23.12.2026)", () => {
  it("von der Seite sperrt es seine ganze Länge, von vorn und bei kleinen Tieren die Füße", () => {
    const breite = (name: string, richtung: Richtung) =>
      koerperflaeche(tier(name, 0, 0), { richtung }, FUSSFLAECHE).breite;
    // Bögen vom 23.12.2026 (64er Leinwand): Länge 52 × 0,6 und 50 × 0,625, je weniger als 1 px mehr als vorher.
    expect(breite("kuehe", "links")).toBeCloseTo(29.2, 1);
    expect(breite("wildpferde", "rechts")).toBe(29.25);
    expect(breite("kuehe", "unten")).toBe(FUSSFLAECHE.breite);
    expect(breite("katze", "links")).toBe(FUSSFLAECHE.breite);
  });

  it("drängt er von der Seite gegen eine stehende Kuh, ist er nach einer Sekunde vorbei", () => {
    for (const blick of ["links", "rechts"] as const)
      for (const versatz of [0, 0.2, -0.2]) {
        const herde = herdeAuf([[10, 10]]);
        for (const d of herde) d.b.richtung = "links";
        const start = { x: blick === "links" ? 11.4 : 8.6, y: 10 + versatz };
        const zeit = draenge(herde, start, blick, () => true);
        // Drei Kacheln geht er ohne Kuh in 0,86 Sekunden.
        expect(zeit ?? Infinity, `${blick} ${versatz}`).toBeLessThanOrEqual(1.3);
      }
  });
});

describe("Große Tiere laufen nicht ineinander", () => {
  const u: Umgebung = {
    held: { x: 0, y: 0 },
    frei: () => true,
    belegt: () => false,
    zufall: () => 0.5,
  };
  const bei = (x: number, y: number, ziel: Feld | null = null) => ({ x, y, ziel });

  it("Nachbarfelder anderer großer Tiere und ihrer Ziele sind belegt, entfernen darf es sich", () => {
    const eng = mitAbstand(u, { x: 24, y: 23 }, [bei(27, 23)]);
    expect([25, 26, 27, 28].map((x) => eng.frei(x, 23))).toEqual([true, false, false, false]);
    const mitZiel = mitAbstand(u, { x: 20, y: 23 }, [bei(27, 23, { x: 23, y: 23 })]);
    expect(mitZiel.frei(22, 23)).toBe(false);
    const zuNah = mitAbstand(u, { x: 26, y: 23 }, [bei(27, 23)]);
    expect(zuNah.frei(25, 23)).toBe(true);
    expect(zuNah.frei(27, 22)).toBe(false);
  });

  it("neben dem Helden rückt es nicht näher an ihn heran, weg von ihm darf es", () => {
    // Held auf (0, 0): Von (2, 0) aus reichte der lange Körper auf (1, 0) in ihn hinein.
    expect(mitAbstand(u, { x: 2, y: 0 }, []).frei(1, 0)).toBe(false);
    expect(mitAbstand(u, { x: 1, y: 0 }, []).frei(1, 1)).toBe(true);
    expect(mitAbstand(u, { x: 5, y: 5 }, []).frei(5, 4)).toBe(true);
  });

  it("wer Abstand braucht: Kuh, Pferd, Pelikan; nicht Ente, Hund, schwimmender Pelikan", () => {
    const braucht = (name: string, v: Tierverhalten = "stehen") =>
      brauchtAbstand(tier(name, 0, 0, v));
    expect(["kuehe", "wildpferde", "pelikane", "bison1"].map((n) => braucht(n))).toEqual([
      true,
      true,
      true,
      true,
    ]);
    expect(["enten", "hund", "schafe"].map((n) => braucht(n))).toEqual([false, false, false]);
    expect(braucht("pelikan", "schwimmen")).toBe(false);
  });

  it("drei Pferde in der engen Weide: Der Held scheucht sie, keine zwei kommen sich zu nah", () => {
    // Weide Landstraße: Spalten 22 bis 31, Reihen 22 bis 24.
    const weide = (x: number, y: number) => x >= 22 && x <= 31 && y >= 22 && y <= 24;
    const pferde = ([24, 27, 30] as const).map((x) => {
      const v = tier("wildpferde", x, 23, "ausweichen");
      return { v, b: neueBewegung(v.feld) };
    });
    const weg = new Tierweg(() => pferde);
    let naechste = Infinity;
    for (let t = 0; t < 60; t += DT) {
      const held = { x: 22 + ((t * 0.8) % 9), y: 22 + (Math.floor(t / 7) % 3) };
      const belegt = weg.belegt(held);
      const um: Umgebung = {
        held,
        frei: (x, y) => weide(x, y) && !belegt(x, y),
        belegt,
        zufall: () => (t * 7.3) % 1,
        heldBlick: "rechts",
        heldGeht: true,
      };
      for (const d of pferde) schritt(d.b, d.v, DT, weg.umgebungFuer(d, um));
      weg.nachBild(um, DT);
      for (const [i, a] of pferde.entries())
        for (const c of pferde.slice(i + 1))
          naechste = Math.min(naechste, Math.max(Math.abs(a.b.x - c.b.x), Math.abs(a.b.y - c.b.y)));
      for (const d of pferde) expect(weide(Math.round(d.b.x), Math.round(d.b.y))).toBe(true);
    }
    expect(naechste).toBeGreaterThanOrEqual(1.4);
  });
});
