/**
 * Holt die gekaufte Grafik des Schach-Abenteuers aus dem privaten Repository (Entscheidung G1).
 *
 * Warum: Die LimeZu-Lizenz verbietet die Weitergabe der Dateien, deshalb liegen sie nicht im
 * öffentlichen Repository, sondern in `dobili/schach-abenteuer-inhalte`. Der Bau bei Cloudflare
 * holt sie mit einem nur lesenden Zugangsschlüssel (Umgebungsvariable GRAFIK_TOKEN, vom Autor im
 * Dashboard von Cloudflare eingetragen, nie im Repository) nach `app/inhalte-privat/quelle/`.
 * Ohne Schlüssel oder schon vorhandenen Ordner passiert nichts: Der Paketbau nimmt dann die
 * eigenen Platzhalter, die App baut wie bisher.
 * Ausnahme main und beta (main seit 20.11.2026, beta seit 8.12.2026): Beim Bau bei Cloudflare
 * (WORKERS_CI_BRANCH=main oder beta) bricht ein fehlender oder falscher Schlüssel den Bau ab.
 * Sonst ginge das Spiel still mit Platzhaltergrafik an echte Leser; so bleibt die alte Fassung
 * online, und das Protokoll von Cloudflare nennt den Grund.
 * Nur die Ordner, die der Paketbau liest (Schlussrunde 8.12.2026): Das private Repository ist auf
 * etwa 3,3 GB gewachsen (944 MB Rohbilder in ki-roh, Hörproben, Editor). Der volle Klon bei jedem
 * Bau kostete Minuten und Plattenplatz; seit dem 7.12.2026 brachen die meisten Bauten bei
 * Cloudflare ab. Jetzt holt der Bau ohne Dateiinhalte (`--filter=blob:none`) und checkt nur
 * ORDNER_FUER_DAS_PAKET aus (rund 650 MB). Kann Git das nicht, folgt der volle Klon wie bisher.
 * Aufruf: Teil von `npm run vorbereiten`, vor dem Paketbau.
 */
import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const ZIEL = resolve(HIER, "../inhalte-privat/quelle");
const REPOSITORY = "github.com/dobili/schach-abenteuer-inhalte";
/**
 * Baut Cloudflare gerade eine Fassung, die Menschen installieren (main oder beta)? Seit dem
 * 8.12.2026 auch beta: Die Vorschau „beta“ baute ohne gültiges GRAFIK_TOKEN still mit
 * Platzhaltern, und die installierte Beta des Autors zeigte nur Farbquadrate. Seit dem 26.12.2026
 * auch der Bau nur mit der App (OHNE_WEBSEITE=1), gleich auf welchem Zweig.
 */
const LESER_APP =
  ["main", "beta"].includes(process.env.WORKERS_CI_BRANCH ?? "") ||
  (process.env.OHNE_WEBSEITE === "1" && process.env.WORKERS_CI_BRANCH !== undefined);
/**
 * Ordner des privaten Repositorys, die der Bau liest: spiel/ (Paket, Musik, Figuren), die
 * Grafikpakete, auf die die Möbel mit `quelle` zeigen (inhalte/abenteuer/moebel), und werbung/
 * (Bildschirmfotos der Webseiten, skripte/kopiere-werbebilder.mjs). Kommt ein neuer Ordner dazu,
 * gehört er hierher; der Dauertest paket/privatgrafik.test.ts prüft Möbel und Werbebilder.
 */
export const ORDNER_FUER_DAS_PAKET = [
  "spiel",
  "modern-exteriors",
  "modern-interiors",
  "modern-farm",
  "modern-office",
  "hafen-16",
  "werbung",
];

/** Ohne Grafik weiter (Platzhalter), außer beim Bau von main und beta: dort Abbruch. */
function ohneGrafik(grund) {
  if (LESER_APP) {
    console.error(`Privatgrafik: ${grund}. Dieser Bau geht nicht mit Platzhaltern.`);
    process.exit(1);
  }
  console.log(`Privatgrafik: ${grund}, das Spiel nutzt die Platzhalter.`);
}

function hole() {
  if (existsSync(ZIEL)) {
    console.log("Privatgrafik: schon vorhanden, nichts zu holen.");
    return;
  }
  const schluessel = process.env.GRAFIK_TOKEN;
  if (!schluessel) {
    ohneGrafik("kein GRAFIK_TOKEN");
    return;
  }
  const adresse = `https://x-access-token:${schluessel}@${REPOSITORY}`;
  if (holeTeil(adresse)) {
    console.log(`Privatgrafik: geholt (nur ${ORDNER_FUER_DAS_PAKET.join(", ")}).`);
    return;
  }
  rmSync(ZIEL, { recursive: true, force: true });
  try {
    git(["clone", "--depth", "1", adresse, ZIEL]);
    console.log("Privatgrafik: geholt (ganzes Repository).");
  } catch {
    // Den Fehlertext nicht ausgeben: Er enthielte die Adresse mit dem Schlüssel.
    ohneGrafik("Holen fehlgeschlagen");
  }
}

/** Git ohne Ausgabe (die Fehlertexte enthielten die Adresse mit dem Schlüssel). */
function git(argumente) {
  execFileSync("git", argumente, { stdio: ["ignore", "ignore", "pipe"] });
}

/**
 * Teilklon: ohne Dateiinhalte klonen, dann nur die Ordner des Pakets auschecken. Ausgabe: ob es
 * geklappt hat (false bei altem Git oder einem Server ohne Teilklon; dann folgt der volle Klon).
 */
function holeTeil(adresse) {
  try {
    git(["clone", "--depth", "1", "--filter=blob:none", "--no-checkout", adresse, ZIEL]);
    git(["-C", ZIEL, "sparse-checkout", "set", "--cone", ...ORDNER_FUER_DAS_PAKET]);
    git(["-C", ZIEL, "checkout"]);
    return true;
  } catch {
    return false;
  }
}

// Nur als Skript ausführen, nicht beim Import durch den Dauertest.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) hole();
