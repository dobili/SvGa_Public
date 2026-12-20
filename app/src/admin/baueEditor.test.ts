/**
 * Bautest des Karteneditors im Dashboard (skripte/baue-editor.mjs, 20.12.2026): Die Prüfung nach
 * dem Bau erkennt fehlende Teilung und Dateien über der Grenze von Cloudflare (25 MiB), damit der
 * Bau abbricht, statt dass erst der Reiter „Karten“ leer bleibt.
 */
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GROESSTE_DATEI, pruefeEditor } from "../../skripte/baue-editor.mjs";

function ordnerMit(dateien: Record<string, number>): string {
  const ordner = mkdtempSync(join(tmpdir(), "editor-"));
  for (const [name, groesse] of Object.entries(dateien)) {
    writeFileSync(join(ordner, name), Buffer.alloc(groesse));
  }
  return ordner;
}

describe("Prüfung des gebauten Editors", () => {
  it("geteilte Daten unter der Grenze: in Ordnung", async () => {
    expect(
      await pruefeEditor(ordnerMit({ "daten-1.js": 10, "daten.js": 5, "index.html": 3 })),
    ).toEqual([]);
  });

  it("meldet fehlende Teilung und zu große Dateien", async () => {
    const befunde = await pruefeEditor(ordnerMit({ "daten.js": GROESSTE_DATEI + 1 }));
    expect(befunde).toHaveLength(2);
    expect(befunde.join(" ")).toContain("daten-1.js fehlt");
    expect(befunde.join(" ")).toContain("daten.js ist");
  });
});
