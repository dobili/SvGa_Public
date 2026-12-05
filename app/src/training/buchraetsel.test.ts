/**
 * Tests: fällige Taktikkarten als Rätsel für das Spiel (buchraetsel.ts, Punkt F).
 *
 * Rolle im Gesamtbild: Prüft die reine Auswahl (nur Taktikkarten, nur fällige, älteste zuerst,
 * Grenze, fehlende Aufgaben), die Hülle (Chessfare allein meldet „nicht vorhanden“) und die
 * Wertung eines im Spiel gelösten Rätsels.
 * Abhängigkeiten: echte Taktikdaten aus inhalte/de/trainer/taktik.json (Quelle im Repository,
 * auch ohne „vorbereiten“), speicher/testhilfen.ts (fake-indexeddb), vitest.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Taktikdaten } from "../daten/trainerdaten";
import { faelligeBuchraetsel } from "./buchraetsel";
import type { Karte, Karten } from "./wiederholung";

const TAKTIK = JSON.parse(
  readFileSync(resolve(__dirname, "../../../inhalte/de/trainer/taktik.json"), "utf8"),
) as Taktikdaten;
const JETZT = new Date("2026-12-05T10:00:00.000Z");

/** Eine Karte, fällig am angegebenen Tag. */
const karte = (faellig: string): Karte => ({ kasten: 2, faellig, verlauf: [] });

const KARTEN: Karten = {
  "taktik:taktik-b-7.8": karte("2026-12-04T00:00:00.000Z"),
  "taktik:taktik-b-7.6": karte("2026-12-01T00:00:00.000Z"),
  "taktik:taktik-l-1Vybh": karte("2026-12-03T00:00:00.000Z"),
  "taktik:gibt-es-nicht": karte("2026-11-01T00:00:00.000Z"),
  "taktik:taktik-b-7.9": karte("2026-12-20T00:00:00.000Z"),
  "falle:falle-1": karte("2026-11-01T00:00:00.000Z"),
};

afterEach(() => {
  vi.resetModules();
  vi.doUnmock("../pwa/fassung");
});

describe("faelligeBuchraetsel", () => {
  it("liefert nur fällige Taktikkarten mit Aufgabe, die älteste zuerst", () => {
    const raetsel = faelligeBuchraetsel(KARTEN, TAKTIK, JETZT, 10);
    expect(raetsel.map((r) => r.aufgabe)).toEqual(["taktik-b-7.6", "taktik-l-1Vybh", "taktik-b-7.8"]);
  });

  it("trägt Stellung, Lösung und Abbildung (Abb. 7.6, Spieß)", () => {
    const [erstes] = faelligeBuchraetsel(KARTEN, TAKTIK, JETZT, 1);
    expect(erstes?.karte).toBe("taktik:taktik-b-7.6");
    expect(erstes?.fen).toBe("7r/6k1/8/8/8/8/8/R3K3 b - - 0 1");
    expect(erstes?.linien[0]?.length).toBe(3);
    expect(erstes?.matt).toBe(false);
    expect(erstes?.abbildung).toBe("7.6");
  });

  it("Lichess-Aufgaben haben keine Abbildung", () => {
    const raetsel = faelligeBuchraetsel(KARTEN, TAKTIK, JETZT, 10);
    expect(raetsel.find((r) => r.aufgabe === "taktik-l-1Vybh")?.abbildung).toBeNull();
  });

  it("hält die Grenze ein und verändert die Karten nicht", () => {
    const vorher = JSON.stringify(KARTEN);
    expect(faelligeBuchraetsel(KARTEN, TAKTIK, JETZT, 2)).toHaveLength(2);
    expect(faelligeBuchraetsel(KARTEN, TAKTIK, JETZT, 0)).toEqual([]);
    expect(JSON.stringify(KARTEN)).toBe(vorher);
  });
});

describe("ladeBuchraetsel", () => {
  it("meldet in Chessfare allein „nicht vorhanden“, ohne Daten zu laden", async () => {
    vi.doMock("../pwa/fassung", () => ({ nurSpiel: () => true }));
    const abruf = vi.fn();
    vi.stubGlobal("fetch", abruf);
    const { ladeBuchraetsel } = await import("./buchraetsel");
    expect(await ladeBuchraetsel(JETZT, 3)).toEqual({ art: "nichtVorhanden" });
    expect(abruf).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("meldet „nicht vorhanden“, wenn die Taktikdaten nicht laden", async () => {
    vi.doMock("../pwa/fassung", () => ({ nurSpiel: () => false }));
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { ladeBuchraetsel } = await import("./buchraetsel");
    expect(await ladeBuchraetsel(JETZT, 3)).toEqual({ art: "nichtVorhanden" });
    vi.unstubAllGlobals();
  });
});

describe("werteBuchraetselRichtig", () => {
  /** Lädt einen Speicher mit einer fälligen Taktikkarte und einer Fallenkarte. */
  async function mitKarten() {
    const { frischeUmgebung } = await import("../speicher/testhilfen");
    frischeUmgebung();
    vi.doMock("../pwa/fassung", () => ({ nurSpiel: () => false }));
    const speicher = await import("../speicher/speicher");
    await speicher.lade(JETZT);
    await speicher.aendere((d) => ({
      ...d,
      karten: {
        "taktik:taktik-b-7.6": karte("2026-12-01T00:00:00.000Z"),
        "falle:falle-1": karte("2026-12-01T00:00:00.000Z"),
      },
    }));
    const { werteBuchraetselRichtig } = await import("./buchraetsel");
    return { speicher, werteBuchraetselRichtig };
  }

  it("rückt die fällige Taktikkarte einen Kasten weiter", async () => {
    const { speicher, werteBuchraetselRichtig } = await mitKarten();
    expect(await werteBuchraetselRichtig("taktik:taktik-b-7.6", JETZT)).toBe(true);
    const neu = speicher.speicherzustand().daten.karten["taktik:taktik-b-7.6"];
    expect(neu?.kasten).toBe(3);
    expect(neu?.verlauf.at(-1)?.ergebnis).toBe("richtig");
    vi.unstubAllGlobals();
  });

  it("lässt andere Karten und unbekannte Kennungen in Ruhe", async () => {
    const { speicher, werteBuchraetselRichtig } = await mitKarten();
    expect(await werteBuchraetselRichtig("falle:falle-1", JETZT)).toBe(false);
    expect(await werteBuchraetselRichtig("taktik:gibt-es-nicht", JETZT)).toBe(false);
    expect(speicher.speicherzustand().daten.karten["falle:falle-1"]?.kasten).toBe(2);
    vi.unstubAllGlobals();
  });

  it("tut in Chessfare allein nichts", async () => {
    vi.doMock("../pwa/fassung", () => ({ nurSpiel: () => true }));
    const { werteBuchraetselRichtig } = await import("./buchraetsel");
    expect(await werteBuchraetselRichtig("taktik:taktik-b-7.6", JETZT)).toBe(false);
  });
});
