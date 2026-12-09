/** Tests der Gangart (gangart.ts): Ausschlag des Joysticks → gehen oder rennen. */
import { afterEach, describe, expect, it } from "vitest";
import { GEHEN_UNTER, Gangartsteuerung, RENNEN_AB, RENNFAKTOR, gangartZu } from "./gangart";
import { merkeJoystick, merkeJoystickRennen, vergissEingaben } from "./gehalteneeingabe";

describe("gangartZu", () => {
  it("kleiner Ausschlag geht, großer rennt", () => {
    expect(gangartZu(0.5, "gehen")).toBe("gehen");
    expect(gangartZu(RENNEN_AB, "gehen")).toBe("rennen");
    expect(gangartZu(1, "gehen")).toBe("rennen");
  });

  it("Hysterese zwischen den Grenzen", () => {
    const mitte = (RENNEN_AB + GEHEN_UNTER) / 2;
    expect(gangartZu(mitte, "rennen")).toBe("rennen");
    expect(gangartZu(mitte, "gehen")).toBe("gehen");
    expect(gangartZu(GEHEN_UNTER - 0.01, "rennen")).toBe("gehen");
  });
});

describe("Gangartsteuerung", () => {
  afterEach(vergissEingaben);

  it("rennt nur, wo es erlaubt ist", () => {
    const draussen = new Gangartsteuerung(true);
    draussen.setzeKreuz(true);
    expect(draussen.faktor()).toBeGreaterThan(1);
    const innen = new Gangartsteuerung(false);
    innen.setzeKreuz(true);
    expect(innen.faktor()).toBe(1);
  });

  it("rennt nach einem Dialog nicht weiter (Befund des Autors 9.12.2026, Weg nach Ironwood)", () => {
    const szene = new Gangartsteuerung(true);
    merkeJoystick({ richtung: "rechts", blick: "rechts" });
    szene.setzeKreuz(true);
    expect(szene.rennt()).toBe(true);
    // Ein Dialog öffnet sich: Der Joystick verschwindet ohne Loslassen (Joystick.tsx, Aufräumen).
    merkeJoystick(null);
    // Danach ein kleiner Ausschlag: Der neue Joystick meldet keinen Wechsel der Gangart.
    merkeJoystick({ richtung: "rechts", blick: "rechts" });
    expect(szene.rennt()).toBe(false);
    expect(szene.faktor()).toBe(1);
  });

  it("übernimmt einen gehaltenen großen Ausschlag über den Kartenwechsel", () => {
    merkeJoystick({ richtung: "oben", blick: "oben" });
    merkeJoystickRennen(true);
    expect(new Gangartsteuerung(true).rennt()).toBe(true);
  });

  it("mit Fahrrad: gehen beim kleinen, schneller rennen beim großen Ausschlag (9.12.2026)", () => {
    const fahrrad = 2;
    const draussen = new Gangartsteuerung(true);
    merkeJoystick({ richtung: "rechts", blick: "rechts" });
    expect(draussen.faktor(fahrrad)).toBe(1); // kleiner Ausschlag: Gehbilder, normales Tempo
    draussen.setzeKreuz(true);
    expect(draussen.rennt()).toBe(true); // Rennbilder (szene.ts, zeigeHeld)
    expect(draussen.faktor(fahrrad)).toBe(fahrrad);
    expect(draussen.faktor()).toBe(RENNFAKTOR);
  });
});
