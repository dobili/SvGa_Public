// Tests des Stapels je Fassung (Buch-App ohne Spiel, Spiel allein; Android, 3.12.2026).
import { describe, expect, it } from "vitest";
import { ANSICHT_PARTIE } from "../abenteuer/schnittstelle/modul";
import {
  ABENTEUERANSICHT,
  anfangsstapelDerFassung,
  istSpielansicht,
  korrekturDerFassung,
  spielstapel,
} from "./fassungsstapel";
import { neuerStapel, type Ansicht, type Stapel } from "./stapel";

const BUCH: Ansicht = { bildschirm: "buch" };
const SPIELEN: Ansicht = { bildschirm: "spielen" };
const PARTIE: Ansicht = { bildschirm: "zusatz", kennung: ANSICHT_PARTIE, wert: "p1" };
const ABB: Ansicht = { bildschirm: "abbildung", nummer: "6.20" };

/** Ein Stapel aus Bereich und Ansichten. */
function stapel(bereich: Stapel["bereich"], ...ansichten: [Ansicht, ...Ansicht[]]): Stapel {
  return { bereich, ansichten };
}

describe("istSpielansicht", () => {
  it("kennt Abenteuer, Partie, Runde und Besprechung des Spiels", () => {
    expect(istSpielansicht(ABENTEUERANSICHT)).toBe(true);
    expect(istSpielansicht(PARTIE)).toBe(true);
    expect(istSpielansicht({ bildschirm: "zusatz", kennung: "lernpfad" })).toBe(false);
    expect(istSpielansicht(SPIELEN)).toBe(false);
  });
});

describe("anfangsstapelDerFassung", () => {
  it("„voll“ lässt alles, wie es ist", () => {
    const s = stapel("spielen", SPIELEN, ABENTEUERANSICHT);
    expect(anfangsstapelDerFassung("voll", s)).toBe(s);
    expect(anfangsstapelDerFassung("voll", null)).toBeNull();
  });

  it("„spiel“ beginnt immer in der Abenteuer-Ansicht", () => {
    expect(anfangsstapelDerFassung("spiel", null)).toEqual(spielstapel());
    expect(anfangsstapelDerFassung("spiel", stapel("buch", BUCH, ABB))).toEqual(spielstapel());
  });

  it("„buch“ endet vor der ersten Ansicht des Spiels", () => {
    const s = stapel("spielen", SPIELEN, ABENTEUERANSICHT, PARTIE);
    expect(anfangsstapelDerFassung("buch", s)).toEqual(stapel("spielen", SPIELEN));
    expect(anfangsstapelDerFassung("buch", spielstapel())).toBeNull();
    const ohne = stapel("buch", BUCH, ABB);
    expect(anfangsstapelDerFassung("buch", ohne)).toBe(ohne);
  });
});

describe("korrekturDerFassung", () => {
  it("„spiel“ ersetzt eine Startansicht der Buch-App durch das Abenteuer", () => {
    expect(korrekturDerFassung("spiel", neuerStapel("spielen"))).toBe("ersetze");
    expect(korrekturDerFassung("spiel", spielstapel())).toBeNull();
    expect(korrekturDerFassung("spiel", stapel("spielen", ABENTEUERANSICHT, PARTIE))).toBeNull();
  });

  it("„spiel“ lässt die Bildschirme aus „Daten und Rechtliches“ über dem Abenteuer stehen", () => {
    const daten: Ansicht = { bildschirm: "zusatz", kennung: "einstellungen-daten" };
    const lizenzen: Ansicht = { bildschirm: "lizenzen" };
    expect(korrekturDerFassung("spiel", stapel("spielen", ABENTEUERANSICHT, daten))).toBeNull();
    expect(korrekturDerFassung("spiel", stapel("spielen", ABENTEUERANSICHT, lizenzen))).toBeNull();
  });

  it("„buch“ geht aus jeder Ansicht des Spiels heraus", () => {
    expect(korrekturDerFassung("buch", stapel("buch", BUCH, ABENTEUERANSICHT))).toBe("zurueck");
    expect(korrekturDerFassung("buch", spielstapel())).toBe("bereich");
    expect(korrekturDerFassung("buch", stapel("buch", BUCH, ABB))).toBeNull();
  });

  it("„voll“ korrigiert nichts", () => {
    expect(korrekturDerFassung("voll", spielstapel())).toBeNull();
    expect(korrekturDerFassung("voll", neuerStapel("buch"))).toBeNull();
  });
});
