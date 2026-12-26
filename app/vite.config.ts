// Build-Einstellungen der App: React, Progressive Web App (Service Worker, Manifest) und Tests.
//
// Rolle im Gesamtbild: Vite baut aus src/ die ausgelieferte App in dist/. Das Plugin
// vite-plugin-pwa erzeugt den Service Worker aus src/sw.ts und trägt die Liste aller Dateien ein,
// die das Gerät für die Offline-Nutzung vorab lädt (Konzept Abschnitt 11).
import { createHash } from "node:crypto";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";
import {
  kapitelseite,
  uebersichtsseite,
  werkzeugkastenseite,
} from "./src/startseite/trainingsrahmen";
import type { Trainingsseite } from "./src/startseite/trainingsseiten";
import { eingebetteteSkripte, sicherheitsregel } from "./src/startseite/csp";
import { pwaManifest } from "./src/pwa/manifest";
import type { Fassung } from "./src/pwa/fassung";
import { seiteImBau } from "./src/startseite/spielbau";
import { teilImBau } from "./src/startseite/betateile";
import {
  bilderreiheHtml,
  seitensprache,
  spielbildHtml,
  type Seitensprache,
} from "./src/startseite/werbebilder";
import { startpfadPruefung } from "./src/bau/startpfad";
import { bausteinDateiname } from "./src/bau/bausteinnamen";
import { adminbausteine } from "./src/bau/adminbausteine";

/** Bausteine nur für das Dashboard (mermaid), gefüllt nach dem Bündeln. */
const NUR_DASHBOARD = new Set<string>();

/** App-Version aus package.json, sichtbar in den Einstellungen (Konzept Abschnitt 14.1). */
const paket = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as {
  version: string;
};

/** Größte Einzeldatei, die vorab geladen wird: die Engine (WASM, etwa 1,8 MB) mit Reserve. */
const GROESSTE_DATEI_BYTES = 4 * 1024 * 1024;

/** Quelle der Trainingsseiten (pipeline/training.py, danach von Hand gepflegt). */
const TRAININGSQUELLE = new URL("../inhalte/de/training/", import.meta.url);
/** Hier legt der Build die erzeugten Trainingsseiten ab (in .gitignore). */
const TRAININGSZIEL = new URL("./training/", import.meta.url);

function schreibeSeite(pfad: string, html: string): void {
  const datei = new URL(pfad, TRAININGSZIEL);
  mkdirSync(new URL("./", datei), { recursive: true });
  writeFileSync(datei, html);
}

/**
 * Erzeugt die Seiten „Training zu diesem Kapitel“ (/training/kap00/ bis /training/kap12/), den
 * Werkzeugkasten und die Übersicht aus inhalte/de/training/*.json (Entscheidung des Autors,
 * 16.10.2026) und liefert ihre Einträge für die Seitenliste des Builds.
 */
function erzeugeTrainingsseiten(): Record<string, string> {
  const lies = (name: string) =>
    JSON.parse(readFileSync(new URL(name, TRAININGSQUELLE), "utf8")) as Trainingsseite;
  const kapitel = readdirSync(TRAININGSQUELLE)
    .filter((name) => /^kap\d{2}\.json$/.test(name))
    .sort()
    .map(lies);
  const seiten: Record<string, string> = {};
  kapitel.forEach((daten, i) => {
    const name = `kap${String(daten.kapitel).padStart(2, "0")}`;
    schreibeSeite(
      `${name}/index.html`,
      kapitelseite(daten, kapitel[i - 1] ?? null, kapitel[i + 1] ?? null),
    );
    seiten[`training-${name}`] = `training/${name}/index.html`;
  });
  schreibeSeite("werkzeugkasten/index.html", werkzeugkastenseite(lies("werkzeugkasten.json")));
  schreibeSeite("index.html", uebersichtsseite(kapitel));
  seiten["training-werkzeugkasten"] = "training/werkzeugkasten/index.html";
  seiten["training"] = "training/index.html";
  return seiten;
}

