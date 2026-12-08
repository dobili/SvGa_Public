// Abenteuerwertung A (Regelwerk R2, R3, R38).
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { abenteuerstandAus, leererAbenteuerstand } from "./spielstand";
import { messe, SPIELERTYPEN } from "./aufholen.testhilfe";
import {
  abweichungssumme,
  AUFHOL_FENSTER,
  AUFHOL_SCHWELLE,
  AUFHOL_SCHWELLE_STARK,
  aufholschritt,
  K_AUFHOL_STARK,
  mitAppWertung,
  nachPause,
  nachStoryPartie,
  naechsteSerie,
  PARTIEN_MIT_GROSSEM_K,
  zaehltFuerA,
} from "./wertung";

const JETZT = new Date("2026-11-08T05:00:00Z");
/** Ziel des Autors (8.12.2026): Rückkehrer und Kind in höchstens etwa 30 Partien auf ±100. */
const ZIEL_AUFHOLEN = 30;
/** Stabile Spieler: Standardabweichung höchstens 10 % größer als ohne Aufholmodus. */
const STABIL_GRENZE = 1.1;

describe("Abenteuerwertung", () => {
  it("startet mit der App-Wertung oder 600 und folgt Änderungen der App-Wertung", () => {
    const ohne = leererAbenteuerstand(JETZT, "Kim", null, false);
    expect(ohne.wertung).toBe(600);
    const mit = leererAbenteuerstand(JETZT, "Kim", 900, true);
    expect(mit.wertung).toBe(900);
    // Die App-Wertung steigt um 40 → A steigt um 40; E ist fest (zehn Partien) und bleibt.
    expect(mitAppWertung(mit, 940).wertung).toBe(940);
    expect(mitAppWertung(mit, 940).eingangswertung).toBe(900);
    // Läuft E noch, folgt es A (R3).
    const laeuft = leererAbenteuerstand(JETZT, "Kim", 900, false);
    expect(mitAppWertung(laeuft, 940).eingangswertung).toBe(940);
    expect(mitAppWertung(mit, 900)).toBe(mit);
    expect(mitAppWertung(mit, null)).toBe(mit);
    // Erste App-Wertung ohne gezählte Story-Partien ersetzt den Startwert.
    expect(mitAppWertung(ohne, 750).wertung).toBe(750);
    expect(mitAppWertung({ ...ohne, wertungPartien: 3 }, 750).wertung).toBe(600);
  });

  it("zählt nur ganze Partien aus der Grundstellung, die für die App zählen", () => {
    const grund = { art: "grundstellung" as const };
    expect(
      zaehltFuerA({ format: { art: "partie" }, startstellung: grund, zaehltFuerApp: true }),
    ).toBe(true);
    expect(
      zaehltFuerA({ format: { art: "partie" }, startstellung: grund, zaehltFuerApp: false }),
    ).toBe(false);
    expect(
      zaehltFuerA({
        format: { art: "partie" },
        startstellung: { art: "fen", fen: "x" },
        zaehltFuerApp: true,
      }),
    ).toBe(false);
    expect(
      zaehltFuerA({
        format: { art: "wiedereinstieg", vorherigeKennung: "a" },
        startstellung: grund,
        zaehltFuerApp: true,
      }),
    ).toBe(false);
  });

  it("rechnet den Elo-Schritt mit K 32, hält E bis zehn Partien gleich A und ignoriert Abbruch", () => {
    const stand = leererAbenteuerstand(JETZT, "Kim", 800, false);
    const sieg = nachStoryPartie(stand, 1020, "sieg", []);
    // Erwartung 1 / (1 + 10^(220/400)) = 0,218 → 800 + 32 · 0,782 = 825.
    expect(sieg.wertung).toBe(825);
    expect(sieg.eingangswertung).toBe(825);
    expect(sieg.eingangPartien).toBe(1);
    expect(sieg.wertungPartien).toBe(1);
    const fest = nachStoryPartie({ ...stand, eingangPartien: 10 }, 1020, "niederlage", []);
    expect(fest.eingangswertung).toBe(800);
    expect(fest.wertung).toBe(793);
    expect(nachStoryPartie(stand, 1020, "abgebrochen", [])).toBe(stand);
    expect(
      nachStoryPartie(stand, 1020, "sieg", [
        { kennung: "fluestern", stufe: "mittel", halbzug: 10 },
      ]),
    ).toBe(stand);
    // 110 gegen 100 verloren: Erwartung 0,51, Schritt −16 → unter 100, also die Grenze.
    expect(nachStoryPartie({ ...stand, wertung: 110 }, 100, "niederlage", []).wertung).toBe(100);
  });
  it("Zeitwahl Blitz (19.11.2026): Schritt in der Blitz-Klasse, zurück auf Schnellschach", () => {
    const stand = { ...leererAbenteuerstand(JETZT, "Kim", 1000, true), wertungPartien: 10 };
    const blitz = { zeitwahl: true, uhr: { sekunden: 180, zuschlag: 2 }, bilanz: null, abzug: 0 };
    // K = 20 nach zehn Partien; gleich starker Gegner: Schnellschach −10, Blitz zählt halb: −6.
    expect(nachStoryPartie(stand, 1000, "niederlage", []).wertung).toBe(990);
    expect(nachStoryPartie(stand, 1000, "niederlage", [], blitz).wertung).toBe(994);
    // Ohne Zeitwahl zählt eine Uhr nicht: wie bisher.
    const fest = { ...blitz, zeitwahl: false };
    expect(nachStoryPartie(stand, 1000, "niederlage", [], fest).wertung).toBe(990);
  });
});

