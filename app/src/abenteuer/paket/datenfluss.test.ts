/**
 * Abrufe ohne Stillstand (Befund 23.12.2026): Zeitlimit nur ohne Datenfluss, Versuche mit
 * steigenden Pausen, spätere Versuche im Hintergrund.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STILLSTAND_MS } from "../../app/datenfluss";
import { ladePaketinhalt, mitVersuchen } from "./datenfluss";
import { versucheSpaeter } from "./nachversuch";

const NIE = () => new Promise<Response>(() => undefined);
const hole = (pfad: string) => ladePaketinhalt(pfad, pfad, "fehler.paket.laden");
const status = (code: number) => () => Promise.resolve(new Response("x", { status: code }));

/** Eine Antwort, die alle `ms` ein Byte schickt, insgesamt `anzahl`. */
function tropfend(ms: number, anzahl: number): Response {
  let n = 0;
  return new Response(
    new ReadableStream<Uint8Array>({
      async pull(strom) {
        await new Promise((fertig) => setTimeout(fertig, ms));
        if (n++ < anzahl) strom.enqueue(new Uint8Array([1]));
        else strom.close();
      },
    }),
  );
}

let online = true;

beforeEach(() => {
  vi.useFakeTimers();
  online = true;
  vi.stubGlobal("navigator", {
    get onLine() {
      return online;
    },
  });
  vi.stubGlobal("window", new EventTarget());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Zeitlimit nur ohne Datenfluss", () => {
  it("bricht einen Abruf ohne Antwort nach 20 s ab und gibt die Verbindung frei", async () => {
    const abruf = vi.fn((_: string, o: RequestInit) => (void o, NIE()));
    vi.stubGlobal("fetch", abruf);
    const ergebnis = expect(hole("a")).rejects.toThrow("fehler.paket.stillstand");
    await vi.advanceTimersByTimeAsync(STILLSTAND_MS);
    await ergebnis;
    expect(abruf.mock.calls[0]?.[1].signal?.aborted).toBe(true);
  });

  it("lässt ein langsames Netz laden, auch länger als 20 s", async () => {
    vi.stubGlobal("fetch", () => Promise.resolve(tropfend(15_000, 4)));
    const abruf = hole("a");
    await vi.advanceTimersByTimeAsync(80_000);
    expect((await abruf).blob.size).toBe(4);
  });

  it("wartet, solange eine andere Datei noch Daten bekommt", async () => {
    vi.stubGlobal("fetch", (pfad: string) =>
      pfad === "a" ? NIE() : Promise.resolve(tropfend(10_000, 5)),
    );
    let gescheitert = false;
    const haengt = hole("a").catch(() => (gescheitert = true));
    const andere = hole("b");
    await vi.advanceTimersByTimeAsync(50_000);
    expect(gescheitert).toBe(false);
    await vi.advanceTimersByTimeAsync(40_000);
    await andere;
    await haengt;
    expect(gescheitert).toBe(true);
  });
});

describe("Versuche einer nötigen Datei", () => {
  const lade = (abruf: () => Promise<Response>) => {
    const spion = vi.fn(abruf);
    vi.stubGlobal("fetch", spion);
    let summe = 0;
    const lauf = mitVersuchen(
      async (weiter) => void (await ladePaketinhalt("a", "a", "fehler.paket.laden", weiter)),
      (bytes) => (summe += bytes),
    );
    return { spion, lauf, summe: () => summe };
  };

  it("gelingt im dritten Versuch und zählt die Bytes nur einmal", async () => {
    let n = 0;
    const { spion, lauf, summe } = lade(() => {
      if (++n === 3) return Promise.resolve(new Response("abc"));
      let gesendet = false;
      const abbrechend = new ReadableStream<Uint8Array>({
        pull(strom) {
          if (gesendet) strom.error(new TypeError("weg"));
          else strom.enqueue(new Uint8Array([1, 2]));
          gesendet = true;
        },
      });
      return Promise.resolve(new Response(abbrechend));
    });
    await vi.advanceTimersByTimeAsync(4000);
    await lauf;
    expect(spion).toHaveBeenCalledTimes(3);
    expect(summe()).toBe(3);
  });

  it("gibt nach drei Versuchen auf, bei 404 und ohne Netz nach dem ersten", async () => {
    const drei = lade(status(503));
    const ergebnis = expect(drei.lauf).rejects.toThrow("503");
    await vi.advanceTimersByTimeAsync(4000);
    await ergebnis;
    expect(drei.spion).toHaveBeenCalledTimes(3);
    const fehlt = lade(status(404));
    await expect(fehlt.lauf).rejects.toThrow("404");
    expect(fehlt.spion).toHaveBeenCalledTimes(1);
    online = false;
    const ohne = lade(() => Promise.reject(new TypeError("Failed to fetch")));
    await expect(ohne.lauf).rejects.toThrow("Failed to fetch");
    expect(ohne.spion).toHaveBeenCalledTimes(1);
  });
});

describe("Spätere Versuche im Hintergrund", () => {
  it("nach 30 s, 2 min, dann alle 5 min, bis alles da ist", async () => {
    const zeiten: number[] = [];
    const beginn = Date.now();
    void versucheSpaeter(() => {
      zeiten.push((Date.now() - beginn) / 1000);
      return Promise.resolve(zeiten.length === 4);
    }, new AbortController().signal);
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(zeiten).toEqual([30, 150, 450, 750]);
  });

  it("ohne Netz keiner; mit dem Netz gleich; nach dem Abbruch keiner", async () => {
    const versuch = vi.fn(() => Promise.resolve(false));
    const ende = new AbortController();
    online = false;
    void versucheSpaeter(versuch, ende.signal);
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(versuch).not.toHaveBeenCalled();
    online = true;
    window.dispatchEvent(new Event("online"));
    await vi.advanceTimersByTimeAsync(0);
    expect(versuch).toHaveBeenCalledTimes(1);
    ende.abort();
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(versuch).toHaveBeenCalledTimes(1);
  });
});
