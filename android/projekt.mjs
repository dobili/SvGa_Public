// Android-Projekt einer Hülle aus ihrer Beschreibung erzeugen (Trusted Web Activity,
// docs/ANDROID.md).
//
// Rolle im Gesamtbild: Es gibt zwei Android-Apps aus derselben Web-App (Entscheidungen
// 3.12.2026): „buch“ (Schach von Grund auf ohne Spiel) und „spiel“ (Chessfare, das Spiel allein).
// android/twa-manifest-<fassung>.json beschreibt jede Hülle (geschrieben von
// app/skripte/android.mjs aus dem Manifest der App). Dieses Skript lässt Bubblewrap daraus das
// Gradle-Projekt erzeugen, ohne die Fragen der Kommandozeile von Bubblewrap (sie fragt nach
// Pfaden und Passwörtern und taugt deshalb nicht für GitHub Actions). Gebaut wird danach mit dem
// Gradle-Wrapper des erzeugten Projekts; ohne Signatur, signiert wird beim Autor (Upload-Schlüssel)
// und im Play Store (Play App Signing).
//
// Aufruf (im Ordner android/, nach `npm ci`):
//   node projekt.mjs --fassung buch|spiel [ZIELORDNER]      Vorgabe: projekt-<fassung>/ (in .gitignore)
// Danach im Zielordner: ./gradlew bundleRelease assembleRelease
// Sonderfälle: Ohne oder mit unbekannter Fassung bricht es mit dem Aufruf ab. Eine ungültige
// Beschreibung bricht mit der Meldung von Bubblewrap ab. Bubblewrap lädt die Symbole von der
// Website (iconUrl, maskableIconUrl); ohne Netz bricht es ab.
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ConsoleLog, TwaGenerator, TwaManifest } from "@bubblewrap/core";

/** Die beiden Apps (wie APPFASSUNGEN in app/src/android/twabeschreibung.ts). */
const FASSUNGEN = ["buch", "spiel"];

/** Pfad im Ordner android/. */
const hier = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url));

/**
 * Erzeugt das Gradle-Projekt einer App.
 *
 * Zweck: aus twa-manifest-<fassung>.json einen baubaren Android-Projektordner machen.
 * Warum: Der Ordner ist reines Erzeugnis und kommt nie ins Repository; so gibt es nur eine Quelle.
 * Eingaben: Fassung, Zielordner; ein vorhandener wird vorher gelöscht, damit nichts Altes stehen
 * bleibt.
 * Ausgabe: keine; das Projekt liegt im Zielordner.
 * Beispiel: `node projekt.mjs --fassung spiel` erzeugt android/projekt-spiel/ für
 * com.schachvongrundauf.chessfare mit Version 0.3.84 (Code 3084).
 */
async function erzeugeProjekt(fassung, ziel) {
  const log = new ConsoleLog("projekt");
  const datei = `twa-manifest-${fassung}.json`;
  const beschreibung = await TwaManifest.fromFile(hier(datei));
  const fehler = beschreibung.validate();
  if (fehler) throw new Error(`android/${datei} ist ungültig: ${fehler}`);
  await rm(ziel, { recursive: true, force: true });
  await new TwaGenerator().createTwaProject(ziel, beschreibung, log);
  console.log(
    `Projekt erzeugt: ${ziel} (${beschreibung.packageId}, Version ${beschreibung.appVersionName}, ` +
      `Code ${beschreibung.appVersionCode})`,
  );
}

const [schalter, fassung, zielArgument] = process.argv.slice(2);
if (schalter !== "--fassung" || !FASSUNGEN.includes(fassung)) {
  console.error("Aufruf: node projekt.mjs --fassung buch|spiel [ZIELORDNER]");
  process.exitCode = 2;
} else {
  const ziel = zielArgument
    ? resolve(zielArgument)
    : hier(`projekt-${fassung}`);
  await erzeugeProjekt(fassung, ziel).catch((fehler) => {
    console.error(fehler instanceof Error ? fehler.message : String(fehler));
    process.exitCode = 1;
  });
}
