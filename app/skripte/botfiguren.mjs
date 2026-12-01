// Bilder der Herausforderer (Bots der App als Figuren der Welt) für das Abenteuerpaket
// (docs/spiel/33_Botbegegnungen.md; regeln/herausforderer.ts).
//
// Warum: Jeder gesetzte Bot hat in orte.json das Bild figuren/bot-<kennung>.png. Die eigenen
// PixelLab-Figuren entstehen erst (Auftrag des Hauptchats: privates Paket
// spiel/figuren-neu/bot-<kennung>/). Bis dahin nimmt das Paket den Platzhalter aus
// inhalte/abenteuer/herausforderer.json (`platzhalter`, ein vorhandener Figurenordner) unter dem
// Namen des Bots. Kommt der eigene Ordner, gewinnt er von selbst; sonst ändert sich nichts.
// Das Porträt im Dialog kopiert pipeline/abenteuer/herausforderer.py aus der App nach
// inhalte/abenteuer/portraets/bot-<kennung>.svg.
// Aufruf: aus skripte/baue-abenteuerpaket.mjs. Abhängigkeiten: keine außer Node.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Die gesetzten Bots aus herausforderer.json (mit Feld). */
async function gesetzte(quelle) {
  const daten = JSON.parse(await readFile(join(quelle, "herausforderer.json"), "utf8"));
  return daten.bots.filter((b) => Array.isArray(b.feld));
}

/**
 * Figurenordner der Bots ohne eigenen Ordner: [Name des Bogens, Ordner des Platzhalters].
 * Beispiel: tom ohne figuren-neu/bot-tom → ["bot-tom", ".../figuren-neu/statist.junge"].
 */
export async function botplatzhalter(quelle, figurenNeu) {
  const ergebnis = [];
  for (const b of await gesetzte(quelle)) {
    const name = `bot-${b.bot}`;
    const platz = join(figurenNeu, b.platzhalter ?? "");
    if (!existsSync(join(figurenNeu, name)) && b.platzhalter && existsSync(platz)) {
      ergebnis.push([name, platz]);
    }
  }
  return ergebnis;
}
