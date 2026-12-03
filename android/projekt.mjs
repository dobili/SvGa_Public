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
// Beschreibung bricht mit der Meldung von Bubblewrap ab. Die Symbole (iconUrl, maskableIconUrl)
// lädt Bubblewrap nicht von der Website, sondern aus app/public dieses Stands über einen kurzen
// lokalen Server: Neue Symbole (etwa das von Chessfare) liegen auf beta, bevor sie live sind.
import { createServer } from "node:http";
import { readFile, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ConsoleLog, TwaGenerator, TwaManifest } from "@bubblewrap/core";

/** Die beiden Apps (wie APPFASSUNGEN in app/src/android/twabeschreibung.ts). */
const FASSUNGEN = ["buch", "spiel"];

/** Pfad im Ordner android/. */
const hier = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url));

/** Ordner, aus dem die Website ihre Symbole ausliefert. */
const OEFFENTLICH = fileURLToPath(new URL("../app/public", import.meta.url));

/**
 * Startet einen lokalen Server für app/public und liefert seine Grundadresse.
 *
 * Zweck: Bubblewrap die Symbole dieses Stands geben statt der der Website.
 * Warum: Der Bau soll das Symbol zeigen, das im Repository liegt, auch bevor es auf main ist.
 * Ausgabe: Server und Adresse (zufälliger freier Port auf 127.0.0.1).
 * Sonderfälle: Nur PNG-Dateien unter /symbole/; alles andere ist 404.
 */
async function symbolserver() {
  const server = createServer((anfrage, antwort) => {
    const pfad = decodeURIComponent(
      new URL(anfrage.url ?? "/", "http://x").pathname,
    );
    if (!/^\/symbole\/[\w-]+\.png$/.test(pfad)) {
      antwort.writeHead(404).end();
      return;
    }
    readFile(`${OEFFENTLICH}${pfad}`).then(
      (daten) =>
        antwort.writeHead(200, { "Content-Type": "image/png" }).end(daten),
      () => antwort.writeHead(404).end(),
    );
  });
  await new Promise((fertig) => server.listen(0, "127.0.0.1", fertig));
  const adresse = server.address();
  return { server, basis: `http://127.0.0.1:${adresse.port}` };
}

/** Ersetzt die Domain einer Symboladresse durch die des lokalen Servers. */
const lokal = (adresse, basis) => `${basis}${new URL(adresse).pathname}`;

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
  const { server, basis } = await symbolserver();
  try {
    beschreibung.iconUrl = lokal(beschreibung.iconUrl, basis);
    beschreibung.maskableIconUrl = lokal(beschreibung.maskableIconUrl, basis);
    // Das Web-Manifest braucht Bubblewrap beim Erzeugen nicht (alle Werte stehen in der
    // Beschreibung); es zu laden scheiterte, solange die Spielseite noch nicht eingerichtet war.
    beschreibung.webManifestUrl = undefined;
    await new TwaGenerator().createTwaProject(ziel, beschreibung, log);
  } finally {
    server.close();
  }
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
  // Bubblewrap hält nach der Erzeugung offene Verbindungen; ohne ausdrückliches Ende lief der
  // Schritt in Actions unbegrenzt weiter (3.12.2026), obwohl das Projekt fertig war.
  process.exit();
}