// Aufholmodus (Regelwerk R2b, Wunsch des Autors 8.12.2026).
describe("Aufholmodus der Abenteuerwertung", () => {
  const erfahren = { ...leererAbenteuerstand(JETZT, "Kim", 1000, true), wertungPartien: 40 };
  const tag = (n: number) => new Date(Date.parse("2026-11-01T12:00:00Z") + n * 86_400_000);

  it("erkennt eine Pause von mehr als 30 Tagen", () => {
    expect(nachPause(tag(0).toISOString(), tag(31).toISOString())).toBe(true);
    expect(nachPause(tag(0).toISOString(), tag(30).toISOString())).toBe(false);
    expect(nachPause(undefined, tag(90).toISOString())).toBe(false);
    expect(nachPause(tag(0).toISOString(), null)).toBe(false);
  });

  it("zählt Überraschungen in Folge, nur ein Ergebnis gegen die Richtung beendet die Serie", () => {
    expect(naechsteSerie(2, 1, 0.4)).toBe(3);
    expect(naechsteSerie(-2, 1, 0.5)).toBe(1);
    expect(naechsteSerie(2, 0, 0.6)).toBe(-1);
    expect(naechsteSerie(-3, 0, 0.5)).toBe(-4);
    // Erwartete Ergebnisse in Richtung der Serie lassen sie stehen.
    expect(naechsteSerie(3, 1, 0.7)).toBe(3);
    expect(naechsteSerie(-3, 0, 0.3)).toBe(-3);
    expect(naechsteSerie(-3, 0.5, 0.5)).toBe(-3);
    expect(naechsteSerie(2, 0.5, 0.4)).toBe(2);
    // Gegen die Richtung: Ende.
    expect(naechsteSerie(3, 0, 0.3)).toBe(0);
    expect(naechsteSerie(2, 0.5, 0.7)).toBe(0);
    expect(naechsteSerie(-2, 1, 0.8)).toBe(0);
  });

  it("hält K hoch, solange die gleitende Abweichung deutlich ist", () => {
    expect(abweichungssumme([0.4, 0.3, 0.5, 0.6, 0.4, 0.5])).toBeCloseTo(2.7);
    expect(abweichungssumme(undefined)).toBe(0);
    const mit = (aufholverlauf: number[]) => ({ ...erfahren, aufholverlauf });
    expect(aufholschritt(mit([0.4, 0.3, 0.5, 0.6, 0.4]), 1, 0.5, null).k).toBe(20);
    expect(aufholschritt(mit([0.4, 0.3, 0.5, 0.6, 0.4, 0.4]), 1, 0.5, null).k).toBe(32);
    expect(aufholschritt(mit([-0.5, -0.5, -0.5, -0.5, -0.5, -0.5]), 0, 0.5, null).k).toBe(
      K_AUFHOL_STARK,
    );
    // Der Verlauf hält die letzten zehn Werte, gerundet.
    const lang = aufholschritt(
      mit(Array.from({ length: AUFHOL_FENSTER }, () => 0.1)),
      1,
      0.25,
      null,
    );
    expect(lang.aufholverlauf).toHaveLength(AUFHOL_FENSTER);
    expect(lang.aufholverlauf?.at(-1)).toBe(0.75);
    expect(AUFHOL_SCHWELLE).toBeLessThan(AUFHOL_SCHWELLE_STARK);
  });

  it("rechnet nach einer Pause zehn Partien mit K = 32", () => {
    const zurueck = { ...erfahren, letzteWertungspartie: tag(0).toISOString() };
    const erste = aufholschritt(zurueck, 1, 0.5, tag(45).toISOString());
    expect(erste.k).toBe(32);
    expect(erste.aufholPartien).toBe(PARTIEN_MIT_GROSSEM_K - 1);
    let stand = nachStoryPartie(zurueck, 1000, "sieg", [], null, tag(45).toISOString());
    expect(stand.wertung).toBe(1016);
    for (let n = 46; n < 55; n++)
      stand = nachStoryPartie(stand, stand.wertung, "remis", [], null, tag(n).toISOString());
    expect(stand.aufholPartien).toBe(0);
    // Die elfte Partie nach der Pause rechnet wieder mit K = 20.
    expect(aufholschritt(stand, 1, 0.5, tag(55).toISOString()).k).toBe(20);
  });

  it("startet nach vier Überraschungen in Folge, ohne Pause und Serie bleibt K = 20", () => {
    let stand: Abenteuerstand = { ...erfahren, letzteWertungspartie: tag(0).toISOString() };
    for (let n = 1; n <= 4; n++) {
      expect(aufholschritt(stand, 1, 0.4, tag(n).toISOString()).k).toBe(20);
      stand = nachStoryPartie(stand, stand.wertung + 100, "sieg", [], null, tag(n).toISOString());
    }
    expect(stand.aufholPartien).toBe(PARTIEN_MIT_GROSSEM_K);
    expect(stand.aufholserie).toBe(0);
    expect(aufholschritt(stand, 0, 0.5, tag(5).toISOString()).k).toBe(32);
    // Vier Niederlagen gegen Schwächere wirken genauso.
    let tief = { ...erfahren };
    for (let n = 1; n <= 4; n++)
      tief = nachStoryPartie(
        tief,
        tief.wertung - 100,
        "niederlage",
        [],
        null,
        tag(n).toISOString(),
      );
    expect(tief.aufholPartien).toBe(PARTIEN_MIT_GROSSEM_K);
  });

  it("holt Rückkehrer und zu hoch Eingestufte schneller ein und lässt Stabile in Ruhe", () => {
    const [rueckkehrer, kind, normal, stabil] = SPIELERTYPEN.map((typ) => ({
      mit: messe(typ, true, 400),
      ohne: messe(typ, false, 400),
    }));
    expect(rueckkehrer?.mit.mittel).toBeLessThan(rueckkehrer?.ohne.mittel ?? 0);
    expect(kind?.mit.mittel).toBeLessThanOrEqual(kind?.ohne.mittel ?? 0);
    expect(normal?.mit.mittel).toBeLessThanOrEqual((normal?.ohne.mittel ?? 0) + 1);
    expect(stabil?.mit.abweichung).toBeLessThanOrEqual((stabil?.ohne.abweichung ?? 0) + 2);
    // Ziel des Autors (8.12.2026): stabile Spieler schwanken höchstens 10 % mehr.
    expect(stabil?.mit.streuung).toBeLessThanOrEqual((stabil?.ohne.streuung ?? 0) * STABIL_GRENZE);
    expect(rueckkehrer?.mit.median).toBeLessThanOrEqual(ZIEL_AUFHOLEN);
    expect(kind?.mit.median).toBeLessThanOrEqual(ZIEL_AUFHOLEN);
  });
});

