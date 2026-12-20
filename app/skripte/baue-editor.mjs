// Baut den Karteneditor für das Dashboard nach dist/admin/karten/ (Wunsch des Autors, 20.12.2026).
//
// Warum: Der Editor (werkzeuge/karteneditor/) lief bisher nur als privates Paket per Doppelklick
// (pipeline/abenteuer/editorpaket.py nach PRIVAT/editor, Download als ZIP). Im Dashboard
// (schach-von-grund-auf.com/admin/karten/) soll er immer mit den Daten des aktuellen Pakets laufen.
// Deshalb baut ihn jeder Bau, der das private Repository hat (Cloudflare, main und beta, mit
// GRAFIK_TOKEN; skripte/hole-privatgrafik.mjs holt dieselben Ordner, die der Editor liest).
// Sicherheit: Die Daten enthalten gekaufte Grafik, auch solche, die nicht im Spiel liegt. Sie
// liegen nur unter admin/karten/; diesen Pfad schickt Cloudflare zuerst durch den Worker
// (run_worker_first „/admin/*“ in wrangler.jsonc), der ohne Access-Zeichen 403 antwortet. Der
// Service Worker der App lädt admin/** nie (vite.config.ts, globIgnores).
// Ohne privates Repository (GitHub Actions, Helferzweige) oder ohne Python schreibt das Skript
// eine kleine Seite „Editordaten fehlen in diesem Bau“ und lässt den Bau weiterlaufen.
// Scheitert dagegen der Bau des Editors selbst (editorpaket.py) oder ist ein Teil zu groß für
// Cloudflare (25 MiB je Datei), bricht der Bau ab (Wunsch des Hauptchats 20.12.2026: im Bau
// sichtbar, nicht erst im Reiter). Wie beim fehlenden GRAFIK_TOKEN bleibt dann die alte Fassung
// online, und das Protokoll nennt den Grund; eine zu große Datei würde Cloudflare ohnehin ablehnen.
// Aufruf: Teil von `npm run build` nach `vite build` (vite leert dist/ vorher).
// Umgebung: ABENTEUER_PRIVAT (Ordner spiel/ eines Checkouts, wie beim Paketbau),
// EDITOR_BAUEN=0 schaltet den Schritt ab, PYTHON (Vorgabe python3).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const HAUPT = resolve(HIER, "../..");
const ZIEL = resolve(HIER, "../dist/admin/karten");
const PYTHON = process.env.PYTHON ?? "python3";
/** Was editorpaket.py braucht (nur Pillow und numpy, siehe pipeline/requirements.txt). */
const PAKETE = ["pillow", "numpy"];
/** Länger darf der Schritt nicht dauern (ms); gemessen 23 s für alle Karten. */
const FRIST_MS = 10 * 60 * 1000;

/** Größte Datei, die Cloudflare ausliefert (25 MiB), mit etwas Abstand. */
export const GROESSTE_DATEI = 24 * 1024 * 1024;

/**
 * Prüft einen gebauten Editor: Datenteile vorhanden, jede Datei unter GROESSTE_DATEI.
 * Ausgabe: Liste der Befunde (leer = in Ordnung). Beispiel: daten-1.js mit 30 MB → ein Befund.
 */
export async function pruefeEditor(ordner) {
  const befunde = [];
  const namen = await readdir(ordner, { recursive: true });
  if (!namen.includes("daten-1.js")) befunde.push("daten-1.js fehlt (Daten nicht geteilt)");
  for (const name of namen) {
    const info = await stat(join(ordner, name));
    if (info.isFile() && info.size > GROESSTE_DATEI) {
      befunde.push(`${name} ist ${(info.size / 1e6).toFixed(1)} MB (höchstens 24 MiB)`);
    }
  }
  return befunde;
}

/** Wurzel des privaten Repositorys wie in baue-abenteuerpaket.mjs (PRIVAT_WURZEL), sonst null. */
function privatWurzel() {
  const kandidaten = [
    process.env.ABENTEUER_PRIVAT ? resolve(process.env.ABENTEUER_PRIVAT, "..") : "",
    resolve(HIER, "../inhalte-privat/quelle"),
  ];
  return kandidaten.find((ordner) => ordner && existsSync(join(ordner, "spiel"))) ?? null;
}

/** Führt einen Befehl im Hauptordner aus; Ausgabe: true bei Erfolg. */
function fuehreAus(befehl, argumente) {
  const ergebnis = spawnSync(befehl, argumente, {
    cwd: HAUPT,
    stdio: "inherit",
    timeout: FRIST_MS,
  });
  return ergebnis.status === 0;
}

/** Sind Pillow und numpy da? Sonst einmal nachinstallieren (Cloudflare-Bau). */
function sorgeFuerPython() {
  const pruefe = () => fuehreAus(PYTHON, ["-c", "import PIL, numpy"]);
  if (pruefe()) return true;
  console.log("Karteneditor: installiere Pillow und numpy …");
  fuehreAus(PYTHON, ["-m", "pip", "install", "--quiet", "--user", ...PAKETE]);
  return pruefe();
}

/** Ersatzseite, wenn dieser Bau keinen Editor hat (Grund steht darauf). */
async function ersatzseite(grund) {
  await rm(ZIEL, { recursive: true, force: true });
  await mkdir(ZIEL, { recursive: true });
  const seite =
    '<!doctype html><html lang="de"><meta charset="utf-8"><title>Karteneditor</title>' +
    `<body><h1>Editordaten fehlen in diesem Bau</h1><p>${grund}</p></body></html>\n`;
  await writeFile(join(ZIEL, "index.html"), seite, "utf8");
  console.log(`Karteneditor: nicht gebaut (${grund}).`);
}

async function main() {
  if (process.env.EDITOR_BAUEN === "0") return ersatzseite("abgeschaltet mit EDITOR_BAUEN=0");
  const privat = privatWurzel();
  if (!privat) return ersatzseite("ohne privates Repository");
  if (!sorgeFuerPython()) return ersatzseite("Python mit Pillow und numpy fehlt");
  // Nie Reste eines früheren Baus (etwa Teile, die es nicht mehr gibt).
  await rm(ZIEL, { recursive: true, force: true });
  const ok = fuehreAus(PYTHON, ["-m", "pipeline.abenteuer.editorpaket", privat, ZIEL, "--teile"]);
  if (!ok) throw new Error("editorpaket.py ist gescheitert (Protokoll oben)");
  const befunde = await pruefeEditor(ZIEL);
  if (befunde.length) throw new Error(befunde.join("; "));
  // Verlauf je Karte (Stufe 3): frühere Stände aus Git; ohne Geschichte (flacher Klon) weniger
  // oder keine, der Editor zeigt dann „kein Verlauf“. Kein Grund, den Bau abzubrechen.
  if (!fuehreAus(PYTHON, ["-m", "pipeline.abenteuer.editorverlauf", join(ZIEL, "verlauf")]))
    console.warn("Karteneditor: Verlauf nicht gebaut (Protokoll oben)");
  console.log(`Karteneditor: gebaut nach ${ZIEL}.`);
}

// Nur als Skript ausführen, nicht beim Import im Test (baue-editor.test.ts).
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((fehler) => {
    console.error("Karteneditor: Bau gescheitert:", fehler.message);
    process.exit(1);
  });
}
