/**
 * Tests für buehnensperre.ts: „Weiter“ wird je Zeile genau einmal frei, wenn alles fertig ist
 * (Vorbehalt des Verifizierers teil22: Flackern beim Einsteigen).
 */
import { describe, expect, it, vi } from "vitest";
import { Buehnensperre, WEG_HOECHSTENS_MS } from "./buehnensperre";

/** Sperre, die jeden Wechsel mitschreibt. */
function mitProtokoll() {
  const wechsel: boolean[] = [];
  return { wechsel, sperre: new Buehnensperre((g) => wechsel.push(g)) };
}

describe("Sperre von „Weiter“", () => {
  it("Ironwood: Mamas Weg endet vor der Ankunft des Busses, frei erst danach und genau einmal", () => {
    const { wechsel, sperre } = mitProtokoll();
    const weg = sperre.beginne();
    const ankunft = sperre.beginne();
    weg();
    expect(wechsel).toEqual([true]); // vorher: hier schon frei
    ankunft();
    expect(wechsel).toEqual([true, false]);
  });

  it("die Ankunft der Zeile davor gibt das laufende Einsteigen nicht frei", () => {
    const { wechsel, sperre } = mitProtokoll();
    const ankunft = sperre.beginne();
    const einsteigen = sperre.beginne();
    ankunft();
    ankunft(); // ein zweites Ende zählt nicht
    expect(wechsel).toEqual([true]);
    einsteigen();
    expect(wechsel).toEqual([true, false]);
  });

  it("das Dialogende leert sie; ein altes Ende stört das nächste Gespräch nicht", () => {
    const { wechsel, sperre } = mitProtokoll();
    const alt = sperre.beginne();
    sperre.leere();
    const neu = sperre.beginne();
    alt();
    expect(wechsel).toEqual([true, false, true]);
    neu();
    expect(wechsel).toEqual([true, false, true, false]);
  });

  it("ein Weg, der nie endet, gibt „Weiter“ nach der Obergrenze frei (N78)", () => {
    vi.useFakeTimers();
    const warnung = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { wechsel, sperre } = mitProtokoll();
    sperre.beginne(WEG_HOECHSTENS_MS);
    const kurz = sperre.beginne(WEG_HOECHSTENS_MS);
    kurz();
    vi.advanceTimersByTime(WEG_HOECHSTENS_MS - 1);
    expect(wechsel).toEqual([true]);
    vi.advanceTimersByTime(1);
    expect(wechsel).toEqual([true, false]);
    expect(warnung).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
    warnung.mockRestore();
  });
});
