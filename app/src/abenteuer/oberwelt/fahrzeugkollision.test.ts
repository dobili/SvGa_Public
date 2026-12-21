/**
 * Dauertest Kollision der Fahrzeuge (Befund des Autors 21.12.2026, Foto 6: Juno stand mitten im
 * fahrenden Bus; „von keiner Richtung durch ein Fahrzeug, egal ob es steht oder fährt“).
 *
 * Für jede Fahrzeugart (Pkw, Bus, Fernbus, Zug aus Lok und Wagen) und jede der acht Richtungen,
 * dazu eine Kurve:
 * - Jeder Wagen hat in jeder Stellung einen Körper auf seinem Bild, und zwischen zwei Wagen eines
 *   Zuges passt kein Held hindurch.
 * - Ein fahrendes Fahrzeug fährt nie in einen stehenden Helden (zu Fuß oder auf dem Rad), wo immer
 *   er auf oder neben der Spur steht; es hält vor ihm an (verkehr.ts, Darf; fahrzeugkoerper.ts).
 * Die Bögen sind nachgebaut (Maße wie die von S3, ohne Bilder aus dem Paket), die Umrisse je
 * Richtung so, wie misseUmrisse sie aus den deckenden Pixeln misst.
 */
import { describe, expect, it } from "vitest";
import { SPALTEN, type Fahrzeugbild, type Himmel } from "./fahrzeugbogen";
import { fusskoerper, ueberschneiden, type Rechteck, type Umrisse } from "./fahrzeuggrundriss";
import { KOERPER_BREITE } from "./heldkoerper";
import { neuerVerkehr, schrittVerkehr, setzeEin, type Fahrzeug, type Sicht } from "./verkehr";
import { geglaettet } from "./verkehrsbogen";
import { laenge, type Route } from "./verkehrsroute";
import { wagengrundrisse, wagenlagen } from "./wagenlage";

const K = 16;
const DT = 0.1;
/** Unter diesem Abstand (Pixel) berühren sich zwei Körper (Rundung der Lage). */
const BERUEHRT = 1e-6;
const SICHT: Sicht = { links: -10, oben: -10, rechts: 80, unten: 80 };

/** Ein nachgebauter Bogen: Länge und Breite von oben in Bildpunkten, Zelle, Dichte. */
function bogen(
  lang: number,
  breit: number,
  zelle: number,
  dichte: number,
  gleis = false,
): [Fahrzeugbild, Umrisse] {
  const mitte = zelle / 2;
  const um = (b: number, h: number) => ({
    x: mitte - b / 2,
    y: mitte - h / 2,
    breite: b,
    hoehe: h,
  });
  const schraeg = Math.round((lang + breit) * 0.72);
  const umrisse: Partial<Record<Himmel, ReturnType<typeof um>>> = {};
  for (const h of SPALTEN) {
    umrisse[h] =
      h === "N" || h === "S"
        ? um(breit, lang)
        : h === "O" || h === "W"
          ? um(lang, breit + 8)
          : um(schraeg, schraeg);
  }
  const laengen = Object.fromEntries(SPALTEN.map((h) => [h, lang]));
  // Räder auf der Fußlinie wie bei S3: Unterkante je Richtung am unteren Rand des Umrisses.
  const unten = Object.fromEntries(SPALTEN.map((h) => [h, mitte + (umrisse[h]?.hoehe ?? 0) / 2]));
  const angabe = {
    zelle,
    fahrbilder: 1,
    fps: 0,
    mitte: [mitte, mitte] as const,
    unten,
    laenge: laengen,
    dichte,
    // Züge (S3): Bildmitte auf der Gleismitte (fahrzeugbogen.ts, gleislage).
    ...(gleis ? { gleismitte: Object.fromEntries(SPALTEN.map((h) => [h, [mitte, mitte]])) } : {}),
  };
  return [{ adresse: "", angabe }, umrisse];
}

const BOEGEN: Record<string, [Fahrzeugbild, Umrisse]> = {
  pkw: bogen(63, 30, 80, 1.21),
  bus: bogen(90, 32, 116, 1.45),
  fernbus: bogen(100, 34, 128, 1.45),
  lok: bogen(170, 40, 288, 2, true),
  wagen: bogen(170, 40, 288, 2, true),
};
const BILDER = Object.fromEntries(Object.entries(BOEGEN).map(([t, [b]]) => [t, b]));
const UMRISSE = new Map(Object.entries(BOEGEN).map(([t, [, u]]) => [t, u]));
const ARTEN = [
  { art: "auto", bild: "pkw" },
  { art: "bus", bild: "bus" },
  { art: "fernbus", bild: "fernbus" },
  { art: "zug", bild: "lok+wagen+wagen" },
];

/** Gerade Route durch (30, 30) in einer der acht Richtungen, 50 Felder lang. */
function gerade(dx: number, dy: number): Route {
  const halb = 25 / Math.hypot(dx, dy);
  return {
    name: `r${dx},${dy}`,
    art: "auto",
    punkte: [
      { x: Math.round(30 - dx * halb), y: Math.round(30 - dy * halb) },
      { x: Math.round(30 + dx * halb), y: Math.round(30 + dy * halb) },
    ],
    radien: [0, 0],
    dichte: "land",
    takt: [1, 1],
    hoechstens: 1,
    tempo: 5,
    bilder: [],
    halt: null,
    wenn: null,
    gegen: 0,
  };
}

