// Prüft nach dem Build, ob die ausgelieferte App ins Größenbudget passt.
//
// Warum: Nach der Installation lädt das Gerät alle Dateien für die Offline-Nutzung.
// Das Konzept (Abschnitt 11.2) setzte dafür eine Obergrenze von 25 MB; der Autor hat sie am
// 1.11.2026 auf 35 MB angehoben (Variationsbrowser, Repertoire; vorab geladen werden weiter
// knapp 19 MB, der Rest ist das englische Sprachpaket auf Wahl). Wird sie
// überschritten, schlägt der Build fehl, damit es nicht unbemerkt passiert.
// Seit V4 (Nutzungsprüfung 25.10.2026) lädt das Gerät nicht mehr alles vorab: Die Dateien einer
// weiteren Sprache (daten/en/**, assets/sprachpaket-en-…js) kommen erst, wenn der Leser sie wählt
// (src/sw/dateiliste.ts). Die Obergrenze gilt weiter für alles zusammen (wer Englisch wählt, hat
// beides auf dem Gerät); zusätzlich steht da, wie viel davon vorab lädt.
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(HIER, "../dist");

/** Obergrenze in MB (Konzept 11.2: 25, Entscheidung des Autors 1.11.2026: 35). */
const OBERGRENZE_MB = 35;
const OBERGRENZE_BYTES = OBERGRENZE_MB * 1024 * 1024;
const BYTES_JE_MB = 1024 * 1024;

/** Dateien eines Sprachpakets, wie in src/sw/dateiliste.ts (Deutsch gehört zum Kern). */
const SPRACHPAKET =
  /^(daten\/(?!de\/)[a-z]{2}\/|bilder\/werkzeuge\/(?!de\/)[a-z]{2}\/|assets\/sprachpaket-(?!de-)[a-z]{2}-)/;
/**
 * Nicht in der Dateiliste des Service Workers (vite.config.ts, globIgnores); die gezeichneten
 * Extrabilder (4.12.2026) kommen erst beim Ansehen in den Laufzeitspeicher (sw/extrabilder.ts).
 */
const NICHT_IN_DER_LISTE = /^(admin|extras\/bilder)\//;
/**
 * Das Maia-Zusatzpaket (0.2.143, Entscheidung des Autors 25.10.2026): auf Wunsch nachgeladen,
 * etwa 96 MB, zählt nicht zur Obergrenze der App; es wird eigens ausgewiesen.
 */
const ZUSATZPAKET = /^maia\//;
/**
 * Das Schach-Abenteuer (Schritt 5, docs/spiel/04_Architektur.md 7): Daten unter abenteuer/ und
 * der Code-Baustein assets/abenteuer-*.js kommen erst auf Wunsch; sie zählen nicht zur Obergrenze.
 */
const ABENTEUER = /^(abenteuer\/|assets\/abenteuer-)/;
/**
 * Bausteine, die nur das Dashboard lädt (mermaid für die Diagramme im Wiki, 20.12.2026); die
 * Liste schreibt src/bau/adminbausteine.ts, der Service Worker lässt sie aus. Kein Leser lädt
 * sie, deshalb zählen sie wie Maia nicht zur Obergrenze und werden eigens ausgewiesen.
 */
const NUR_DASHBOARD = new Set(
  JSON.parse(await readFile(join(DIST, "admin/bausteine.json"), "utf8")),
);
/**
 * Der Karteneditor im Dashboard (skripte/baue-editor.mjs, 20.12.2026): nur hinter Cloudflare
 * Access, nie auf dem Gerät der Leser (nicht in der Liste des Service Workers); er zählt nicht zur
 * Obergrenze und wird eigens ausgewiesen.
 */
const EDITOR = /^admin\/karten\//;

/** Größe aller Dateien unterhalb eines Ordners, getrennt nach Kern, Sprachpaketen und Rest. */
async function ordnergroesse(
  ordner,
  summen = {
    alles: 0,
    sprachpakete: 0,
    ohneListe: 0,
    zusatz: 0,
    abenteuer: 0,
    dashboard: 0,
    editor: 0,
  },
) {
  for (const eintrag of await readdir(ordner, { withFileTypes: true })) {
    const pfad = join(ordner, eintrag.name);
    if (eintrag.isDirectory()) {
      await ordnergroesse(pfad, summen);
      continue;
    }
    const groesse = (await stat(pfad)).size;
    const relativ = relative(DIST, pfad).split(sep).join("/");
    if (ZUSATZPAKET.test(relativ)) {
      summen.zusatz += groesse;
      continue;
    }
    if (NUR_DASHBOARD.has(relativ)) {
      summen.dashboard += groesse;
      continue;
    }
    if (EDITOR.test(relativ)) {
      summen.editor += groesse;
      continue;
    }
    if (ABENTEUER.test(relativ)) {
      summen.abenteuer += groesse;
      continue;
    }
    summen.alles += groesse;
    if (SPRACHPAKET.test(relativ)) summen.sprachpakete += groesse;
    else if (NICHT_IN_DER_LISTE.test(relativ)) summen.ohneListe += groesse;
  }
  return summen;
}

/** Bytes als Megabyte mit einer Nachkommastelle. */
function mb(bytes) {
  return (bytes / BYTES_JE_MB).toFixed(1);
}

async function main() {
  const { alles, sprachpakete, ohneListe, zusatz, abenteuer, dashboard, editor } =
    await ordnergroesse(DIST);
  if (alles > OBERGRENZE_BYTES) {
    console.error(`Größenbudget überschritten: ${mb(alles)} MB (Obergrenze ${OBERGRENZE_MB} MB).`);
    process.exit(1);
  }
  const vorab = alles - sprachpakete - ohneListe;
  console.log(
    `Größenbudget eingehalten: ${mb(alles)} MB von ${OBERGRENZE_MB} MB ` +
      `(vorab geladen höchstens ${mb(vorab)} MB, Sprachpakete auf Wahl ${mb(sprachpakete)} MB); ` +
      `Zusatzpaket Maia ${mb(zusatz)} MB, Schach-Abenteuer ${mb(abenteuer)} MB, ` +
      `Diagramme im Dashboard ${mb(dashboard)} MB, Karteneditor (nur Dashboard) ${mb(editor)} MB.`,
  );
}

main().catch((fehler) => {
  console.error("Größe konnte nicht geprüft werden:", fehler);
  process.exit(1);
});
