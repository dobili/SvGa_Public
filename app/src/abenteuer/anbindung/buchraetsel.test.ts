/**
 * Tests: App-Seite der Buchrätsel im Spiel (anbindung/buchraetsel.ts, Auftrag F, 5.12.2026).
 *
 * Rolle im Gesamtbild: Prüft die vereinbarte Wertung (richtig auf Anhieb zählt, ein Fehlversuch
 * wertet nichts), Chessfare allein (keine Zahl, kein Schreiben) und „nichts fällig“ (0).
 * Abhängigkeiten: echte Taktikdaten aus public/daten/de/trainer/taktik.json, vitest.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Taktikdaten } from "../../daten/trainerdaten";
import { leereDaten } from "../../speicher/format";
import { faelligeBuchraetsel } from "../../training/buchraetsel";
import type { Karte, Karten } from "../../training/wiederholung";
import { KEIN_BUCH } from "../regeln/buchraetsel";
import { buchraetselaufgaben, zahlFaelligerBuchraetsel } from "./buchraetsel";

const TAKTIK = JSON.parse(
  readFileSync(resolve(__dirname, "../../../public/daten/de/trainer/taktik.json"), "utf8"),
) as Taktikdaten;
const JETZT = new Date("2026-12-05T10:00:00.000Z");
const SPIESS = "taktik-b-7.6";
const KARTE_SPIESS = `taktik:${SPIESS}`;

const karte = (kasten: number, faellig: string): Karte => ({ kasten, faellig, verlauf: [] });

const KARTEN: Karten = {
  [KARTE_SPIESS]: karte(2, "2026-12-01T00:00:00.000Z"),
  "taktik:taktik-b-7.8": karte(1, "2026-12-04T00:00:00.000Z"),
  "taktik:taktik-b-7.9": karte(3, "2026-12-20T00:00:00.000Z"),
  "falle:falle-1": karte(1, "2026-11-01T00:00:00.000Z"),
};

afterEach(() => {
  vi.resetModules();
  vi.doUnmock("../../pwa/fassung");
  vi.doUnmock("../../speicher/speicher");
  vi.doUnmock("../../training/buchraetsel");
});

describe("zahlFaelligerBuchraetsel", () => {
  it("zählt nur fällige Taktikkarten", () => {
    expect(zahlFaelligerBuchraetsel(KARTEN, JETZT, false)).toBe(2);
  });

  it("nichts fällig → 0 (der Dialog sagt freundlich, dass nichts ansteht)", () => {
    expect(zahlFaelligerBuchraetsel({}, JETZT, false)).toBe(0);
    const spaeter = { "taktik:taktik-b-7.9": karte(3, "2026-12-20T00:00:00.000Z") };
    expect(zahlFaelligerBuchraetsel(spaeter, JETZT, false)).toBe(0);
  });

  it("Chessfare allein → kein Buch, auch wenn Karten fällig wären", () => {
    expect(zahlFaelligerBuchraetsel(KARTEN, JETZT, true)).toBe(KEIN_BUCH);
  });
});

describe("werteBuchraetsel", () => {
  it("wertet nur „richtig auf Anhieb“ über werteBuchraetselRichtig, mit der Taktikkarte", async () => {
    const richtig = vi.fn().mockResolvedValue(true);
    vi.doMock("../../training/buchraetsel", () => ({
      ladeBuchraetsel: vi.fn(),
      werteBuchraetselRichtig: richtig,
    }));
    const { werteBuchraetsel } = await import("./buchraetsel");
    werteBuchraetsel(SPIESS, false);
    expect(richtig).not.toHaveBeenCalled();
    werteBuchraetsel(SPIESS, true);
    expect(richtig).toHaveBeenCalledTimes(1);
    expect(richtig.mock.calls[0]?.[0]).toBe(KARTE_SPIESS);
  });

  it("Chessfare allein: keine Zahl, nichts geschrieben", async () => {
    const aendere = vi.fn();
    vi.doMock("../../pwa/fassung", () => ({ nurSpiel: () => true }));
    vi.doMock("../../speicher/speicher", () => ({ aendere, speicherzustand: vi.fn() }));
    const { werteBuchraetsel, faelligeBuchraetselJetzt } = await import("./buchraetsel");
    werteBuchraetsel(SPIESS, true);
    await Promise.resolve();
    expect(aendere).not.toHaveBeenCalled();
    expect(faelligeBuchraetselJetzt()).toBe(KEIN_BUCH);
  });

  it("mit Buch: Karte rückt weiter und ist nicht mehr fällig; ein Fehlversuch lässt sie fällig", async () => {
    let daten = { ...leereDaten(JETZT), karten: KARTEN };
    const aendere = vi.fn((f: (d: typeof daten) => typeof daten) => {
      daten = f(daten);
      return Promise.resolve(true);
    });
    vi.doMock("../../pwa/fassung", () => ({ nurSpiel: () => false }));
    vi.doMock("../../speicher/speicher", () => ({ aendere, speicherzustand: () => ({ daten }) }));
    const { werteBuchraetsel } = await import("./buchraetsel");
    werteBuchraetsel(SPIESS, false);
    await Promise.resolve();
    expect(daten.karten[KARTE_SPIESS]).toEqual(KARTEN[KARTE_SPIESS]);
    werteBuchraetsel(SPIESS, true);
    await vi.waitFor(() => expect(daten.karten[KARTE_SPIESS]?.kasten).toBe(3));
    expect(zahlFaelligerBuchraetsel(daten.karten, JETZT, false)).toBe(1);
  });
});

describe("buchraetselaufgaben", () => {
  it("macht aus jedem Rätsel die Taktikaufgabe, ohne Motivfrage", () => {
    const raetsel = faelligeBuchraetsel(KARTEN, TAKTIK, JETZT, 3);
    const aufgaben = buchraetselaufgaben(raetsel, TAKTIK.aufgaben);
    expect(aufgaben.map((a) => (a.art === "taktik" ? a.aufgabe.id : ""))).toEqual([
      SPIESS,
      "taktik-b-7.8",
    ]);
    expect(aufgaben.every((a) => a.art === "taktik" && !a.motivAbfragen)).toBe(true);
  });

  it("lässt Rätsel ohne Aufgabe in den Daten weg", () => {
    const raetsel = faelligeBuchraetsel(KARTEN, TAKTIK, JETZT, 1);
    expect(buchraetselaufgaben(raetsel, [])).toEqual([]);
  });
});
