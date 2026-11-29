// Bündel der Tiefenregel der App für den Karteneditor (Editor 2.0, Wunsch des Autors, 29.11.2026).
//
// Warum: Der Editor zeigt mit der Heldenprobe, ob der Held vor oder hinter einem Bild liegt. Er
// muss dafür GENAU wie das Spiel rechnen. Statt die Regel nachzubauen, kommt sie hier aus dem Code
// der App (src/abenteuer/oberwelt/editortiefe.ts) und wird mit esbuild zu einem klassischen Skript
// (global KE_APP), das Chrome auch über file:// lädt. Ausgabe:
// werkzeuge/karteneditor/js/apptiefe.js (eingecheckt; der Test editortiefe.test.ts prüft, dass sie
// zum Code der App passt).
// Aufruf: node skripte/editortiefe.mjs (im Ordner app/).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const EINGANG = fileURLToPath(new URL("../src/abenteuer/oberwelt/editortiefe.ts", import.meta.url));
export const ZIEL = fileURLToPath(
  new URL("../../werkzeuge/karteneditor/js/apptiefe.js", import.meta.url),
);

const KOPF = `/*
 * Karteneditor – Tiefenregel der App (ERZEUGT, nicht von Hand ändern).
 * Quelle: app/src/abenteuer/oberwelt/editortiefe.ts (zeichentiefe.ts, teilbereiche.ts,
 * heldtiefe.ts, moebelform.ts, objekttiefe.ts), gebündelt mit app/skripte/editortiefe.mjs.
 * Warum: Editor und Spiel sollen die Tiefe des Helden nie verschieden rechnen; der Test
 * app/src/abenteuer/oberwelt/editortiefe.test.ts prüft, dass diese Datei zum Code der App passt.
 */
`;

/** Das Bündel als Text (auch für den Test). */
export async function buendel() {
  const ergebnis = await build({
    entryPoints: [EINGANG],
    bundle: true,
    format: "iife",
    globalName: "KE_APP",
    platform: "browser",
    target: "es2020",
    write: false,
    legalComments: "none",
    charset: "utf8",
  });
  const [datei] = ergebnis.outputFiles;
  if (!datei) throw new Error("esbuild hat kein Bündel geliefert");
  return KOPF + datei.text;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = await buendel();
  writeFileSync(ZIEL, text);
  console.log(`${ZIEL}: ${(text.length / 1000).toFixed(1)} kB`);
}
