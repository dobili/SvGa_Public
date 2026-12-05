/**
 * Tests der Maia-Laufzeit im Zusatzpaket (app/maiapaket.ts, skripte/kopiere-maia-laufzeit.mjs).
 *
 * Anlass: Prüfbericht PWA (4.12.2026). Die WebAssembly von onnxruntime lag unter festem Namen im
 * Speicher „maia-1“ und wurde nie erneuert; ihr JS-Teil kommt aber mit jedem App-Update aus dem
 * Bündel. Seitdem trägt sie die Version im Namen, und alte Fassungen werden weggeräumt.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { laufzeitname } from "../../skripte/kopiere-maia-laufzeit.mjs";
import { MAIA_LAUFZEIT, ORT_VERSION } from "../daten/generiert/maialaufzeit";
import { veralteteLaufzeiten } from "./maiapaket";

const BASIS = "https://beispiel.de/maia/";

describe("Maia-Laufzeit", () => {
  it("trägt die Version von onnxruntime-web im Namen", () => {
    const paket = JSON.parse(
      readFileSync(
        new URL("../../node_modules/onnxruntime-web/package.json", import.meta.url),
        "utf8",
      ),
    ) as { version: string };
    expect(ORT_VERSION).toBe(paket.version);
    expect(MAIA_LAUFZEIT).toBe(`ort/${laufzeitname(paket.version)}`);
  });

  it("räumt Laufzeiten anderer Versionen weg, aber keine Netzteile", () => {
    const aktuell = `${BASIS}ort/ort-wasm-simd-threaded-1.21.0.wasm`;
    const gespeichert = [
      `${BASIS}maia.json`,
      `${BASIS}maia2-blitz-fp16.onnx.teil0`,
      `${BASIS}ort/ort-wasm-simd-threaded.wasm`,
      `${BASIS}ort/ort-wasm-simd-threaded-1.20.1.wasm`,
      aktuell,
    ];
    expect(veralteteLaufzeiten(gespeichert, aktuell)).toEqual([
      `${BASIS}ort/ort-wasm-simd-threaded.wasm`,
      `${BASIS}ort/ort-wasm-simd-threaded-1.20.1.wasm`,
    ]);
  });
});