/**
 * Spielbau nur mit der App, ohne Webseite (npm run build:chessfare-app, wrangler.chessfare-app.jsonc,
 * docs/spiel/CHESSFARE_WEB.md). Er entsteht aus einem eigenen Zweig, ist aber keine Beta.
 */
const OHNE_WEBSEITE = process.env.OHNE_WEBSEITE === "1";
/** Vorschau-Build eines anderen Zweigs als main (Cloudflare Workers Builds): die Beta-Fassung. */
const BETA =
  !OHNE_WEBSEITE &&
  typeof process.env.WORKERS_CI_BRANCH === "string" &&
  process.env.WORKERS_CI_BRANCH !== "main";

/**
 * Standardfassung des Baus (pwa/fassung.ts): ohne Angabe „voll“; APP_FASSUNG=spiel baut die eigene
 * Spielseite Chessfare (npm run build:chessfare, docs/spiel/CHESSFARE_WEB.md, Wunsch des Autors
 * 3.12.2026). Ein Tippfehler bricht den Bau ab, statt still die Buch-App zu bauen.
 */
function standardfassung(): Fassung {
  const wert = process.env.APP_FASSUNG ?? "voll";
  if (wert === "voll" || wert === "buch" || wert === "spiel") return wert;
  throw new Error(`APP_FASSUNG „${wert}“ unbekannt (erlaubt: voll, buch, spiel)`);
}
const FASSUNG = standardfassung();
/** Beta-Bau oder lokal BETA_TEILE=1: Bausteine und Seiten nur für die Beta (betateile.ts). */
const BETA_BAU = BETA || process.env.BETA_TEILE === "1";

/**
 * Die Seiten der Website (Entscheidung 15.10.2026): die statische Startseite des Buches unter /,
 * der Installationsteil für den QR-Code, die App unter /app/, Impressum und Datenschutz; seit
 * 16.10.2026 die Trainingsseiten der Kapitel unter /training/.
 */
const SEITEN = {
  startseite: "index.html",
  // Englische Buchseite (chess-from-the-ground-up.com, 8.12.2026); im Spielbau die englische
  // Spielseite von Chessfare (src/startseite/spielbau.ts).
  englisch: "en/index.html",
  installieren: "installieren/index.html",
  app: "app/index.html",
  impressum: "impressum/index.html",
  datenschutz: "datenschutz/index.html",
  // Englische Fassungen von Impressum und Datenschutz (Wunsch des Autors, 19.12.2026).
  impressumEnglisch: "en/impressum/index.html",
  datenschutzEnglisch: "en/datenschutz/index.html",
  // Seit R57 (24.10.2026) das Dashboard des Autors, hinter Cloudflare Access.
  admin: "admin/index.html",
  // Abholseite des E-Books (19.12.2026) nur, wo auch die Kaufkarte steht (betateile.ts).
  ...(teilImBau("ebookkauf", BETA_BAU, FASSUNG) ? { ebook: "ebook/index.html" } : {}),
  ...erzeugeTrainingsseiten(),
};

/** Ordner der Bausteine, die mehrere statische Seiten teilen (etwa der Installationsteil). */
const TEILE = new URL("./src/startseite/teile/", import.meta.url);

