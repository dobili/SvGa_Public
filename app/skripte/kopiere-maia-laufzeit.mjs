// Kopiert die WebAssembly-Laufzeit von onnxruntime-web nach public/maia/ort/ (Maia-Zusatzpaket).
//
// Warum: Die Laufzeit (MIT-Lizenz) rechnet das Netz Maia-2 im Browser (src/engine/maia-web.ts).
// Sie ist 11 MB groß und gehört zum Zusatzpaket, das der Leser auf Wunsch lädt (0.2.143); sie wird
// deshalb nicht ins Repository gelegt und nicht vorab geladen (vite.config.ts, globIgnores), sondern
// bei jedem Build aus dem npm-Paket kopiert. Nur die Fassung ohne WebGPU (einfacher, überall da).
// Seit dem Prüfbericht PWA (4.12.2026) trägt die WebAssembly die Version von onnxruntime-web im
// Namen, etwa „ort-wasm-simd-threaded-1.20.1.wasm“, und src/daten/generiert/maialaufzeit.ts nennt
// diesen Namen (beides in .gitignore, bei jedem Bau neu). Grund: Der JS-Teil von onnxruntime
// steckt im Bündel der App, die WebAssembly im Speicher „maia-1“ des Geräts. Mit festem Namen
// blieb nach einem Wechsel der Version die alte WebAssembly liegen und passte nicht mehr zum Code.
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const QUELLE = resolve(HIER, "../node_modules/onnxruntime-web");
const ZIEL = resolve(HIER, "../public/maia/ort");
const GENERIERT = resolve(HIER, "../src/daten/generiert/maialaufzeit.ts");

/** Namensstamm der Laufzeit (wie in onnxruntime-web/dist). */
export const STAMM = "ort-wasm-simd-threaded";

/** Name der WebAssembly mit Version, etwa „ort-wasm-simd-threaded-1.20.1.wasm“. */
export function laufzeitname(version) {
  return `${STAMM}-${version}.wasm`;
}

/** Inhalt von src/daten/generiert/maialaufzeit.ts. */
function generiert(version) {
  return `// ERZEUGTE DATEI – nicht von Hand bearbeiten (app/skripte/kopiere-maia-laufzeit.mjs).
// Name der WebAssembly-Laufzeit von onnxruntime-web mit ihrer Version (Maia-Zusatzpaket).

/** Version von onnxruntime-web, aus der die Laufzeit stammt. */
export const ORT_VERSION = "${version}";
/** Die Laufzeit relativ zu maia/ (app/maiapaket.ts). */
export const MAIA_LAUFZEIT = "ort/${laufzeitname(version)}";
`;
}

/** Entfernt Laufzeiten anderer Versionen aus public/maia/ort/. */
async function raeumeAuf(behalten) {
  for (const name of await readdir(ZIEL)) {
    if (name.startsWith(STAMM) && name.endsWith(".wasm") && name !== behalten) {
      await rm(join(ZIEL, name));
    }
  }
}

async function main() {
  const { version } = JSON.parse(await readFile(join(QUELLE, "package.json"), "utf8"));
  await mkdir(ZIEL, { recursive: true });
  await mkdir(dirname(GENERIERT), { recursive: true });
  // Lizenz MIT, Microsoft; Nachweis in docs/LIZENZEN.md. Der Lader (.mjs) liegt dabei, die App
  // nutzt aber den im Bündel (engine/maiaWorker.ts übergibt die WebAssembly selbst).
  await copyFile(join(QUELLE, `dist/${STAMM}.wasm`), join(ZIEL, laufzeitname(version)));
  await copyFile(join(QUELLE, `dist/${STAMM}.mjs`), join(ZIEL, `${STAMM}.mjs`));
  await raeumeAuf(laufzeitname(version));
  await writeFile(GENERIERT, generiert(version));
  console.log(`Maia-Laufzeit ${version} nach public/maia/ort/ kopiert.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((fehler) => {
    console.error("Maia-Laufzeit konnte nicht kopiert werden:", fehler);
    process.exit(1);
  });
}
