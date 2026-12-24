/** Tests zu teilladen.ts: genau ein zweiter Versuch, nur bei Ladefehlern, und alle Importe laufen darüber. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { istLadefehler, ladeTeil, ZWEITER_VERSUCH_MS } from "./teilladen";

const LADEFEHLER = new TypeError("Failed to fetch dynamically imported module: /assets/a.js");

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("istLadefehler", () => {
  it("kennt die Meldungen der Browser und lässt Programmfehler aus", () => {
    expect(istLadefehler(LADEFEHLER)).toBe(true);
    expect(istLadefehler(new TypeError("Importing a module script failed."))).toBe(true);
    expect(istLadefehler(new TypeError("error loading dynamically imported module: x"))).toBe(true);
    expect(istLadefehler(new Error("Unable to preload CSS for /assets/a.css"))).toBe(true);
    expect(istLadefehler(new TypeError("x is undefined"))).toBe(false);
    expect(istLadefehler("Failed to fetch dynamically imported module")).toBe(false);
  });
});

describe("ladeTeil", () => {
  it("holt den Teil nach einem Ladefehler einmal erneut", async () => {
    const lade = vi.fn().mockRejectedValueOnce(LADEFEHLER).mockResolvedValue("da");
    const teil = ladeTeil(lade);
    await vi.advanceTimersByTimeAsync(ZWEITER_VERSUCH_MS);
    await expect(teil).resolves.toBe("da");
    expect(lade).toHaveBeenCalledTimes(2);
  });

  it("gibt nach dem zweiten Ladefehler auf", async () => {
    const lade = vi.fn().mockRejectedValue(LADEFEHLER);
    const teil = expect(ladeTeil(lade)).rejects.toBe(LADEFEHLER);
    await vi.advanceTimersByTimeAsync(ZWEITER_VERSUCH_MS);
    await teil;
    expect(lade).toHaveBeenCalledTimes(2);
  });

  it("versucht einen Programmfehler nicht noch einmal", async () => {
    const lade = vi.fn().mockRejectedValue(new TypeError("x is undefined"));
    await expect(ladeTeil(lade)).rejects.toThrow("x is undefined");
    expect(lade).toHaveBeenCalledTimes(1);
  });
});

describe("Quelltext", () => {
  const DATEIEN = import.meta.glob<string>(["../**/*.{ts,tsx}", "!../**/*.{test,messung}.*"], {
    query: "?raw",
    import: "default",
    eager: true,
  });
  // Nur am Rechner des Autors, eigene Seite ohne Fehlerseite der App.
  const AUSNAHMEN = new Set(["../admin/Diagramm.tsx"]);

  it("jeder dynamische Import läuft über ladeTeil oder nachgeladen", () => {
    const funde = Object.entries(DATEIEN).flatMap(([datei, text]) => {
      if (AUSNAHMEN.has(datei)) return [];
      const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
      return [...code.matchAll(/(?<!: |typeof )\bimport\(/g)]
        .filter((m) => !/(ladeTeil|nachgeladen)\(\s*\(\) =>\s*$/.test(code.slice(0, m.index)))
        .map(() => datei);
    });
    expect(funde).toEqual([]);
  });
});