function maskiere(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Texte einer Sprachdatei (flach, Schlüssel → Text). */
function liesTexte(sprache: Seitensprache): Record<string, string> {
  return JSON.parse(
    readFileSync(new URL(`./src/i18n/${sprache}.json`, import.meta.url), "utf8"),
  ) as Record<string, string>;
}

/**
 * Ein Baustein der statischen Seiten ohne seinen Kopfkommentar; gibt es ihn eigens für die Sprache
 * der Seite (NAME.en.html), gilt dieser, sonst NAME.html (seit 8.12.2026, etwa „buchkauf“: deutsch
 * mit Shops, englisch mit Platzhaltern bis zum Erscheinen). Bausteine nur für die Beta (etwa der
 * E-Book-Kauf, betateile.ts) bleiben in anderen Bauten leer.
 */
function liesTeil(name: string, sprache: Seitensprache): string {
  if (!teilImBau(name, BETA_BAU, FASSUNG, process.env.VEROEFFENTLICHUNG !== "1")) return "";
  const eigen = new URL(`${name}.${sprache}.html`, TEILE);
  const datei = existsSync(eigen) ? eigen : new URL(`${name}.html`, TEILE);
  // Bausteine dürfen Bausteine enthalten (seit 20.12.2026: der E-Book-Knopf in der Kaufkarte).
  return readFileSync(datei, "utf8")
    .replace(/^<!--[\s\S]*?-->\s*/, "")
    .replace(/<!-- teil: ([a-z]+) -->/g, (_ganz, innen: string) => liesTeil(innen, sprache));
}

/** Ordner der statischen Dateien; die Werbebilder kopiert skripte/kopiere-werbebilder.mjs hinein. */
const OEFFENTLICH = new URL("./public/", import.meta.url);

/**
 * Setzt in die statischen Seiten Bausteine, Bilderreihen und Texte ein.
 *
 * Warum: Regel 6 aus CLAUDE.md, alle Oberflächentexte stehen in src/i18n/de.json, auch die der
 * statischen Startseite. „<!-- teil: name -->“ wird durch src/startseite/teile/name.html ersetzt
 * (ohne dessen Kopfkommentar), „<!-- bilder: app -->“ durch die Bildschirmfotos
 * (src/startseite/werbebilder.ts), „<!-- spielbild: hilf -->“ durch ein großes Bild, danach jedes Doppelklammer-Feld mit Schlüssel durch den Text.
 * Seiten unter /en/ nehmen seit dem 8.12.2026 en.json (englische Buchseite und Spielseite).
 * Ein fehlender Schlüssel bricht den Build ab, damit kein Platzhalter online geht.
 */
function texteInHtml(): Plugin {
  const texte = { de: liesTexte("de"), en: liesTexte("en") };
  return {
    name: "texte-in-html",
    transformIndexHtml(html, kontext) {
      const sprache = seitensprache(kontext.path);
      const text = (schluessel: string): string => {
        const gefunden = texte[sprache][schluessel];
        if (gefunden === undefined) throw new Error(`Text fehlt in ${sprache}.json: ${schluessel}`);
        return gefunden;
      };
      const mitTeilen = html.replace(/<!-- teil: ([a-z]+) -->/g, (_ganz, name: string) =>
        liesTeil(name, sprache),
      );
      const vorhanden = (pfad: string): boolean => existsSync(new URL(pfad, OEFFENTLICH));
      const mitBildern = mitTeilen
        .replace(/<!-- bilder: (app|spiel) -->/g, (_ganz, bereich) =>
          bilderreiheHtml(bereich === "app" ? "app" : "spiel", sprache, vorhanden, text),
        )
        .replace(/<!-- spielbild: ([a-z]+) -->/g, (_ganz, stelle: string) =>
          spielbildHtml(stelle, sprache, vorhanden),
        );
      return mitBildern.replace(/\{\{([\w.-]+)\}\}/g, (_ganz, schluessel: string) =>
        maskiere(text(schluessel)),
      );
    },
  };
}

/**
 * Legt /version.json mit der App-Version in die Auslieferung (R57). Die Wartungsprüfung
 * (pipeline/wartung) vergleicht sie mit main, um zu sehen, ob Cloudflare den Stand ausliefert.
 */
function versionsdatei(): Plugin {
  return {
    name: "versionsdatei",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: JSON.stringify({ version: paket.version }),
      });
    },
  };
}

/** Alle HTML-Dateien unterhalb eines Ordners. */
function htmlDateien(ordner: string): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((eintrag) => {
    const pfad = join(ordner, eintrag.name);
    if (eintrag.isDirectory()) return htmlDateien(pfad);
    return eintrag.name.endsWith(".html") ? [pfad] : [];
  });
}

/**
 * T4 (Nutzungsprüfung 25.10.2026): Hängt an dist/_headers die Content Security Policy als
 * „Report-Only“ an, mit den Prüfsummen aller eingebetteten Skripte der gebauten Seiten. So
 * passt die Regel nach jedem Build zu den Seiten, ohne Prüfsummen von Hand zu pflegen.
 */
