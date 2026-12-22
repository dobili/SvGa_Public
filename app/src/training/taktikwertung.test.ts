/** Tests der Taktikwertung: Rechnung, Wiederholungen, Speicherformat alter und neuer Stände. */
import { describe, expect, it } from "vitest";
import { leereDaten, SCHEMA_VERSION, wandleUm } from "../speicher/format";
import { LEERE_TAKTIKWERTUNG } from "../speicher/taktikwertungLesen";
import {
  aufgabenwertung,
  bisFest,
  GEWERTET_HOECHSTENS,
  nachAntwort,
  notiereTaktikwertung,
  TAKTIK_BODEN,
  TAKTIK_VORLAEUFIG,
} from "./taktikwertung";

const JETZT = new Date(2026, 11, 22, 10);
const MORGEN = new Date(2026, 11, 23, 10);
const aufgabe = (kennung: string, wertung = 1200) => ({ kennung, wertung });

describe("Taktikwertung", () => {
  it("steigt mit einer gelösten, sinkt mit einer verfehlten Aufgabe", () => {
    const eins = nachAntwort(LEERE_TAKTIKWERTUNG, aufgabe("a"), true, JETZT);
    expect(eins.zahl).toBe(1230);
    expect(nachAntwort(LEERE_TAKTIKWERTUNG, aufgabe("a"), false, JETZT).zahl).toBe(1170);
    expect(bisFest(eins)).toBe(TAKTIK_VORLAEUFIG - 1);
  });

  it("eine schwere Aufgabe bringt mehr als eine leichte", () => {
    const schwer = nachAntwort(LEERE_TAKTIKWERTUNG, aufgabe("a", 1800), true, JETZT);
    const leicht = nachAntwort(LEERE_TAKTIKWERTUNG, aufgabe("a", 700), true, JETZT);
    expect(schwer.zahl ?? 0).toBeGreaterThan(leicht.zahl ?? 0);
  });

  it("dieselbe Aufgabe zählt nicht noch einmal", () => {
    const eins = nachAntwort(LEERE_TAKTIKWERTUNG, aufgabe("a"), false, JETZT);
    expect(nachAntwort(eins, aufgabe("a"), true, MORGEN)).toBe(eins);
  });

  it("je Tag ein Punkt im Verlauf, Höchststand bleibt, nie unter dem Boden", () => {
    let stand = nachAntwort(LEERE_TAKTIKWERTUNG, aufgabe("a"), true, JETZT);
    stand = nachAntwort(stand, aufgabe("b"), true, JETZT);
    expect(stand.verlauf).toHaveLength(1);
    const hoechste = stand.hoechste;
    for (let i = 0; i < GEWERTET_HOECHSTENS + 20; i += 1)
      stand = nachAntwort(stand, aufgabe(`x${i}`, 500), false, MORGEN);
    expect(stand.verlauf.map((v) => v.tag)).toEqual(["2026-12-22", "2026-12-23"]);
    expect(stand.hoechste).toBe(hoechste);
    expect(stand.zahl).toBe(TAKTIK_BODEN);
    expect(stand.gewertet).toHaveLength(GEWERTET_HOECHSTENS);
  });

  it("Schwierigkeit: Lichess-Wertung oder Mitte der Stufe", () => {
    const buch = { quelle: "buch", abbildung: "7.6" } as const;
    expect(aufgabenwertung({ herkunft: buch, schwierigkeit: 3 })).toBe(1450);
  });
});

describe("Taktikwertung im Speicher", () => {
  it("ein alter Stand ohne Feld lädt vollständig, das Feld ist leer", () => {
    const alt = JSON.parse(JSON.stringify(leereDaten(JETZT))) as {
      fortschritt: Record<string, unknown>;
    };
    delete alt.fortschritt.taktikwertung;
    alt.fortschritt.gesehen = { "1.26": "2026-12-01T10:00:00.000Z" };
    const ergebnis = wandleUm(alt, JETZT);
    if (!ergebnis.ok) throw new Error(ergebnis.grund);
    expect(ergebnis.daten.schemaVersion).toBe(SCHEMA_VERSION);
    expect(ergebnis.daten.fortschritt.gesehen).toEqual(alt.fortschritt.gesehen);
    expect(ergebnis.daten.fortschritt.taktikwertung).toEqual(LEERE_TAKTIKWERTUNG);
  });

  it("Sichern und Wiederherstellen behalten die Wertung", () => {
    const herkunft = { quelle: "buch", abbildung: "7.6" } as const;
    const daten = notiereTaktikwertung(
      leereDaten(JETZT),
      { id: "taktik-b-7.6", herkunft, schwierigkeit: 3 },
      true,
      JETZT,
    );
    const ergebnis = wandleUm(JSON.parse(JSON.stringify(daten)), MORGEN);
    if (!ergebnis.ok) throw new Error(ergebnis.grund);
    expect(ergebnis.daten.fortschritt.taktikwertung).toEqual(daten.fortschritt.taktikwertung);
    expect(ergebnis.daten.fortschritt.taktikwertung.gewertet).toEqual(["taktik-b-7.6"]);
  });

  it("kaputte Angaben werden leer, einzelne kaputte Punkte fallen weg", () => {
    const daten = leereDaten(JETZT);
    const lies = (taktikwertung: unknown) => {
      const roh = { ...daten, fortschritt: { ...daten.fortschritt, taktikwertung } };
      const ergebnis = wandleUm(JSON.parse(JSON.stringify(roh)), JETZT);
      return ergebnis.ok ? ergebnis.daten.fortschritt.taktikwertung : null;
    };
    expect(lies("quatsch")).toEqual(LEERE_TAKTIKWERTUNG);
    expect(lies({ zahl: 1300, verlauf: [{ tag: "x", zahl: 1 }, 7] })?.verlauf).toEqual([]);
  });
});
