/**
 * Tests: Schließt der Browser die Verbindung zur Datenbank von sich aus (Platzmangel, iPhone nach
 * langer Zeit im Hintergrund), speichert die App über eine neue weiter (Durchlauf vom 26.12.2026:
 * Danach schlug jedes Speichern fehl, bis zum Neuladen; alles seitdem Gespielte war verloren).
 *
 * Rolle im Gesamtbild: Prüft datenbank.ts (mitVerbindung) durch speicher.ts hindurch.
 * Abhängigkeiten: testhilfen.ts (fake-indexeddb), vitest.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Nutzerdaten } from "./format";
import { frischeUmgebung } from "./testhilfen";

const JETZT = new Date("2026-12-26T10:00:00.000Z");

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const mitStrenge = (d: Nutzerdaten): Nutzerdaten => ({
  ...d,
  einstellungen: { ...d.einstellungen, strenge: "streng" },
});

/** Merkt sich jede geöffnete Verbindung, um sie wie der Browser zu schließen. */
function verbindungen(): IDBDatabase[] {
  const offen: IDBDatabase[] = [];
  const oeffne = indexedDB.open.bind(indexedDB);
  vi.spyOn(indexedDB, "open").mockImplementation((...angaben) => {
    const anfrage = oeffne(...angaben);
    anfrage.addEventListener("success", () => offen.push(anfrage.result));
    return anfrage;
  });
  return offen;
}

/** Ein geladener Speicher mit einem ersten gespeicherten Stand. */
async function geladen() {
  frischeUmgebung();
  const offen = verbindungen();
  const datenbank = await import("./datenbank");
  const speicher = await import("./speicher");
  await speicher.lade(JETZT);
  return { offen, datenbank, speicher };
}

describe("Der Browser schließt die Verbindung", () => {
  it("speichert über eine neue weiter, ohne Hinweis", async () => {
    const { offen, datenbank, speicher } = await geladen();
    offen.forEach((db) => db.close());
    expect(await speicher.aendere(mitStrenge)).toBe(true);
    expect(((await datenbank.liesRoh()) as Nutzerdaten).einstellungen.strenge).toBe("streng");
    expect(speicher.speicherzustand().fehler).toBeNull();
    expect(offen).toHaveLength(2);
  });

  it("schreibt den ganzen Stand neu, wenn der Browser die Datenbank dabei gelöscht hat", async () => {
    const { offen, datenbank, speicher } = await geladen();
    await speicher.aendere(mitStrenge);
    offen.forEach((db) => db.close());
    await new Promise((fertig) => {
      indexedDB.deleteDatabase(datenbank.DATENBANK).onsuccess = fertig;
    });
    expect(await speicher.aendere((d) => ({ ...d, lernstand: { 2: [1] } }))).toBe(true);
    const stand = (await datenbank.liesRoh()) as Nutzerdaten;
    expect(stand.einstellungen.strenge).toBe("streng");
    expect(stand.lernstand).toEqual({ 2: [1] });
  });

  it("öffnet nach einem gescheiterten Öffnen beim nächsten Mal neu", async () => {
    frischeUmgebung();
    const datenbank = await import("./datenbank");
    vi.spyOn(indexedDB, "open").mockImplementationOnce(() => {
      throw new DOMException("gesperrt", "SecurityError");
    });
    await expect(datenbank.liesRoh()).rejects.toThrow("gesperrt");
    expect(await datenbank.liesRoh()).toBeUndefined();
  });

  it("wiederholt nur einmal: Bleibt der Fehler, kommt er beim Leser an", async () => {
    const { speicher } = await geladen();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(IDBDatabase.prototype, "transaction").mockImplementation(() => {
      throw new DOMException("zu", "InvalidStateError");
    });
    expect(await speicher.aendere(mitStrenge)).toBe(false);
    expect(speicher.speicherzustand().fehler?.art).toBe("speichern");
  });

  it("schließt nach einem Abbruch die alte Verbindung, statt sie offen liegen zu lassen", async () => {
    const { offen, datenbank, speicher } = await geladen();
    const geschlossen = vi.spyOn(IDBDatabase.prototype, "close");
    vi.spyOn(IDBDatabase.prototype, "transaction").mockImplementationOnce(() => {
      throw new DOMException("abgebrochen", "AbortError");
    });
    expect(await speicher.aendere(mitStrenge)).toBe(true);
    expect(offen).toHaveLength(2);
    expect(geschlossen).toHaveBeenCalledTimes(1);
    expect(((await datenbank.liesRoh()) as Nutzerdaten).einstellungen.strenge).toBe("streng");
  });
});
