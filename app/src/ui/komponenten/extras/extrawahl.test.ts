/**
 * Tests der Wahl je Art (extrawahl.ts) für die Arten seit 4.12.2026: Hintergrund, Anstecker und
 * Porträt. Umstellung bestehender Wahl: Wer bisher nur Konfettifarben gewählt hatte, sieht ohne
 * neuen Merker weiter Konfetti in diesen Farben (Hintergrund „konfetti“), nichts geht verloren.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { liesMerker, schreibeMerker } from "../../../app/merker";
import { STANDARD_EINSTELLUNGEN } from "../../../speicher/format";
import { extrawahl, HINTERGRUND_KONFETTI, MERKER_HINTERGRUND, MERKER_PORTRAET } from "./extrawahl";

/** Ersatz für den Gerätespeicher in der Node-Umgebung der Tests. */
function ersatzspeicher(): Pick<Storage, "getItem" | "setItem" | "removeItem"> {
  const werte = new Map<string, string>();
  return {
    getItem: (schluessel) => werte.get(schluessel) ?? null,
    setItem: (schluessel, wert) => void werte.set(schluessel, wert),
    removeItem: (schluessel) => void werte.delete(schluessel),
  };
}

beforeEach(() => vi.stubGlobal("window", { localStorage: ersatzspeicher() }));
afterEach(() => vi.unstubAllGlobals());

describe("Wahl der neuen Arten", () => {
  it("ohne Merker: Hintergrund Konfetti, kein Anstecker, Grundporträt", () => {
    expect(extrawahl("hintergrund")?.lies(STANDARD_EINSTELLUNGEN)).toBe(HINTERGRUND_KONFETTI);
    expect(extrawahl("anstecker")?.lies(STANDARD_EINSTELLUNGEN)).toBe("ohne");
    expect(extrawahl("portraet")?.lies(STANDARD_EINSTELLUNGEN)).toBe("ohne");
  });

  it("bisherige Konfettifarben bleiben gewählt und färben den Hintergrund Konfetti", () => {
    schreibeMerker("konfettifarben", "bunt");
    expect(extrawahl("konfetti")?.lies(STANDARD_EINSTELLUNGEN)).toBe("bunt");
    expect(extrawahl("hintergrund")?.lies(STANDARD_EINSTELLUNGEN)).toBe(HINTERGRUND_KONFETTI);
  });

  it("wählen schreibt nur die Kennung in den Merker", () => {
    extrawahl("hintergrund")?.waehle("sternenhimmel");
    extrawahl("portraet")?.waehle("ambrose");
    expect(liesMerker(MERKER_HINTERGRUND)).toBe("sternenhimmel");
    expect(liesMerker(MERKER_PORTRAET)).toBe("ambrose");
  });

  it("Hintergrund hat Konfetti und Schlicht als immer freie Werte", () => {
    expect(extrawahl("hintergrund")?.grundwerte).toEqual(["konfetti", "schlicht"]);
  });
});
