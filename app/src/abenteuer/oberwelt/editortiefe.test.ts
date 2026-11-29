/**
 * Das Bündel der Tiefenregel im Karteneditor passt zum Code der App (Editor 2.0, 29.11.2026).
 * Warum: werkzeuge/karteneditor/js/apptiefe.js ist aus editortiefe.ts erzeugt (skripte/
 * editortiefe.mjs) und liegt im Repository, damit der Editor ohne Build über file:// läuft. Ändert
 * jemand die Regel in zeichentiefe.ts, teilbereiche.ts, heldtiefe.ts, moebelform.ts, moebellage.ts
 * oder objekttiefe.ts, schlägt dieser Test fehl, bis das Bündel neu erzeugt ist:
 * `node skripte/editortiefe.mjs` (im Ordner app/). So rechnen Editor und Spiel nie verschieden.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buendel, ZIEL } from "../../../skripte/editortiefe.mjs";

describe("Bündel apptiefe.js des Karteneditors", () => {
  it("ist aus dem heutigen Code der App erzeugt", async () => {
    const neu = await buendel();
    const vorhanden = readFileSync(ZIEL, "utf8");
    expect(vorhanden === neu, "Bitte `node skripte/editortiefe.mjs` ausführen").toBe(true);
  });
});