const RICHTUNGEN = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
] as const;
const KURVE: Route = geglaettet({
  ...gerade(1, 0),
  name: "kurve",
  punkte: [
    { x: 5, y: 30 },
    { x: 30, y: 30 },
    { x: 30, y: 5 },
  ],
  radien: [0, 6, 0],
});
const ROUTEN = [...RICHTUNGEN.map(([dx, dy]) => gerade(dx, dy)), KURVE];

const grundrisseVon = (f: Pick<Fahrzeug, "bild" | "laenge" | "route">, s: number) =>
  wagengrundrisse(f, s, BILDER, UMRISSE, [], K);

/** Abstand zweier Rechtecke (0, wenn sie sich überschneiden oder berühren). */
function abstand(a: Rechteck, b: Rechteck): number {
  const dx = Math.max(0, b.x - (a.x + a.breite), a.x - (b.x + b.breite));
  const dy = Math.max(0, b.y - (a.y + a.hoehe), a.y - (b.y + b.hoehe));
  return Math.hypot(dx, dy);
}

/**
 * Breitester Spalt zwischen zwei Wagen, den kein Körper der Liste schließt: Abstand der beiden,
 * es sei denn, ein weiterer Körper berührt beide (Kupplung).
 */
function luecke(a: Rechteck, b: Rechteck, alle: readonly Rechteck[]): number {
  const geschlossen = alle.some(
    (k) => k !== a && k !== b && abstand(k, a) < BERUEHRT && abstand(k, b) < BERUEHRT,
  );
  return geschlossen ? 0 : abstand(a, b);
}

/** Ein Fahrzeug der Art auf der Route einsetzen (Länge aus den Bögen wie die Schicht). */
function verkehrMit(art: { art: string; bild: string }, r: Route) {
  const route = { ...r, art: art.art, bilder: [art.bild] };
  const langVon = (bild: string) =>
    bild
      .split("+")
      .reduce(
        (s, t) => s + (BILDER[t]?.angabe.laenge.O ?? 0) / (BILDER[t]?.angabe.dichte ?? 1),
        0,
      ) / K;
  const v = neuerVerkehr([route], () => 0, langVon);
  const f = setzeEin(v, route, () => false);
  return { v, f, route };
}

describe("Fahrzeuge haben in jeder Richtung einen Körper auf dem Bild", () => {
  for (const art of ARTEN) {
    it(`${art.art}: jeder Wagen, jede Stellung, keine Lücke zwischen Wagen`, () => {
      for (const r of ROUTEN) {
        const { f } = verkehrMit(art, r);
        expect(f).not.toBeNull();
        if (!f) continue;
        for (let s = f.laenge; s < laenge(r) - f.laenge; s += 0.5) {
          const wagen = wagenlagen(f, s, BILDER, [], K);
          const koerper = grundrisseVon(f, s);
          const zahl = art.bild.split("+").length;
          expect(koerper.length).toBeGreaterThanOrEqual(zahl);
          expect(koerper.length).toBeLessThanOrEqual(2 * zahl - 1); // Wagen und Kupplungen
          const wagenkoerper = koerper.slice(0, zahl);
          wagenkoerper.forEach((g, i) => {
            const w = wagen[i];
            expect(g.breite * g.hoehe).toBeGreaterThan(0);
            expect(
              w && g.x <= w.x && w.x <= g.x + g.breite && g.y <= w.y && w.y <= g.y + g.hoehe,
            ).toBe(true);
            // Zwischen Wagen und nächstem Wagen passt kein Held (mit den Kupplungen).
            const naechster = wagenkoerper[i + 1];
            if (naechster) expect(luecke(g, naechster, koerper)).toBeLessThan(KOERPER_BREITE);
          });
        }
      }
    });
  }
});

describe("Ein fahrendes Fahrzeug fährt nie in den Helden", () => {
  /** Held zu Fuß (Fußstreifen) und auf dem Rad (breiter und tiefer). */
  const zuFuss = (x: number, y: number) => fusskoerper({ x, y });
  const aufDemRad = (x: number, y: number) => ({ x: x - 10, y: y - 2, breite: 20, hoehe: 10 });

  for (const art of ARTEN) {
    it(`${art.art}: in allen Richtungen und der Kurve, auf und neben der Spur`, () => {
      let gehalten = 0;
      for (const r of ROUTEN) {
        // Held an Stellen um die Mitte der Route, quer bis 3 Felder neben die Spur.
        for (let quer = -48; quer <= 48; quer += 8) {
          for (const koerper of [zuFuss, aufDemRad]) {
            const { v, f } = verkehrMit(art, r);
            if (!f) continue;
            const a = r.punkte[0] ?? { x: 0, y: 0 };
            const b = r.punkte.at(-1) ?? a;
            const winkel = Math.atan2(b.y - a.y, b.x - a.x);
            const mx = (r === KURVE ? 30 : 30) * K + 8 - Math.sin(winkel) * quer;
            const my = (r === KURVE ? 30 : 30) * K + 8 + Math.cos(winkel) * quer;
            const held = koerper(mx, my);
            const darf = (x: Fahrzeug, neu: number) =>
              !grundrisseVon(x, neu).some((g) => ueberschneiden(g, held));
            for (let t = 0; t < 30 && v.fahrzeuge.includes(f); t += DT) {
              schrittVerkehr(v, DT, SICHT, () => false, undefined, darf);
              const drin = grundrisseVon(f, f.strecke).some((g) => ueberschneiden(g, held));
              expect(drin, `${art.art} ${r.name} quer ${quer}`).toBe(false);
            }
            if (v.fahrzeuge.includes(f)) gehalten += 1;
          }
        }
      }
      expect(gehalten).toBeGreaterThan(0); // es hielt wirklich vor dem Helden an
    });
  }
});
