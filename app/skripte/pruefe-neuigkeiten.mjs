// Hält den Bau von main an, wenn zur Version kein Text „Was ist neu“ gehört.
//
// Warum: Bei jeder Veröffentlichung soll die App kurz sagen, woran gearbeitet wurde (Wunsch des
// Autors, 23.12.2026). Ohne diese Prüfung vergisst man den Eintrag leicht. Auf allen anderen
// Zweigen geschieht nichts: Beta-Stände haben nur einen Entwurf.
// main erkennt sie bei Cloudflare (WORKERS_CI_BRANCH), in GitHub Actions (GITHUB_REF_NAME, bei
// einem Pull Request nach main GITHUB_BASE_REF) oder mit dem Schalter --main (Probe von Hand).
// Aufruf: Teil von `npm run build`.
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lies = async (datei) => JSON.parse(await readFile(resolve(APP, datei), "utf8"));
const { WORKERS_CI_BRANCH, GITHUB_REF_NAME, GITHUB_BASE_REF } = process.env;
const aufMain =
  process.argv.includes("--main") ||
  [WORKERS_CI_BRANCH, GITHUB_REF_NAME, GITHUB_BASE_REF].includes("main");

if (aufMain) {
  const { version } = await lies("package.json");
  const { entwurf, versionen } = await lies("src/neuigkeiten.json");
  const fehler = [];
  if (versionen[0]?.version !== version) {
    fehler.push(`Der neueste Eintrag gehört nicht zu Version ${version}.`);
  }
  if (entwurf !== null) fehler.push("„entwurf“ ist noch gefüllt.");
  if (fehler.length > 0) {
    console.error(
      `Was ist neu (src/neuigkeiten.json): ${fehler.join(" ")} Vor der Veröffentlichung den Entwurf ` +
        "mit Version und Datum an den Anfang von „versionen“ schieben und „entwurf“ auf null setzen.",
    );
    process.exit(1);
  }
  console.log(`Was ist neu: Eintrag für ${version} vorhanden.`);
}
