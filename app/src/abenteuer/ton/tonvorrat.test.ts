/**
 * Tests zu tonvorrat.ts (Befund des Autors, 23.12.2026: Musik blieb weg, bis er die Karte wechselte):
 * Ein Fehlschlag beim Laden oder Dekodieren gilt nur kurz; eine fehlende Datei bleibt fehlend.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEKODIERFRIST_MS, Tonvorrat, WARTEN_MS, type Laden } from "./tonvorrat";

const PFADE = ["musik/riverton.m4a"];
const PUFFER = { length: 10, numberOfChannels: 2 };
let uhr = 0;

const dekodiert = () => vi.fn(async () => PUFFER as unknown as AudioBuffer);
const vorratMit = (lade: Laden, decodeAudioData = dekodiert()) =>
  new Tonvorrat({ decodeAudioData } as never, lade, () => uhr);

beforeEach(() => {
  uhr = 1000;
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Tonvorrat", () => {
  it("abgebrochenes Laden: der nächste Wunsch nach kurzer Zeit holt das Stück", async () => {
    let netz = false;
    const lade = vi.fn<Laden>(async () => {
      if (!netz) throw new Error("abgebrochen");
      return new ArrayBuffer(1);
    });
    const vorrat = vorratMit(lade);
    expect(await vorrat.hole("musik:riverton", PFADE)).toBeNull();
    netz = true;
    expect(await vorrat.hole("musik:riverton", PFADE)).toBeNull(); // noch in der Wartezeit
    uhr += WARTEN_MS;
    expect((await vorrat.hole("musik:riverton", PFADE))?.stamm).toBe("riverton");
    expect(vorrat.fehlt("musik:riverton")).toBe(false);
  });

  it("Dekodieren scheitert: gleich ein zweiter Versuch mit freiem Speicher", async () => {
    const decode = dekodiert();
    const vorrat = vorratMit(async () => new ArrayBuffer(1), decode);
    await vorrat.hole("musik:alt", ["musik/alt.m4a"]);
    expect(vorrat.belegt()).toBeGreaterThan(0);
    decode.mockImplementationOnce(async () => {
      throw new Error("Decoding failed");
    });
    expect(await vorrat.hole("musik:riverton", PFADE)).not.toBeNull();
    expect(decode).toHaveBeenCalledTimes(3);
  });

  it("Dekodieren bleibt hängen: nach der Frist gescheitert, danach geht es wieder", async () => {
    vi.useFakeTimers();
    const decode = dekodiert();
    decode.mockImplementationOnce(() => new Promise(() => undefined));
    const vorrat = vorratMit(async () => new ArrayBuffer(1), decode);
    const wunsch = vorrat.hole("musik:riverton", PFADE);
    await vi.advanceTimersByTimeAsync(DEKODIERFRIST_MS + 1);
    expect(await wunsch).not.toBeNull();
  });

  it("gibt es die Datei nicht, fragt er nicht immer wieder, erst nach dem Nachladen", async () => {
    const lade = vi.fn<Laden>(async () => null);
    const vorrat = vorratMit(lade);
    await vorrat.hole("musik:riverton", PFADE);
    uhr += 60_000;
    await vorrat.hole("musik:riverton", PFADE);
    expect(lade).toHaveBeenCalledTimes(1);
    expect(vorrat.fehlt("musik:riverton")).toBe(true);
    vorrat.vergissFehlende();
    await vorrat.hole("musik:riverton", PFADE);
    expect(lade).toHaveBeenCalledTimes(2);
  });
});
