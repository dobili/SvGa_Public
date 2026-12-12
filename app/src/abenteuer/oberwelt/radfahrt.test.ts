/** Tests der Radregeln (radfahrt.ts): Knopf, Kartenwechsel, Tempo und Tretbilder. */
import { RENNFAKTOR } from "./gangart";
import { afterEach, describe, expect, it } from "vitest";
import {
  RAD_LANGSAM,
  RAD_SCHNELL,
  beobachteRad,
  radbildzeit,
  radfaktor,
  radlage,
  setzeRadVerfuegbar,
  sollFahren,
  merkeRadSpeicher,
  radImGespraech,
  setzeRadImGespraech,
  RAD_VARIABLE,
  setzeRadWunsch,
  setzeBegleiterRaeder,
  vergissRad,
  wechsleRad,
} from "./radfahrt";

describe("Rad oder zu Fuß", () => {
  afterEach(vergissRad);

  it("ohne Rad auf der Karte fährt niemand, und der Knopf tut nichts", () => {
    expect(sollFahren()).toBe(false);
    wechsleRad();
    expect(radlage().faehrt).toBe(true);
  });

  it("draußen mit Rad fährt der Held, bis er absteigt", () => {
    setzeRadVerfuegbar(true);
    expect(sollFahren()).toBe(true);
    wechsleRad();
    expect(sollFahren()).toBe(false);
    wechsleRad();
    expect(sollFahren()).toBe(true);
  });

  it("mit Mama (ohne Rad) zu Fuß, der Knopf schaltet nicht; ohne sie wieder auf dem Rad", () => {
    setzeRadVerfuegbar(true);
    setzeBegleiterRaeder(["juno", "mutter"], ["juno"]);
    expect(radlage().ohneRad).toBe("mutter");
    expect(sollFahren()).toBe(false);
    wechsleRad();
    expect(radlage().faehrt).toBe(true); // der Wunsch bleibt, nur gesperrt
    setzeBegleiterRaeder(["juno"], ["juno"]);
    expect(radlage().ohneRad).toBeNull();
    expect(sollFahren()).toBe(true);
  });

  it("drinnen zu Fuß, draußen wieder auf dem Rad, wenn er vorher fuhr", () => {
    setzeRadVerfuegbar(true);
    setzeRadVerfuegbar(false); // Kartenwechsel nach drinnen
    expect(sollFahren()).toBe(false);
    setzeRadVerfuegbar(true); // wieder hinaus
    expect(sollFahren()).toBe(true);
  });

  it("wer abgestiegen hinein ging, kommt zu Fuß wieder heraus", () => {
    setzeRadVerfuegbar(true);
    wechsleRad();
    setzeRadVerfuegbar(false);
    setzeRadVerfuegbar(true);
    expect(sollFahren()).toBe(false);
  });

  it("meldet Änderungen, aber keine gleiche Lage", () => {
    let zahl = 0;
    const ab = beobachteRad(() => (zahl += 1));
    const vorher = radlage();
    setzeRadVerfuegbar(false);
    expect(radlage()).toBe(vorher);
    setzeRadVerfuegbar(true);
    wechsleRad();
    ab();
    setzeRadVerfuegbar(false);
    expect(zahl).toBe(2);
  });
});

describe("Tempo auf dem Rad", () => {
  it("kleiner Ausschlag langsam, großer im Fahrradtempo", () => {
    expect(radfaktor(false, 2)).toBe(RAD_LANGSAM);
    expect(radfaktor(true, 2)).toBe(2);
    expect(radfaktor(true)).toBe(RAD_SCHNELL);
    expect(radfaktor(true, 2)).toBeGreaterThan(RAD_LANGSAM);
  });

  it("Tretbilder laufen im Verhältnis zum Tempo, nie still", () => {
    expect(radbildzeit(RAD_LANGSAM)).toBeCloseTo(1);
    expect(radbildzeit(2)).toBeCloseTo(2 / RAD_LANGSAM);
    expect(radbildzeit(0)).toBeGreaterThan(0);
  });

  it("Rad schnell ist schneller als Rennen, Rad langsam schneller als Gehen (Autor 9.12.2026)", () => {
    expect(radfaktor(true)).toBeGreaterThan(RENNFAKTOR * 1.4);
    expect(radfaktor(false)).toBeGreaterThan(1);
  });
});

describe("Abgestiegen im Spielstand (9.12.2026)", () => {
  afterEach(vergissRad);

  it("schreibt den Wunsch beim Umschalten und liest ihn beim Aufbau", () => {
    const geschrieben: boolean[] = [];
    merkeRadSpeicher((abgestiegen) => geschrieben.push(abgestiegen));
    setzeRadVerfuegbar(true);
    wechsleRad();
    expect(sollFahren()).toBe(false);
    wechsleRad();
    expect(geschrieben).toEqual([true, false]);
    // Nach dem Neuladen: Der Spielstand sagt „abgestiegen“, der Held bleibt zu Fuß.
    setzeRadWunsch({ [RAD_VARIABLE]: true });
    expect(sollFahren()).toBe(false);
    setzeRadWunsch({});
    expect(sollFahren()).toBe(true);
  });
});

describe("im Gespräch zu Fuß (Spieltest 0.3.181)", () => {
  afterEach(vergissRad);

  it("steigt im Gespräch ab und danach wieder auf, ohne den Wunsch zu ändern", () => {
    setzeRadVerfuegbar(true);
    setzeRadImGespraech(true);
    expect(sollFahren()).toBe(false);
    expect(radImGespraech()).toBe(true);
    expect(radlage().faehrt).toBe(true); // der Wunsch bleibt
    setzeRadImGespraech(false);
    expect(sollFahren()).toBe(true);
  });

  it("wer schon abgestiegen war, bleibt nach dem Gespräch zu Fuß", () => {
    setzeRadVerfuegbar(true);
    wechsleRad();
    setzeRadImGespraech(true);
    expect(radImGespraech()).toBe(false);
    setzeRadImGespraech(false);
    expect(sollFahren()).toBe(false);
  });
});
