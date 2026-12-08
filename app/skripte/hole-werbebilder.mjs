/**
 * Holt beim Bau nur den Ordner werbung/ (Bildschirmfotos der Webseiten) aus dem privaten Repository.
 *
 * Warum: Die Fotos zeigen gekaufte Spielgrafik (LimeZu) und dürfen deshalb nicht ins öffentliche
 * Repository. Auf beta holt skripte/hole-privatgrafik.mjs das ganze private Repository; main baut
 * die Leser-App ohne das Spiel und braucht davon nur diese Fotos. Der Bau bei Cloudflare holt sie
 * mit dem nur lesenden Schlüssel GRAFIK_TOKEN (vom Autor bei Cloudflare eingetragen, nie im
 * Repository) als dünnen Checkout nach app/inhalte-privat/quelle/, wo skripte/kopiere-werbebilder.mjs
 * sie findet.
 * Ohne Schlüssel oder wenn das Holen scheitert, baut die Seite ohne Bilderreihe; der Bau bricht
 * nicht ab, weil die Fotos nur Schmuck sind.
 * Aufruf: Teil von `npm run vorbereiten`, vor kopiere-werbebilder.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const ZIEL = resolve(HIER, "../inhalte-privat/quelle");
const REPOSITORY = "github.com/dobili/schach-abenteuer-inhalte";

/** Führt git ohne Ausgabe aus (die Adresse enthielte den Schlüssel). */
function git(argumente, ordner) {
  execFileSync("git", argumente, { cwd: ordner, stdio: ["ignore", "ignore", "pipe"] });
}

function hole() {
  if (existsSync(resolve(ZIEL, "werbung"))) {
    console.log("Werbebilder: schon vorhanden, nichts zu holen.");
    return;
  }
  const schluessel = process.env.GRAFIK_TOKEN;
  if (!schluessel) {
    console.log("Werbebilder: kein GRAFIK_TOKEN, die Webseiten bauen ohne Bilderreihe.");
    return;
  }
  try {
    const adresse = `https://x-access-token:${schluessel}@${REPOSITORY}`;
    git(["clone", "--depth", "1", "--filter=blob:none", "--sparse", adresse, ZIEL]);
    git(["sparse-checkout", "set", "werbung"], ZIEL);
    console.log("Werbebilder: geholt.");
  } catch {
    // Den Fehlertext nicht ausgeben: Er enthielte die Adresse mit dem Schlüssel.
    console.log("Werbebilder: Holen fehlgeschlagen, die Webseiten bauen ohne Bilderreihe.");
  }
}

hole();
