// Pflege der Android-Fassung (Trusted Web Activity, docs/ANDROID.md, Entscheidung 3.12.2026).
//
// Warum: Die Android-App ist eine Hülle um die Web-App. Ihre Beschreibung für Bubblewrap
// (android/twa-manifest.json) und die Datei, mit der die Domain die App als ihre eigene ausweist
// (app/public/.well-known/assetlinks.json), sollen nie von Hand nachgezogen werden. Die Rechnung
// steht in src/android/twabeschreibung.ts (mit Test); dieses Skript bündelt sie mit esbuild und
// schreibt die Dateien, formatiert mit Prettier wie der Rest des Repositorys.
//
// Aufruf (im Ordner app/):
//   node skripte/android.mjs beschreibung
//       schreibt android/twa-manifest.json neu aus dem Manifest der App und der Version aus
//       package.json; vorhandene Fingerabdrücke bleiben. Nach jeder Änderung an Manifest oder
//       Symbolen; der Workflow android.yml tut das vor jedem Bau selbst, mit der
//       Version aus package.json.
//   node skripte/android.mjs fingerabdruck NAME SHA256
//       trägt einen SHA-256-Fingerabdruck ein (NAME etwa „play“ für Play App Signing, „upload“
//       für den Upload-Schlüssel; gleicher NAME ersetzt) und schreibt assetlinks.json neu.
//       Fingerabdrücke sind öffentlich (jede installierte App zeigt sie), kein Geheimnis.
// Sonderfälle: Ein falscher Fingerabdruck oder eine Version, die keinen wachsenden Versionscode
// ergibt, bricht mit Meldung ab, ohne eine Datei zu ändern.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { format } from "prettier";

const QUELLE = fileURLToPath(new URL("../src/android/twabeschreibung.ts", import.meta.url));
const PAKET = new URL("../package.json", import.meta.url);
const ZIEL_BESCHREIBUNG = fileURLToPath(
  new URL("../../android/twa-manifest.json", import.meta.url),
);
const ZIEL_ASSETLINKS = fileURLToPath(
  new URL("../public/.well-known/assetlinks.json", import.meta.url),
);

/** Lädt src/android/twabeschreibung.ts als Modul (gebündelt, ohne Zwischendatei). */
async function ladeRechnung() {
  const ergebnis = await build({
    entryPoints: [QUELLE],
    bundle: true,
    format: "esm",
    platform: "node",
    write: false,
    charset: "utf8",
  });
  const [datei] = ergebnis.outputFiles;
  if (!datei) throw new Error("esbuild hat kein Bündel geliefert");
  return import(`data:text/javascript;base64,${Buffer.from(datei.text).toString("base64")}`);
}

/** Die bisherige Beschreibung oder null, wenn es noch keine gibt. */
function bisherigeBeschreibung() {
  try {
    return JSON.parse(readFileSync(ZIEL_BESCHREIBUNG, "utf8"));
  } catch (fehler) {
    if (fehler instanceof Error && "code" in fehler && fehler.code === "ENOENT") return null;
    throw fehler;
  }
}

/** Schreibt ein Objekt als JSON, formatiert wie Prettier es im Repository verlangt. */
async function schreibeJson(pfad, inhalt) {
  mkdirSync(dirname(pfad), { recursive: true });
  writeFileSync(pfad, await format(JSON.stringify(inhalt), { parser: "json" }));
  console.log(`geschrieben: ${pfad}`);
}

/** Beschreibung aus Manifest und Version, mit den gegebenen Fingerabdrücken. */
async function schreibeBeschreibung(rechnung, fingerabdruecke) {
  const { version } = JSON.parse(readFileSync(PAKET, "utf8"));
  const beschreibung = rechnung.twaBeschreibung(version, fingerabdruecke);
  await schreibeJson(ZIEL_BESCHREIBUNG, beschreibung);
  console.log(
    `Version ${beschreibung.appVersionName}, Versionscode ${beschreibung.appVersionCode}`,
  );
  return beschreibung;
}

async function main(argumente) {
  const [befehl, ...rest] = argumente;
  const rechnung = await ladeRechnung();
  const fingerabdruecke = bisherigeBeschreibung()?.fingerprints ?? [];
  if (befehl === "beschreibung" && rest.length === 0) {
    await schreibeBeschreibung(rechnung, fingerabdruecke);
    return;
  }
  if (befehl === "fingerabdruck" && rest.length === 2) {
    const [name, wert] = rest;
    const neu = { name, value: rechnung.normiereFingerabdruck(wert) };
    const liste = [...fingerabdruecke.filter((f) => f.name !== name), neu];
    const beschreibung = await schreibeBeschreibung(rechnung, liste);
    const werte = beschreibung.fingerprints.map((f) => f.value);
    await schreibeJson(ZIEL_ASSETLINKS, rechnung.assetLinks(beschreibung.packageId, werte));
    return;
  }
  console.error(
    "Aufruf: node skripte/android.mjs beschreibung\n" +
      "        node skripte/android.mjs fingerabdruck NAME SHA256",
  );
  process.exitCode = 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  // Nur die Meldung zeigen: Der Stapel zeigte sonst das ganze Bündel als data:-Adresse.
  await main(process.argv.slice(2)).catch((fehler) => {
    console.error(fehler instanceof Error ? fehler.message : String(fehler));
    process.exitCode = 1;
  });
}