describe("Aufholmodus im Speicher", () => {
  it("ergänzt alte Stände: Datum aus dem Protokoll, Serie und Aufholpartien 0", () => {
    const neu = leererAbenteuerstand(JETZT, "Kim", 900, true);
    const eintrag = (beendet: string) => ({
      ergebnis: { beendet },
      ort: "mapleFalls",
      gegner: "x",
    });
    const roh = {
      ...JSON.parse(JSON.stringify(neu)),
      wertungPartien: 12,
      protokoll: [eintrag("2026-10-01T10:00:00Z"), eintrag("2026-10-03T10:00:00Z")],
    };
    const gelesen = abenteuerstandAus(roh);
    expect(gelesen?.letzteWertungspartie).toBe("2026-10-03T10:00:00Z");
    expect(gelesen?.aufholserie).toBe(0);
    expect(gelesen?.aufholPartien).toBe(0);
    expect(gelesen?.aufholverlauf).toEqual([]);
    // Ohne gezählte Partie gibt es kein Datum; gespeicherte Felder bleiben.
    expect(abenteuerstandAus({ ...roh, wertungPartien: 0 })?.letzteWertungspartie).toBeUndefined();
    const gespeichert = { ...roh, letzteWertungspartie: "2026-11-30T08:00:00Z", aufholPartien: 7 };
    expect(abenteuerstandAus(gespeichert)?.letzteWertungspartie).toBe("2026-11-30T08:00:00Z");
    expect(abenteuerstandAus(gespeichert)?.aufholPartien).toBe(7);
  });
});
