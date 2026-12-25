/**
 * Tests für verkehrsruecksicht.ts (Befund S3, 24.12.2026): Außer Sicht hält niemand auf einer Spur,
 * und kein Fahrzeug wartet dort ewig auf Stehende; durch eine Figur im Bild fährt nie eines.
 */
import { describe, expect, it } from "vitest";
import type { Belebung } from "./belebung";
import { neueBewegung, schritt, type Umgebung } from "./belebungsbewegung";
import { neuerVerkehr, fahrzeugfelder, schrittVerkehr, type Belegt, type Sicht } from "./verkehr";
import type { Route } from "./verkehrsroute";
import { aufSpur, darunter, Durchfahrten, spurfelder, unbeachtet } from "./verkehrsruecksicht";
import { ausserSicht } from "./verkehrssicht";

const DT = 0.05;
const REIHE = 20;
/** Ausschnitt hoch (8 × 18 Felder), links oben bei x. */
const blick = (x: number): Sicht => ({ links: x, oben: 11, rechts: x + 8, unten: 29 });

function route(teil: Partial<Route> = {}): Route {
  const punkte = [
    { x: -4, y: REIHE },
    { x: 124, y: REIHE },
  ];
  return {
    ...{ name: "strasse", art: "auto", punkte, radien: [0, 0], dichte: "stadt", takt: [1, 2] },
    ...{ hoechstens: 3, tempo: 4, bilder: ["pkw"], halt: null, wenn: null, gegen: 0 },
    ...teil,
  } as Route;
}

/** Wie verkehrsbelegung.ts: eine Figur auf `feld`, mit Fahrzeug nur, wenn es sie beachten muss. */
const figurAuf =
  (x: number, sicht: () => Sicht): Belegt =>
  (fx, fy, f) =>
    fx === x && fy === REIHE && (!f || !unbeachtet(f, { x, y: REIHE }, sicht()));

/** Fährt `sekunden` lang; `sichtBei` bewegt den Blick. Zählt Ankünfte und sichtbare Überdeckung. */
function fahre(figur: number, sekunden: number, sichtBei: (t: number) => Sicht, laenge = 3) {
  const v = neuerVerkehr(
    [route()],
    () => 0.5,
    () => laenge,
  );
  const durch = new Durchfahrten();
  let sicht = sichtBei(0);
  const belegt = figurAuf(figur, () => sicht);
  let [angekommen, imBildUeberdeckt, geraeumt] = [0, 0, 0];
  for (let t = 0; t < sekunden; t += DT) {
    sicht = sichtBei(t);
    angekommen += schrittVerkehr(v, DT, sicht, belegt).length;
    const weg = durch.zuRaeumen(v.fahrzeuge, (f) => fahrzeugfelder([f]), belegt, sicht);
    geraeumt += weg.length;
    v.fahrzeuge = v.fahrzeuge.filter((f) => !weg.includes(f));
    const drueber = fahrzeugfelder(v.fahrzeuge).has(`${figur},${REIHE}`);
    if (drueber && !ausserSicht({ x: figur, y: REIHE }, sicht)) imBildUeberdeckt++;
  }
  return { angekommen, imBildUeberdeckt, geraeumt, fahrzeuge: v.fahrzeuge };
}

describe("Fahrzeug und stehende Figur", () => {
  it("wartet nicht, wenn beide weit außer Sicht sind", () => {
    const leer = fahre(-50, 120, () => blick(80)).angekommen; // niemand auf der Straße
    expect(leer).toBeGreaterThan(5);
    expect(fahre(20, 120, () => blick(80)).angekommen).toBe(leer);
  });

  it("wartet weiter vor einer Figur im Bild und knapp daneben", () => {
    for (const figur of [84, 95]) {
      const lauf = fahre(figur, 120, () => blick(80));
      expect(lauf.angekommen).toBe(0);
      expect(lauf.fahrzeuge.every((f) => f.strecke - 4 + 1.5 < figur)).toBe(true);
    }
  });

  it("fährt nie sichtbar durch sie, wenn der Held heranläuft oder das Bild hinrast", () => {
    for (const tempo of [3.5, 7, 30]) {
      for (const laenge of [2, 3, 15]) {
        for (let start = 0; start < 8; start += 1.7) {
          const sichtBei = (t: number) =>
            blick(Math.max(16, 90 - Math.max(0, t - 8 - start) * tempo));
          expect(fahre(20, 40, sichtBei, laenge).imBildUeberdeckt).toBe(0);
        }
      }
    }
  });

  it("Story-Fahrten und Fahrzeuge mit Halt warten auch außer Sicht", () => {
    const f = { route: route(), laenge: 3, strecke: 10, haltBei: null, id: 1, bild: "", tempo: 0 };
    const feld = { x: 8, y: REIHE };
    expect(unbeachtet(f, feld, blick(80))).toBe(true);
    expect(unbeachtet({ ...f, haltBei: 30 }, feld, blick(80))).toBe(false);
    expect(unbeachtet({ ...f, route: route({ story: true }) }, feld, blick(80))).toBe(false);
  });

  it("nennt, wer unter dem Fahrzeug steht", () => {
    const f = { route: route(), laenge: 3, strecke: 10, haltBei: null, id: 1, bild: "", tempo: 0 };
    const felder = ["5,20", "6,20"];
    expect(darunter(f, felder, () => false)).toBe("niemand");
    expect(darunter(f, felder, (x, _y, g) => x === 6 && !g)).toBe("unbeachtet");
    expect(darunter(f, felder, (x) => x === 6)).toBe("beachtet");
  });
});

describe("Wer außer Sicht anhält", () => {
  const spur = spurfelder([route()]);
  const statist: Belebung = {
    ...{ typ: "statist", name: "wanderer", feld: { x: 5, y: 17 }, von: { x: 5, y: 17 } },
    ...{ bis: { x: 5, y: 23 }, verhalten: "stehen", wann: "immer" },
  } as unknown as Belebung;
  const umgebung: Umgebung = {
    ...{ held: { x: 90, y: 20 }, frei: () => true, zufall: () => 0 },
    spur: (x, y) => spur.has(`${x},${y}`),
  };

  it("kennt die Felder der Spur", () => {
    expect([spur.has("5,20"), spur.has("5,19"), spur.has("5,21")]).toEqual([true, false, false]);
  });

  it("geht von der Spur noch bis zum nächsten Feld daneben und bleibt dort", () => {
    const b = { ...neueBewegung({ x: 5, y: 20 }), ziel: { x: 5, y: 23 } };
    for (let t = 0; t < 10; t += DT) if (aufSpur(b, umgebung)) schritt(b, statist, DT, umgebung);
    expect(Math.round(b.y)).toBe(21);
  });

  it("bleibt neben der Spur sofort stehen", () => {
    expect(aufSpur({ x: 5, y: 18 }, umgebung)).toBe(false);
    expect(aufSpur({ x: 5, y: 20 }, undefined)).toBe(false);
  });
});
