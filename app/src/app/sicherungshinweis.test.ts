/**
 * Tests für die Erinnerung an die Datensicherung: Abstand nach Einstellung (zwei, vier Wochen,
 * nie), „Später“ mit einer Woche Ruhe, Ruhe in den ersten Tagen, vier Stunden App-Zeit vor der
 * ersten Sicherung (Q4) und Safari im Browser (eine Woche).
 */
import { describe, expect, it } from "vitest";
import { leereDaten, type Nutzerdaten, type Sicherungserinnerung } from "../speicher/format";
import { notiereUebung } from "../speicher/fortschritt";
import { abstandTage, wochenSeitSicherung } from "../speicher/sicherung";
import {
  erinnerungFaellig,
  ruheEnde,
  zaehle,
  type Appzeit,
  type Erinnerungslage,
} from "./sicherungshinweis";

const STUNDE = 3_600_000;
const TAG = 86_400_000;
const ANGELEGT = new Date("2026-11-01T10:00:00.000Z");
const nachTagen = (tage: number) => new Date(ANGELEGT.getTime() + tage * TAG);
const OHNE_ZEIT: Appzeit = { seitSicherung: null, ms: 0 };

/** Daten mit einer gelösten Übung (etwas zu verlieren), wahlweise mit Abstand und Sicherung. */
function daten(erinnerung: Sicherungserinnerung = "vierWochen", gesichert?: Date): Nutzerdaten {
  const leer = leereDaten(ANGELEGT);
  const mit = notiereUebung(leer, { id: "a", kapitel: 1, richtig: true }, ANGELEGT);
  return {
    ...mit,
    einstellungen: { ...mit.einstellungen, sicherungserinnerung: erinnerung },
    letzteSicherung: gesichert ? gesichert.toISOString() : null,
  };
}

function lage(teil: Partial<Erinnerungslage> & { jetzt: Date }): Erinnerungslage {
  return { daten: daten(), appzeit: OHNE_ZEIT, ruheBis: null, safariImBrowser: false, ...teil };
}

describe("Erinnerung nach dem gewählten Abstand", () => {
  it("vier Wochen (Vorgabe): ab Tag 28 seit dem ersten Start", () => {
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(27) }))).toBe(false);
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(28) }))).toBe(true);
  });

  it("zwei Wochen: ab Tag 14, nach einer Sicherung wieder zwei Wochen Ruhe", () => {
    const zwei = daten("zweiWochen");
    expect(erinnerungFaellig(lage({ daten: zwei, jetzt: nachTagen(13) }))).toBe(false);
    expect(erinnerungFaellig(lage({ daten: zwei, jetzt: nachTagen(14) }))).toBe(true);
    const gesichert = daten("zweiWochen", nachTagen(14));
    expect(erinnerungFaellig(lage({ daten: gesichert, jetzt: nachTagen(27) }))).toBe(false);
    expect(erinnerungFaellig(lage({ daten: gesichert, jetzt: nachTagen(28) }))).toBe(true);
  });

  it("„nie“ schweigt immer, auch nach vier Stunden App-Zeit", () => {
    const appzeit = zaehle(OHNE_ZEIT, null, 9 * STUNDE);
    expect(erinnerungFaellig(lage({ daten: daten("nie"), jetzt: nachTagen(400), appzeit }))).toBe(
      false,
    );
    expect(abstandTage("nie", true)).toBeNull();
  });

  it("ohne eigene Daten nichts zu sichern", () => {
    const leer = leereDaten(ANGELEGT);
    expect(erinnerungFaellig(lage({ daten: leer, jetzt: nachTagen(100) }))).toBe(false);
  });
});

describe("„Später“ und Ruhe", () => {
  it("„Später“ gibt genau eine Woche Ruhe, danach kommt die Erinnerung wieder", () => {
    const ruheBis = ruheEnde(nachTagen(30));
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(30), ruheBis }))).toBe(false);
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(36.9), ruheBis }))).toBe(false);
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(37), ruheBis }))).toBe(true);
  });

  it("ein kaputter Ruhe-Merker zählt als keine Ruhe", () => {
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(30), ruheBis: "morgen" }))).toBe(true);
  });

  it("in den ersten drei Tagen still, auch mit eingespielten alten Daten", () => {
    const appzeit = zaehle(OHNE_ZEIT, null, 5 * STUNDE);
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(2.9), appzeit }))).toBe(false);
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(3), appzeit }))).toBe(true);
  });
});

describe("Vier Stunden App-Zeit vor der ersten Sicherung (Q4)", () => {
  it("zählt nur App-Zeit und meldet sich ab vier Stunden", () => {
    let stand: Appzeit = OHNE_ZEIT;
    stand = zaehle(stand, null, 3 * STUNDE);
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(5), appzeit: stand }))).toBe(false);
    stand = zaehle(stand, null, STUNDE);
    expect(erinnerungFaellig(lage({ jetzt: nachTagen(5), appzeit: stand }))).toBe(true);
  });

  it("nach einer Sicherung gilt nur der Abstand: vier Stunden überholen ihn nicht", () => {
    const gesichert = daten("vierWochen", nachTagen(5));
    const appzeit = zaehle(OHNE_ZEIT, gesichert.letzteSicherung, 9 * STUNDE);
    expect(erinnerungFaellig(lage({ daten: gesichert, jetzt: nachTagen(10), appzeit }))).toBe(
      false,
    );
  });

  it("eine Sicherung setzt die Zählung zurück", () => {
    const vorher = { seitSicherung: null, ms: 5 * STUNDE };
    const danach = zaehle(vorher, "2026-10-15T20:00:00Z", STUNDE);
    expect(danach.ms).toBe(STUNDE);
  });
});

describe("Safari im Browser", () => {
  it("erinnert nach einer Woche statt nach dem gewählten Abstand", () => {
    expect(abstandTage("vierWochen", true)).toBe(7);
    expect(abstandTage("zweiWochen", true)).toBe(7);
    expect(abstandTage("vierWochen", false)).toBe(28);
    const gesichert = daten("vierWochen", nachTagen(10));
    const safari = { daten: gesichert, safariImBrowser: true };
    expect(erinnerungFaellig(lage({ ...safari, jetzt: nachTagen(16) }))).toBe(false);
    expect(erinnerungFaellig(lage({ ...safari, jetzt: nachTagen(17) }))).toBe(true);
  });
});

describe("Wochen seit der Sicherung", () => {
  it("ganze Wochen, ohne Sicherung null", () => {
    expect(wochenSeitSicherung(daten(), nachTagen(40))).toBeNull();
    expect(wochenSeitSicherung(daten("vierWochen", nachTagen(0)), nachTagen(36))).toBe(5);
  });
});
