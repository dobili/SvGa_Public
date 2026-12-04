// Legt die Variantenengine (Fairy-Stockfish einkernig) mit ihrer Fassung im Dateinamen ab.
//
// Warum: Der Service Worker hält die Engine nach dem ersten Abruf vor (src/sw/variantenengine.ts).
// Trugen JS und WebAssembly feste Namen, konnte nach einem Update die alte JS-Datei aus dem
// Speicher mit der neuen WebAssembly-Datei vom Server zusammenkommen (oder umgekehrt), und die
// Engine startete nicht (Auftrag 4.12.2026). Jetzt tragen beide denselben Inhaltshash beider
// Dateien im Namen, und die JS-Datei lädt genau ihre WebAssembly-Datei; eine neue Fassung hat
// neue Namen, die alte räumt der Service Worker weg.
// Quelle: app/engine-quelle/fairy-stockfish-einkernig.{js,wasm} (werkzeuge/fairy_einkernig/bauen.sh).
// Ziel: public/engine-varianten/fairy-stockfish-einkernig-<fassung>.{js,wasm} und
// src/daten/generiert/fairyfassung.ts mit den Namen (beides in .gitignore, bei jedem Bau neu).
// Aufruf: node skripte/kopiere-variantenengine.mjs (Teil von „npm run vorbereiten“).
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const QUELLE = fileURLToPath(new URL("../engine-quelle/", import.meta.url));
const ZIEL = fileURLToPath(new URL("../public/engine-varianten/", import.meta.url));
const GENERIERT = fileURLToPath(new URL("../src/daten/generiert/fairyfassung.ts", import.meta.url));

/** Stamm der Dateinamen (so heißen die Dateien in der Quelle). */
export const STAMM = "fairy-stockfish-einkernig";
/** Länge der Fassung (Hexziffern des SHA-256), wie ein Git-Kurzhash. */
const FASSUNG_LAENGE = 12;

/**
 * Die Fassung beider Dateien: SHA-256 über JS und WebAssembly zusammen, gekürzt.
 * Ändert sich eine der beiden, ändern sich beide Namen; so passen sie immer zusammen.
 */
export function fassungVon(js, wasm) {
  return createHash("sha256")
    .update(js)
    .update("\0")
    .update(wasm)
    .digest("hex")
    .slice(0, FASSUNG_LAENGE);
}

/**
 * Die JS-Datei mit dem Namen ihrer WebAssembly-Datei: Die Worker-Hülle (worker-ende.js) nennt
 * „fairy-stockfish-einkernig.wasm“ genau einmal; der Name wird durch den mit Fassung ersetzt.
 * Sonderfall: Kommt der Name nicht genau einmal vor (anderer Bau), bricht das Skript ab.
 */
export function mitWasmName(js, wasmName) {
  const alt = `"${STAMM}.wasm"`;
  const teile = js.split(alt);
  if (teile.length !== 2) {
    throw new Error(`${STAMM}.js nennt ${alt} ${teile.length - 1}-mal statt einmal`);
  }
  return teile.join(`"${wasmName}"`);
}

/** Inhalt von src/daten/generiert/fairyfassung.ts. */
function generiert(fassung) {
  return `// ERZEUGTE DATEI – nicht von Hand bearbeiten (app/skripte/kopiere-variantenengine.mjs).
// Namen der Variantenengine mit ihrer Fassung (Inhaltshash von JS und WebAssembly).

/** Fassung der Variantenengine (gekürzter SHA-256 beider Dateien). */
export const FAIRY_FASSUNG = "${fassung}";
/** Die Worker-Datei unter engine-varianten/. */
export const FAIRY_JS = "${STAMM}-${fassung}.js";
/** Die WebAssembly-Datei unter engine-varianten/ (die Worker-Datei lädt genau diese). */
export const FAIRY_WASM = "${STAMM}-${fassung}.wasm";
`;
}

async function main() {
  const js = await readFile(join(QUELLE, `${STAMM}.js`), "utf8");
  const wasm = await readFile(join(QUELLE, `${STAMM}.wasm`));
  const fassung = fassungVon(js, wasm);
  await mkdir(ZIEL, { recursive: true });
  // Ältere Fassungen aus früheren Läufen entfernen, damit nur eine ausgeliefert wird.
  for (const name of await readdir(ZIEL)) {
    if (name.startsWith(`${STAMM}-`)) await rm(join(ZIEL, name));
  }
  await writeFile(
    join(ZIEL, `${STAMM}-${fassung}.js`),
    mitWasmName(js, `${STAMM}-${fassung}.wasm`),
  );
  await writeFile(join(ZIEL, `${STAMM}-${fassung}.wasm`), wasm);
  await mkdir(join(GENERIERT, ".."), { recursive: true });
  await writeFile(GENERIERT, generiert(fassung));
  console.log(`Variantenengine als Fassung ${fassung} nach public/engine-varianten/ gelegt.`);
}

// Nur als Skript ausführen, nicht beim Import im Test.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((fehler) => {
    console.error("Variantenengine konnte nicht abgelegt werden:", fehler);
    process.exit(1);
  });
}
