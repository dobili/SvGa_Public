// Android-Projekt der Hülle aus der Beschreibung erzeugen (Trusted Web Activity, docs/ANDROID.md).
//
// Rolle im Gesamtbild: android/twa-manifest.json beschreibt die Hülle (geschrieben von
// app/skripte/android.mjs aus dem Manifest der App). Dieses Skript lässt Bubblewrap daraus das
// Gradle-Projekt erzeugen, ohne die Fragen der Kommandozeile von Bubblewrap (sie fragt nach
// Pfaden und Passwörtern und taugt deshalb nicht für GitHub Actions). Gebaut wird danach mit dem
// Gradle-Wrapper des erzeugten Projekts; ohne Signatur, signiert wird beim Autor (Upload-Schlüssel)
// und im Play Store (Play App Signing).
//
// Aufruf (im Ordner android/, nach `npm ci`):
//   node projekt.mjs [ZIELORDNER]      Vorgabe: projekt/ (in .gitignore)
// Danach im Zielordner: ./gradlew bundleRelease assembleRelease
// Sonderfälle: Eine ungültige Beschreibung bricht mit der Meldung von Bubblewrap ab. Bubblewrap
// lädt die Symbole von der Website (iconUrl, maskableIconUrl); ohne Netz bricht es ab.
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ConsoleLog, TwaGenerator, TwaManifest } from "@bubblewrap/core";

const BESCHREIBUNG = fileURLToPath(new URL("./twa-manifest.json", import.meta.url));
const VORGABE_ZIEL = fileURLToPath(new URL("./projekt", import.meta.url));

/**
 * Erzeugt das Gradle-Projekt.
 *
 * Zweck: aus twa-manifest.json einen baubaren Android-Projektordner machen.
 * Warum: Der Ordner ist reines Erzeugnis und kommt nie ins Repository; so gibt es nur eine Quelle.
 * Eingabe: Zielordner; ein vorhandener wird vorher gelöscht, damit nichts Altes stehen bleibt.
 * Ausgabe: keine; das Projekt liegt im Zielordner.
 * Beispiel: `node projekt.mjs` erzeugt android/projekt/ mit Version 0.3.84 (Code 3084).
 */
async function erzeugeProjekt(ziel) {
  const log = new ConsoleLog("projekt");
  const beschreibung = await TwaManifest.fromFile(BESCHREIBUNG);
  const fehler = beschreibung.validate();
  if (fehler) throw new Error(`android/twa-manifest.json ist ungültig: ${fehler}`);
  await rm(ziel, { recursive: true, force: true });
  await new TwaGenerator().createTwaProject(ziel, beschreibung, log);
  console.log(
    `Projekt erzeugt: ${ziel} (Version ${beschreibung.appVersionName}, ` +
      `Code ${beschreibung.appVersionCode})`,
  );
}

const [zielArgument] = process.argv.slice(2);
await erzeugeProjekt(zielArgument ? resolve(zielArgument) : VORGABE_ZIEL).catch((fehler) => {
  console.error(fehler instanceof Error ? fehler.message : String(fehler));
  process.exitCode = 1;
});
