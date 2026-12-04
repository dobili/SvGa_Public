/**
 * Tests der Variantenengine im Service Worker (sw/variantenfassungen.ts) und ihrer Ablage mit Fassung
 * im Namen (skripte/kopiere-variantenengine.mjs, Auftrag 4.12.2026): JS und WebAssembly passen
 * immer zusammen, ältere Fassungen werden erkannt.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fassungVon, mitWasmName, STAMM } from "../../skripte/kopiere-variantenengine.mjs";
import { FAIRY_FASSUNG, FAIRY_JS, FAIRY_WASM } from "../daten/generiert/fairyfassung";
import { FAIRY_DATEIEN } from "../engine/fairyEngine";
import {
  aeltereFassungen,
  alteFfishEintraege,
  engineInGebrauch,
  fehlendeEnginedateien,
  fremdeEnginefassungen,
  istVariantenengine,
} from "./variantenfassungen";

const BASIS = "https://beispiel.de/engine-varianten/";
const QUELLE = new URL("../../engine-quelle/", import.meta.url);
const ZIEL = new URL("../../public/engine-varianten/", import.meta.url);

describe("Fassung der Variantenengine", () => {
  it("hängt an JS und WebAssembly zusammen", () => {
    const wasm = new Uint8Array([1, 2, 3]);
    const a = fassungVon("js", wasm);
    expect(a).toMatch(/^[0-9a-f]{12}$/);
    expect(fassungVon("js2", wasm)).not.toBe(a);
    expect(fassungVon("js", new Uint8Array([1, 2, 4]))).not.toBe(a);
  });

  it("lässt die JS-Datei genau ihre WebAssembly-Datei laden", () => {
    const js = `x("${STAMM}.wasm")`;
    expect(mitWasmName(js, `${STAMM}-abc.wasm`)).toBe(`x("${STAMM}-abc.wasm")`);
    expect(() => mitWasmName("ohne", "y.wasm")).toThrow(/0-mal/);
  });

  it("liefert die abgelegten Dateien unter den Namen, die die App lädt", () => {
    const js = readFileSync(new URL(`${STAMM}.js`, QUELLE), "utf8");
    const wasm = readFileSync(new URL(`${STAMM}.wasm`, QUELLE));
    expect(FAIRY_FASSUNG).toBe(fassungVon(js, wasm));
    expect(FAIRY_DATEIEN).toEqual([
      `engine-varianten/${FAIRY_JS}`,
      `engine-varianten/${FAIRY_WASM}`,
    ]);
    expect(readFileSync(new URL(FAIRY_JS, ZIEL), "utf8")).toContain(`"${FAIRY_WASM}"`);
    expect(readFileSync(new URL(FAIRY_WASM, ZIEL)).equals(wasm)).toBe(true);
  });
});

describe("Speicher des Service Workers", () => {
  const gespeichert = [
    `${BASIS}${STAMM}.js`,
    `${BASIS}${STAMM}.wasm`,
    `${BASIS}${STAMM}-0123456789ab.wasm`,
    `${BASIS}LIZENZ-fairy-stockfish.txt`,
    "https://beispiel.de/assets/ffish-Alt12345.wasm",
    "https://beispiel.de/assets/ffish-Alt12345.js",
  ];

  it("erkennt die Engine; ffish gehört seit 4.12.2026 zum Paket des Abenteuers", () => {
    expect(istVariantenengine(`/engine-varianten/${FAIRY_JS}`)).toBe(true);
    expect(istVariantenengine("/assets/ffish-code-Db2b2Aks.js")).toBe(false);
    expect(istVariantenengine("/assets/app-x.js")).toBe(false);
  });

  it("räumt beim Ablegen ältere Fassungen derselben Datei weg", () => {
    const neu = `${BASIS}${STAMM}-cfce1b013361.wasm`;
    expect(aeltereFassungen([...gespeichert, neu], neu)).toEqual([
      `${BASIS}${STAMM}.wasm`,
      `${BASIS}${STAMM}-0123456789ab.wasm`,
    ]);
    // Prüfbericht PWA (4.12.2026): Zwei verschiedene Bausteine von ffish löschten sich gegenseitig.
    const ffish = "https://beispiel.de/assets/ffish-Neu67890.js";
    expect(aeltereFassungen(gespeichert, ffish)).toEqual([]);
    expect(aeltereFassungen(gespeichert, `${BASIS}AUTOREN-fairy-stockfish.txt`)).toEqual([]);
  });

  it("räumt beim Aktivieren alle Engine-Dateien anderer Fassungen weg", () => {
    const aktuell = [`${BASIS}${FAIRY_JS}`, `${BASIS}${FAIRY_WASM}`];
    expect(fremdeEnginefassungen([...gespeichert, ...aktuell])).toEqual([
      `${BASIS}${STAMM}.js`,
      `${BASIS}${STAMM}.wasm`,
      `${BASIS}${STAMM}-0123456789ab.wasm`,
    ]);
  });

  it("räumt alte ffish-Einträge aus der Zeit im Speicher der Engine weg", () => {
    expect(alteFfishEintraege(gespeichert)).toEqual([
      "https://beispiel.de/assets/ffish-Alt12345.wasm",
      "https://beispiel.de/assets/ffish-Alt12345.js",
    ]);
  });

  it("erkennt nach einem Update, was von der neuen Fassung fehlt", () => {
    const alt = [`${BASIS}${STAMM}-0123456789ab.js`, `${BASIS}${STAMM}-0123456789ab.wasm`];
    expect(engineInGebrauch(alt)).toBe(true);
    expect(engineInGebrauch([`${BASIS}LIZENZ-fairy-stockfish.txt`])).toBe(false);
    expect(fehlendeEnginedateien(alt)).toEqual([
      `/engine-varianten/${FAIRY_JS}`,
      `/engine-varianten/${FAIRY_WASM}`,
    ]);
    expect(fehlendeEnginedateien([...alt, `${BASIS}${FAIRY_JS}`, `${BASIS}${FAIRY_WASM}`])).toEqual(
      [],
    );
  });
});
