// Typen zu skripte/kopiere-variantenengine.mjs, damit der Komponententest sie ohne any nutzt.

/** Stamm der Dateinamen der Variantenengine. */
export const STAMM: string;

/** Fassung beider Dateien (gekürzter SHA-256 über JS und WebAssembly). */
export function fassungVon(js: string, wasm: Uint8Array): string;

/** Die JS-Datei mit dem Namen ihrer WebAssembly-Datei. */
export function mitWasmName(js: string, wasmName: string): string;