function sicherheitsregelDatei(): Plugin {
  let ausgabe = "dist";
  return {
    name: "sicherheitsregel",
    apply: "build",
    configResolved(konfiguration) {
      ausgabe = konfiguration.build.outDir;
    },
    closeBundle() {
      const summen = htmlDateien(ausgabe).flatMap((datei) =>
        eingebetteteSkripte(readFileSync(datei, "utf8")).map((skript) =>
          createHash("sha256").update(skript).digest("base64"),
        ),
      );
      appendFileSync(
        join(ausgabe, "_headers"),
        `# Content Security Policy, beim Bauen erzeugt (T4, vite.config.ts)\n/*\n  Content-Security-Policy-Report-Only: ${sicherheitsregel(summen)}\n`,
      );
    },
  };
}

/**
 * Lässt die WebAssembly-Datei von onnxruntime-web aus dem Bündel (Maia, 0.2.143). Das Bündel der
 * Bibliothek verweist auf sie, die App übergibt sie aber selbst aus dem Maia-Paket
 * (engine/maiaWorker.ts, env.wasm.wasmBinary); eine zweite Kopie unter assets/ würde 11 MB zur
 * Installation legen, die niemand lädt.
 */
function ohneOrtWasm(): Plugin {
  return {
    name: "ohne-ort-wasm",
    apply: "build",
    generateBundle(_optionen, buendel) {
      for (const name of Object.keys(buendel)) {
        if (/ort-wasm-simd-threaded[^/]*\.wasm$/.test(name)) Reflect.deleteProperty(buendel, name);
      }
    },
  };
}

/**
 * Im Spielbau: / zeigt die Spielseite Chessfare, /app/ heißt Chessfare (src/startseite/spielbau.ts).
 * Läuft vor texteInHtml, damit die Texte der Vorlage aus de.json eingesetzt werden.
 */
