/**
 * Kopiert die Bildschirmfotos der Webseiten (Werbebilder) aus dem privaten Repository nach
 * public/werbung/.
 *
 * Warum: Die Fotos zeigen die gekaufte Spielgrafik (LimeZu), deren Dateien nicht ins öffentliche
 * Repository dürfen. Sie liegen in `dobili/schach-abenteuer-inhalte` unter werbung/ und kommen wie
 * die übrige Privatgrafik erst beim Bau dazu (skripte/hole-privatgrafik.mjs). Auf einer Webseite
 * gezeigt werden dürfen sie; nur die Dateien bleiben aus dem Repository.
 * Quelle: der Elternordner von ABENTEUER_PRIVAT (lokaler Checkout), sonst inhalte-privat/quelle.
 * Ohne Fotos passiert nichts: Die Seiten bauen dann ohne Bilderreihe (src/startseite/werbebilder.ts).
 * Aufruf: Teil von `npm run vorbereiten`, nach hole-privatgrafik.
 */
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const ZIEL = resolve(HIER, "../public/werbung");
const QUELLE = [
  process.env.ABENTEUER_PRIVAT ? resolve(process.env.ABENTEUER_PRIVAT, "../werbung") : "",
  resolve(HIER, "../inhalte-privat/quelle/werbung"),
].find((ordner) => ordner !== "" && existsSync(ordner));

rmSync(ZIEL, { recursive: true, force: true });
if (QUELLE === undefined) {
  console.log("Werbebilder: keine gefunden, die Webseiten bauen ohne Bilderreihe.");
} else {
  cpSync(QUELLE, ZIEL, { recursive: true, filter: (pfad) => !/\.(png|md)$/i.test(pfad) });
  console.log(`Werbebilder: aus ${QUELLE} kopiert.`);
}
