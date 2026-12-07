/**
 * Tests der zugeklappten Profilkarten (Wunsch des Autors, 7.12.2026): Lesen des Merkers mit
 * kaputten Werten, Umschalten, Merken über ein Neuladen hinweg.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  eingeklapptAus,
  liesEingeklappt,
  MERKER_EINGEKLAPPT,
  schalteEingeklappt,
  umgeschaltet,
} from "./klappzustand";

/** Ersatz für localStorage in der Node-Umgebung der Tests. */
function ersatzspeicher(): Storage {
  const werte = new Map<string, string>();
  return {
    get length() {
      return werte.size;
    },
    clear: () => werte.clear(),
    getItem: (schluessel) => werte.get(schluessel) ?? null,
    key: (index) => [...werte.keys()][index] ?? null,
    removeItem: (schluessel) => void werte.delete(schluessel),
    setItem: (schluessel, wert) => void werte.set(schluessel, wert),
  };
}

beforeEach(() => vi.stubGlobal("window", { localStorage: ersatzspeicher() }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("eingeklapptAus", () => {
  it("liest eine Liste von Kennungen", () => {
    expect([...eingeklapptAus('["extras","wertung"]')]).toEqual(["extras", "wertung"]);
  });

  it("öffnet alles ohne Merker, bei kaputtem JSON und bei Fremdem", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(eingeklapptAus(null).size).toBe(0);
    expect(eingeklapptAus("{kaputt").size).toBe(0);
    expect(eingeklapptAus('{"extras":true}').size).toBe(0);
    expect([...eingeklapptAus('["extras",3,null]')]).toEqual(["extras"]);
  });
});

describe("umgeschaltet", () => {
  it("klappt zu und wieder auf, ohne die alte Menge zu ändern", () => {
    const leer: ReadonlySet<string> = new Set();
    const zu = umgeschaltet(leer, "extras");
    expect(zu.has("extras")).toBe(true);
    expect(leer.size).toBe(0);
    expect(umgeschaltet(zu, "extras").size).toBe(0);
  });
});

describe("schalteEingeklappt", () => {
  it("merkt sich die Wahl auf dem Gerät, je Karte getrennt", () => {
    expect(schalteEingeklappt("extras")).toBe(true);
    expect(schalteEingeklappt("wertung")).toBe(true);
    expect(window.localStorage.getItem("svga." + MERKER_EINGEKLAPPT)).toBe('["extras","wertung"]');
    expect(schalteEingeklappt("extras")).toBe(false);
    expect([...liesEingeklappt()]).toEqual(["wertung"]);
  });
});