function spielseiten(): Plugin {
  const vorlage = new URL("./src/startseite/chessfare.html", import.meta.url);
  return {
    name: "spielseiten",
    transformIndexHtml: {
      order: "pre",
      handler: (html, kontext) =>
        seiteImBau(FASSUNG, kontext.path, html, () => readFileSync(vorlage, "utf8"), OHNE_WEBSEITE),
    },
  };
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(paket.version),
    // Fassung für die Leser (AP 17): ohne Aufgabenseite des Autors und ohne englische Vorschau.
    __VEROEFFENTLICHUNG__: JSON.stringify(process.env.VEROEFFENTLICHUNG === "1"),
    // Fassung ohne Angabe in der Adresse: „spiel“ auf der Spielseite Chessfare (APP_FASSUNG).
    __STANDARDFASSUNG__: JSON.stringify(FASSUNG),
    // Reiter „Abenteuer“ verborgen nur in der Leserfassung. Auf main sichtbar (Wunsch des Autors,
    // 19.12.2026, mit 0.4.0: „ab jetzt auf Main auch mit dem Abenteuer“).
    __ABENTEUERREITER_VERBORGEN__: JSON.stringify(process.env.VEROEFFENTLICHUNG === "1"),
  },
  // Maia rechnet seit 0.3.39 in einem eigenen Worker (engine/maiaWorker.ts). Er lädt
  // onnxruntime-web erst bei Bedarf nach (dynamischer Import), das geht nur als ES-Modul; die
  // WebAssembly-Laufzeit kommt auch dort aus dem Maia-Paket statt doppelt unter assets/.
  worker: { format: "es", plugins: () => [ohneOrtWasm()] },
  build: {
    // Lizenztexte aller eingebauten npm-Pakete (MIT, ISC, GPL) in einer Datei, verlinkt unter
    // Einstellungen › Lizenzen: MIT und ISC verlangen, dass der Text mit ausgeliefert wird
    // (Prüfung der Lizenzseite, 19.10.2026). Als .txt, damit der Offline-Speicher sie vorhält.
    license: { fileName: "lizenzen/bausteine.txt" },
    rollupOptions: {
      input: Object.fromEntries(
        Object.entries(SEITEN).map(([name, pfad]) => [
          name,
          fileURLToPath(new URL(pfad, import.meta.url)),
        ]),
      ),
      output: {
        // Das Schach-Abenteuer (src/abenteuer/modul/abenteuer.tsx) ist ein eigener Baustein mit
        // festem Namensmuster, damit der Service Worker ihn wie ein Sprachpaket erst auf Wunsch
        // lädt (src/sw/dateiliste.ts) und das Größenbudget ihn als Zusatzpaket ausweist. Die zwei
        // Bausteine von ffish heißen verschieden (src/bau/bausteinnamen.ts, Prüfbericht 4.12.2026).
        chunkFileNames: bausteinDateiname,
      },
    },
  },
  plugins: [
    ohneOrtWasm(),
    spielseiten(),
    texteInHtml(),
    versionsdatei(),
    sicherheitsregelDatei(),
    // Buch-Fassung: kein Code aus src/abenteuer/ beim Start (Auftrag 4.12.2026).
    startpfadPruefung(FASSUNG),
    adminbausteine(NUR_DASHBOARD),
    react(),
    VitePWA({
      // Eigener Service Worker (src/sw.ts), damit die Installationsseite den Ladefortschritt
      // abfragen kann und Updates erst nach Tippen aktiviert werden.
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      registerType: "prompt",
      injectRegister: false,
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,json,wasm,webp,png,svg,woff2,txt}"],
        // Das Dashboard (R57) liegt hinter Cloudflare Access; auf Lesergeräten würde das
        // Vorabladen umgeleitet und die Installation scheitern.
        // Maia (0.2.143) ist ein Zusatzpaket von etwa 96 MB; der Leser lädt es nur auf Wunsch
        // (src/engine/maiapaket.ts), es gehört nicht zur Installation.
        // Das Schach-Abenteuer (Zusatzpaket seit Schritt 5, docs/spiel/04_Architektur.md 7) lädt
        // seine Daten selbst in einen eigenen Cache (src/abenteuer/paket/paketlader.ts).
        // Die Variantenengine (engine-varianten/, Fairy-Stockfish einkernig, 26.11.2026) braucht nur das
        // Abenteuer und gehört wie seine Daten zum Zusatzpaket.
        // .well-known: assetlinks.json der Android-Fassung gehört nicht in den Offline-Speicher.
        globIgnores: [
          "admin/**",
          "maia/**",
          "abenteuer/**",
          "engine-varianten/**",
          // Gezeichnete Extrabilder (Gemini, 4.12.2026) kommen erst beim Ansehen in den
          // Laufzeitspeicher (sw/extrabilder.ts); offline vorher gilt das eigene SVG.
          "extras/bilder/**",
          ".well-known/**",
          // Bildschirmfotos der Webseiten (8.12.2026): nur für die Werbung, nicht für die App.
          "werbung/**",
        ],
        maximumFileSizeToCacheInBytes: GROESSTE_DATEI_BYTES,
        // Was nur das Dashboard lädt (Diagramme im Wiki, src/bau/adminbausteine.ts), nicht vorab.
        manifestTransforms: [
          (eintraege) => ({ manifest: eintraege.filter((e) => !NUR_DASHBOARD.has(e.url)) }),
        ],
      },
      // Das Manifest steht seit 3.12.2026 in src/pwa/manifest.ts, weil die Android-Fassung
      // (docs/ANDROID.md) dieselben Werte nutzt; im Spielbau das Manifest von Chessfare.
      manifest: pwaManifest(BETA, FASSUNG),
      devOptions: { enabled: false },
    }),
  ],
  test: {
    include: [
      "src/**/*.test.ts",
      "src/**/*.test.tsx",
      "worker/**/*.test.ts",
      // Auswertung des Spieler-Durchlaufs (reine Rechnung; der Durchlauf selbst läuft mit Playwright).
      "tests/durchlauf/**/*.test.ts",
    ],
    environment: "node",
  },
});
