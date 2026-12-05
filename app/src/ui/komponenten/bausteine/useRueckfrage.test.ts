/** Prüft, wohin der Fokus beim Öffnen und Schließen einer Rückfrage geht (useRueckfrage.ts). */
import { describe, expect, it } from "vitest";
import { fokusNachWechsel } from "./useRueckfrage";

describe("fokusNachWechsel", () => {
  it("öffnen führt auf „Abbrechen“", () => {
    expect(fokusNachWechsel(null, "loeschen")).toEqual({ art: "abbrechen" });
  });
  it("schließen führt zurück an den Auslöser der eben geschlossenen Rückfrage", () => {
    expect(fokusNachWechsel("abhaken", null)).toEqual({ art: "ausloeser", kennung: "abhaken" });
  });
  it("Wechsel zur nächsten Rückfrage führt wieder auf „Abbrechen“", () => {
    expect(fokusNachWechsel("abhaken", "zuruecksetzen")).toEqual({ art: "abbrechen" });
  });
  it("ohne Wechsel bewegt sich nichts", () => {
    expect(fokusNachWechsel(null, null)).toBeNull();
    expect(fokusNachWechsel("loeschen", "loeschen")).toBeNull();
  });
});
