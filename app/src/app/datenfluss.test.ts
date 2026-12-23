/**
 * Maia laden, wenn der Server nicht mehr antwortet (Befund 23.12.2026): Nach 20 s ohne Daten endet
 * das Laden mit einem Fehler statt nie; was schon da ist, bleibt im Speicher.
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { STILLSTAND_MS } from "./datenfluss";
import { ladeMaia } from "./maiapaket";

const VERZEICHNIS = {
  version: "1",
  modelle: {
    blitz: { teile: ["b0", "b1"], bytes: 2, sha256: "" },
    rapid: { teile: ["r0"], bytes: 1, sha256: "" },
  },
};
const speicher = new Map<string, Response>();

beforeEach(() => {
  vi.useFakeTimers();
  speicher.clear();
  vi.stubGlobal("window", { location: { href: "http://localhost/app/" } });
  vi.stubGlobal("caches", {
    open: () =>
      Promise.resolve({
        match: (a: string) => Promise.resolve(speicher.get(a)),
        put: (a: string, r: Response) => Promise.resolve(void speicher.set(a, r)),
      }),
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("meldet einen hängenden Teil als Fehler und behält die fertigen", async () => {
  vi.stubGlobal("fetch", (a: string) => {
    if (a.endsWith("b1")) return new Promise<Response>(() => undefined);
    const inhalt = a.endsWith("maia.json") ? JSON.stringify(VERZEICHNIS) : "x";
    return Promise.resolve(new Response(inhalt));
  });
  const ergebnis = expect(ladeMaia(() => undefined)).rejects.toThrow(
    "b1: Der Server antwortet nicht",
  );
  await vi.advanceTimersByTimeAsync(STILLSTAND_MS + 1000);
  await ergebnis;
  expect([...speicher.keys()].map((a) => a.split("/").pop())).toEqual(["b0"]);
});
