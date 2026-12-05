/**
 * Tests: Kein Fehler beim Laden oder ein neuerer Stand aus einem anderen Tab darf die
 * gespeicherten Daten des Lesers überschreiben (Speicherprüfung, 4.12.2026).
 *
 * Rolle im Gesamtbild: Prüft speicher.ts (Schreibsperre, schreibeGeladen, aufFremdemStand) und
 * partieregelnLesen.ts (laufende Partie mit Märchenfiguren ohne geladene Regeln).
 * Abhängigkeiten: testhilfen.ts (fake-indexeddb), vitest.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { SCHEMA_VERSION, type Nutzerdaten } from "./format";
import { frischeUmgebung } from "./testhilfen";

const JETZT = new Date("2026-12-04T10:00:00.000Z");
const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const mitStrenge = (d: Nutzerdaten): Nutzerdaten => ({
  ...d,
  einstellungen: { ...d.einstellungen, strenge: "streng" },
});

describe("Fehler beim Schreiben des umgewandelten Standes", () => {
  it("behält den gelesenen Stand und schreibt ihn mit der nächsten Änderung vollständig", async () => {
    frischeUmgebung();
    const datenbank = await import("./datenbank");
    await datenbank.schreibeRoh({
      schemaVersion: 10,
      lernstand: { 2: [1, 3] },
      fortschritt: { gesehen: { "1.26": "2026-11-01T00:00:00.000Z" } },
    });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(datenbank, "schreibeRoh").mockRejectedValueOnce(
      Object.assign(new Error("voll"), { name: "QuotaExceededError" }),
    );
    const speicher = await import("./speicher");
    await speicher.lade(JETZT);
    expect(speicher.speicherzustand().fehler?.art).toBe("voll");
    expect(await speicher.aendere(mitStrenge)).toBe(true);
    const gespeichert = (await datenbank.liesRoh()) as Nutzerdaten;
    expect(gespeichert.lernstand).toEqual({ 2: [1, 3] });
    expect(Object.keys(gespeichert.fortschritt.gesehen)).toEqual(["1.26"]);
    expect(speicher.speicherzustand().fehler).toBeNull();
  });
});

describe("Voller Speicher schon beim ersten Start", () => {
  it("meldet „voll“ ohne Schreibsperre; das nächste Speichern holt alles nach", async () => {
    frischeUmgebung();
    const datenbank = await import("./datenbank");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(datenbank, "schreibeRoh").mockRejectedValueOnce(
      Object.assign(new Error("voll"), { name: "QuotaExceededError" }),
    );
    const speicher = await import("./speicher");
    await speicher.lade(JETZT);
    expect(speicher.speicherzustand().fehler?.art).toBe("voll");
    expect(await speicher.aendere(mitStrenge)).toBe(true);
    const gespeichert = (await datenbank.liesRoh()) as Nutzerdaten;
    expect(gespeichert.einstellungen.strenge).toBe("streng");
    expect(speicher.speicherzustand().fehler).toBeNull();
  });
});

describe("Schreibsperre nach einem Ladefehler", () => {
  it("lässt die gespeicherten Daten unberührt", async () => {
    frischeUmgebung();
    const datenbank = await import("./datenbank");
    const { leereDaten } = await import("./format");
    const vorher = { ...leereDaten(JETZT), lernstand: { 2: [1, 3] } };
    await datenbank.schreibeRoh(vorher);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(datenbank, "liesMitMarke").mockRejectedValueOnce(new Error("gesperrt"));
    const speicher = await import("./speicher");
    await speicher.lade(JETZT);
    expect(speicher.speicherzustand().fehler?.art).toBe("laden");
    expect(await speicher.aendere(mitStrenge)).toBe(false);
    expect(await datenbank.liesRoh()).toEqual(vorher);
  });
});

describe("Laufende Partie mit Märchenfiguren (Regeln noch nicht geladen)", () => {
  it("lädt ohne Fehler und behält Partie und Lernstand", async () => {
    frischeUmgebung();
    const { leereDaten } = await import("./format");
    const datenbank = await import("./datenbank");
    const basis = leereDaten(JETZT);
    const laufend = {
      id: "p1",
      begonnen: "2026-12-01T00:00:00.000Z",
      einstellung: {
        startFen: GRUNDSTELLUNG,
        eigeneFarbe: "white",
        stufe: 3,
        abenteuer: { kennung: "summitCity.drachenfest", variante: "drache" },
      },
      zuege: [{ san: "e4", von: "leser" }],
      ende: null,
    };
    await datenbank.schreibeRoh({
      ...basis,
      lernstand: { 2: [1, 3] },
      spiel: { ...basis.spiel, laufend },
    });
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const speicher = await import("./speicher");
    await speicher.lade(JETZT);
    expect(speicher.speicherzustand().fehler).toBeNull();
    const daten = speicher.speicherzustand().daten;
    expect(daten.lernstand).toEqual({ 2: [1, 3] });
    expect(daten.spiel.laufend?.zuege.map((z) => z.san)).toEqual(["e4"]);
    expect(daten.spiel.laufend?.einstellung.abenteuer?.variante).toBe("drache");
  });
});

describe("Stand einer neueren App aus einem anderen Tab", () => {
  it("wird nicht überschrieben; der Tab meldet es und schreibt nicht mehr", async () => {
    frischeUmgebung();
    const speicher = await import("./speicher");
    const datenbank = await import("./datenbank");
    await speicher.lade(JETZT);
    const fremd = {
      ...((await datenbank.liesRoh()) as object),
      schemaVersion: SCHEMA_VERSION + 1,
      neuesFeld: [1, 2, 3],
    };
    await datenbank.schreibeRoh(fremd);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await speicher.aendere(mitStrenge)).toBe(false);
    expect(await datenbank.liesRoh()).toEqual(fremd);
    expect(speicher.speicherzustand().fehler?.art).toBe("andererTab");
  });
});
