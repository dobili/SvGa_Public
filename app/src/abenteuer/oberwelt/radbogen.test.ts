/** Tests der Radbögen (radbogen.ts): Rahmennummern und Auswahl der Bögen aus dem Paket. */
import { describe, expect, it } from "vitest";
import { figurenbildAdresse } from "./figurbogen";
import {
  RADRICHTUNGEN,
  radaufbeginn,
  radbildZu,
  radfahrbeginn,
  radstandrahmen,
  type Radindex,
} from "./radbogen";

const INDEX: Radindex = { spalten: 12, fahren: 11, aufsteigen: 9 };

describe("Rahmen im Radbogen", () => {
  it("je Richtung eine Reihe: Standbild, dann Fahrbilder; danach die Aufsteigereihen", () => {
    expect(RADRICHTUNGEN).toHaveLength(8);
    expect(radstandrahmen(INDEX, "rechts")).toBe(0);
    expect(radfahrbeginn(INDEX, "rechts")).toBe(1);
    expect(radstandrahmen(INDEX, "unten")).toBe(36);
    expect(radfahrbeginn(INDEX, "rechtsUnten")).toBe(7 * 12 + 1);
    expect(radaufbeginn(INDEX, "rechts")).toBe(96);
    expect(radaufbeginn(INDEX, "linksOben")).toBe((8 + 5) * 12);
  });
});

describe("radbildZu", () => {
  const keineHoehen = () => Promise.resolve({});

  it("findet den Radbogen zum PixelLab-Bogen einer Figur", async () => {
    const lies = (pfad: string) => Promise.resolve(`blob:${pfad}`);
    const adresse = await figurenbildAdresse("figuren/juno.png", lies, keineHoehen, keineHoehen);
    const index = () => Promise.resolve({ juno: INDEX });
    const rad = await radbildZu(adresse, lies, index);
    expect(rad).toEqual({ ...INDEX, adresse: "blob:figurenrad/juno.png", figur: "juno" });
  });

  it("ohne Eintrag im Index, ohne Datei oder ohne Bogen kein Rad", async () => {
    const lies = (pfad: string) => Promise.resolve(`blob:${pfad}`);
    const adresse = await figurenbildAdresse("figuren/abe.png", lies, keineHoehen, keineHoehen);
    const index = () => Promise.resolve({ juno: INDEX });
    expect(await radbildZu(adresse, lies, index)).toBeNull();
    expect(await radbildZu(null, lies, index)).toBeNull();
    expect(await radbildZu("blob:unbekannt", lies, index)).toBeNull();
    const ohneDatei = () => Promise.resolve(null);
    const juno = await figurenbildAdresse("figuren/juno.png", lies, keineHoehen, keineHoehen);
    expect(await radbildZu(juno, ohneDatei, index)).toBeNull();
  });
});
