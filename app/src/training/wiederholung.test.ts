/**
 * Tests des Wiederholungssystems (Konzept 9.1: fünf Kästen, 1/3/7/16/35 Tage). Seit 4.12.2026
 * fällig ab Mitternacht (Ortszeit) des Zieltags und Entscheidung T1 (nicht fällige Karte bleibt
 * bei richtiger Antwort stehen); die Zeitzone ist fest Berlin, damit „Mitternacht“ eindeutig ist.
 */
process.env.TZ = "Europe/Berlin";

import { describe, expect, it } from "vitest";
import {
  beantworte,
  faellige,
  istFaellig,
  kartenAus,
  uebungAusKarte,
  uebungskarte,
  type Karte,
} from "./wiederholung";

/** Freitag, 16.10.2026, 22:00 Ortszeit (abends geübt). */
const JETZT = new Date(2026, 9, 16, 22, 0);
/** Mitternacht (Ortszeit) des Tages so viele Tage nach JETZT, als ISO-Zeitpunkt. */
const inTagen = (tage: number) => new Date(2026, 9, 16 + tage).toISOString();

describe("Wiederholung", () => {
  it("neue Karte richtig: Kasten 2, fällig in 3 Tagen um Mitternacht", () => {
    const karte = beantworte(null, "richtig", JETZT);
    expect(karte.kasten).toBe(2);
    expect(karte.faellig).toBe(inTagen(3));
    expect(karte.verlauf).toEqual([{ datum: JETZT.toISOString(), ergebnis: "richtig" }]);
  });

  it("falsch: zurück in Kasten 1, fällig morgen ab 0:00", () => {
    const alt: Karte = { kasten: 4, faellig: inTagen(-1), verlauf: [] };
    expect(beantworte(alt, "falsch", JETZT)).toMatchObject({ kasten: 1, faellig: inTagen(1) });
  });

  it("nur mit Hilfe gelöst: bleibt im Kasten", () => {
    const alt: Karte = { kasten: 3, faellig: inTagen(-1), verlauf: [] };
    expect(beantworte(alt, "mitHilfe", JETZT)).toMatchObject({ kasten: 3, faellig: inTagen(7) });
  });

  it("Kasten 5 bleibt Kasten 5 (35 Tage)", () => {
    const alt: Karte = { kasten: 5, faellig: inTagen(0), verlauf: [] };
    expect(beantworte(alt, "richtig", JETZT)).toMatchObject({ kasten: 5, faellig: inTagen(35) });
  });

  it("fällig sind nur Karten bis heute, die ältesten zuerst", () => {
    const karten = {
      a: { kasten: 1, faellig: inTagen(-1), verlauf: [] },
      b: { kasten: 2, faellig: inTagen(2), verlauf: [] },
      c: { kasten: 1, faellig: inTagen(-3), verlauf: [] },
    };
    expect(faellige(karten, JETZT)).toEqual(["c", "a"]);
  });

  it("abends falsch gelöst ist am nächsten Morgen fällig, am selben Abend nicht", () => {
    const karte = beantworte(null, "falsch", new Date(2026, 11, 3, 21, 0));
    expect(faellige({ k: karte }, new Date(2026, 11, 3, 23, 59))).toEqual([]);
    expect(faellige({ k: karte }, new Date(2026, 11, 4, 0, 0))).toEqual(["k"]);
    expect(faellige({ k: karte }, new Date(2026, 11, 4, 9, 0))).toEqual(["k"]);
  });

  it("Kasten 2 nach einer Abendantwort: ab dem dritten Tag um 0:00 fällig", () => {
    const karte = beantworte(null, "richtig", new Date(2026, 11, 3, 22, 30));
    expect(istFaellig(karte, new Date(2026, 11, 5, 23, 59))).toBe(false);
    expect(istFaellig(karte, new Date(2026, 11, 6, 0, 0))).toBe(true);
  });

  it("Ende der Sommerzeit (25.10.2026): fällig genau um Mitternacht des Zieltags", () => {
    const karte = beantworte(null, "richtig", new Date(2026, 9, 24, 23, 0));
    expect(karte.faellig).toBe(new Date(2026, 9, 27).toISOString());
  });

  it("alte Karte mit Uhrzeit (vor 4.12.2026) ist schon am Morgen ihres Tages fällig", () => {
    const alt: Karte = { kasten: 1, faellig: new Date(2026, 11, 4, 21, 0).toISOString(), verlauf: [] };
    expect(istFaellig(alt, new Date(2026, 11, 4, 8, 0))).toBe(true);
    expect(istFaellig(alt, new Date(2026, 11, 3, 23, 59))).toBe(false);
  });

  it("T1: richtig oder mit Hilfe vor der Fälligkeit lässt Kasten und Termin stehen", () => {
    const alt: Karte = { kasten: 1, faellig: inTagen(1), verlauf: [] };
    const richtig = beantworte(alt, "richtig", JETZT);
    expect(richtig).toMatchObject({ kasten: 1, faellig: inTagen(1) });
    expect(richtig.verlauf).toEqual([{ datum: JETZT.toISOString(), ergebnis: "richtig" }]);
    expect(beantworte(alt, "mitHilfe", JETZT)).toMatchObject({ kasten: 1, faellig: inTagen(1) });
    // Viermal am selben Abend richtig: bleibt in Kasten 1 statt bis Kasten 5 zu rücken.
    let karte = alt;
    for (let i = 0; i < 4; i++) karte = beantworte(karte, "richtig", JETZT);
    expect(karte.kasten).toBe(1);
  });

  it("T1: falsch vor der Fälligkeit setzt trotzdem auf Kasten 1 zurück", () => {
    const alt: Karte = { kasten: 4, faellig: inTagen(10), verlauf: [] };
    expect(beantworte(alt, "falsch", JETZT)).toMatchObject({ kasten: 1, faellig: inTagen(1) });
  });

  it("Kennungen der Übungskarten", () => {
    expect(uebungskarte("ueb:droh-ignorieren")).toBe("uebung:ueb:droh-ignorieren");
    expect(uebungAusKarte("uebung:ueb:droh-ignorieren")).toBe("ueb:droh-ignorieren");
    expect(uebungAusKarte("taktik:123")).toBeNull();
  });

  it("Rohdaten: Ungültiges fällt weg, Kasten wird begrenzt", () => {
    const roh = {
      gut: { kasten: 9, faellig: inTagen(1), verlauf: [{ datum: "x", ergebnis: "richtig" }, 3] },
      kaputt: { kasten: "1", faellig: inTagen(1) },
      ohneDatum: { kasten: 1, faellig: "morgen" },
    };
    expect(kartenAus(roh)).toEqual({
      gut: { kasten: 5, faellig: inTagen(1), verlauf: [{ datum: "x", ergebnis: "richtig" }] },
    });
    expect(kartenAus(null)).toEqual({});
  });
});
