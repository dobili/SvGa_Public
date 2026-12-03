// Pflege der beiden Android-Apps (Trusted Web Activity, docs/ANDROID.md, Entscheidungen 3.12.2026):
// „buch“ (Schach von Grund auf ohne Spiel) und „spiel“ (Chessfare, das Spiel allein).
//
// Warum: Die Android-Apps sind Hüllen um die Web-App. Ihre Beschreibungen für Bubblewrap
// (android/twa-manifest-<fassung>.json) und die Datei, mit der die Domain beide als ihre eigenen
// ausweist (app/public/.well-known/assetlinks.json), sollen nie von Hand nachgezogen werden. Die
// Rechnung steht in src/android/twabeschreibung.ts (mit Test); dieses Skript bündelt sie mit
// esbuild und schreibt die Dateien, formatiert mit Prettier wie der Rest des Repositorys.
//
// Aufruf (im Ordner app/):
//   node skripte/android.mjs beschreibung [--fassung buch|spiel]
//       schreibt die Beschreibung (ohne --fassung beide) neu aus dem Manifest der App und der
//       Version aus package.json; vorhandene Fingerabdrücke bleiben. Nach jeder Änderung an
//       Manifest oder Symbolen; der Workflow android.yml tut das vor jedem Bau selbst.
//   node skripte/android.mjs fingerabdruck buch|spiel NAME SHA256
//       trägt bei dieser App einen SHA-256-Fingerabdruck ein (NAME etwa „play“ für Play App
//       Signing, „upload“ für den Upload-Schlüssel; gleicher NAME ersetzt) und schreibt
//       assetlinks.json neu, mit den Einträgen beider Apps.
//       Fingerabdrücke sind öffentlich (jede installierte App zeigt sie), kein Geheimnis.
// Sonderfälle: Ein falscher Fingerabdruck, eine unbekannte Fassung oder eine Version, die keinen
// wachsenden Versionscode ergibt, bricht mit Meldung ab, ohne eine Datei zu ändern.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { format } from "prettier";

const QUELLE = fileURLToPath(new URL("../src/android/twabeschreibung.ts", import.meta.url));
const PAKET = new URL("../package.json", import.meta.url);
/** Die beiden Apps (wie APPFASSUNGEN in twabeschreibung.ts). */
const FASSUNGEN = ["buch", "spiel"];

/** Pfad der Beschreibung einer App. */
const zielBeschreibung = (fassung) =>
  fileURLToPath(new URL(`../../android/twa-manifest-${fassung}.json`, import.meta.url));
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

/** Die bisherige Beschreibung einer App oder null, wenn es noch keine gibt. */
function bisherigeBeschreibung(fassung) {
  try {
    return JSON.parse(readFileSync(zielBeschreibung(fassung), "utf8"));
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

/** Fingerabdrücke einer App aus ihrer bisherigen Beschreibung. */
const bisherigeFingerabdruecke = (fassung) => bisherigeBeschreibung(fassung)?.fingerprints ?? [];

/** Beschreibung einer App aus Manifest und Version, mit den gegebenen Fingerabdrücken. */
async function schreibeBeschreibung(rechnung, fassung, fingerabdruecke) {
  const { version } = JSON.parse(readFileSync(PAKET, "utf8"));
  const beschreibung = rechnung.twaBeschreibung(fassung, version, fingerabdruecke);
  await schreibeJson(zielBeschreibung(fassung), beschreibung);
  console.log(
    `${fassung}: ${beschreibung.packageId}, Version ${beschreibung.appVersion}, ` +
      `Versionscode ${beschreibung.appVersionCode}`,
  );
  return beschreibung;
}

/** assetlinks.json aus den Fingerabdrücken beider Apps. */
async function schreibeAssetLinks(rechnung) {
  const apps = FASSUNGEN.map((fassung) => ({
    paketname: rechnung.PAKETNAMEN[fassung],
    fingerabdruecke: bisherigeFingerabdruecke(fassung).map((f) => f.value),
  }));
  await schreibeJson(ZIEL_ASSETLINKS, rechnung.assetLinks(apps));
}

/** Die Fassungen aus „--fassung X“ (ohne: beide); eine unbekannte ist ein Fehler. */
function fassungenAus(rest) {
  if (rest.length === 0) return FASSUNGEN;
  const [schalter, fassung] = rest;
  if (schalter !== "--fassung" || !FASSUNGEN.includes(fassung) || rest.length !== 2) return null;
  return [fassung];
}

async function main(argumente) {
  const [befehl, ...rest] = argumente;
  const rechnung = await ladeRechnung();
  const fassungen = befehl === "beschreibung" ? fassungenAus(rest) : null;
  if (fassungen) {
    for (const fassung of fassungen) {
      await schreibeBeschreibung(rechnung, fassung, bisherigeFingerabdruecke(fassung));
    }
    return;
  }
  if (befehl === "fingerabdruck" && rest.length === 3 && FASSUNGEN.includes(rest[0])) {
    const [fassung, name, wert] = rest;
    const neu = { name, value: rechnung.normiereFingerabdruck(wert) };
    const alt = bisherigeFingerabdruecke(fassung);
    await schreibeBeschreibung(rechnung, fassung, [...alt.filter((f) => f.name !== name), neu]);
    await schreibeAssetLinks(rechnung);
    return;
  }
  console.error(
    "Aufruf: node skripte/android.mjs beschreibung [--fassung buch|spiel]\n" +
      "        node skripte/android.mjs fingerabdruck buch|spiel NAME SHA256",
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
