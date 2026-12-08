/**
 * Dauertest zum Holen der Privatgrafik (skripte/hole-privatgrafik.mjs, Schlussrunde 8.12.2026).
 * Warum: Der Bau bei Cloudflare checkt aus dem privaten Repository nur die Ordner aus, die der
 * Paketbau liest. Zeigt ein Möbel mit `quelle` oder `quelle_fein` in einen anderen Ordner, fehlte
 * sein Bild still in der Leser-App (brauner Platzhalterkasten). Dieser Test fällt dann auf.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ORDNER_FUER_DAS_PAKET } from "../../../skripte/hole-privatgrafik.mjs";

const MOEBELORDNER = join(process.cwd(), "..", "inhalte", "abenteuer", "moebel");

/** Alle Pfadangaben `quelle` und `quelle_fein` eines JSON-Werts, rekursiv. */
function quellen(wert: unknown, ziel: string[] = []): string[] {
  if (Array.isArray(wert)) {
    for (const eintrag of wert) quellen(eintrag, ziel);
  } else if (wert !== null && typeof wert === "object") {
    for (const [schluessel, inhalt] of Object.entries(wert)) {
      if ((schluessel === "quelle" || schluessel === "quelle_fein") && typeof inhalt === "string") {
        ziel.push(inhalt);
      } else {
        quellen(inhalt, ziel);
      }
    }
  }
  return ziel;
}

describe("Privatgrafik: Teilklon", () => {
  it("enthält jeden Ordner, aus dem ein Möbel sein Bild holt", () => {
    const dateien = readdirSync(MOEBELORDNER).filter((name) => name.endsWith(".json"));
    const ordner = new Set<string>();
    for (const datei of dateien) {
      const inhalt: unknown = JSON.parse(readFileSync(join(MOEBELORDNER, datei), "utf8"));
      for (const pfad of quellen(inhalt)) ordner.add(pfad.split("/")[0] ?? "");
    }
    expect(ordner.size).toBeGreaterThan(0);
    const fehlend = [...ordner].filter((name) => !ORDNER_FUER_DAS_PAKET.includes(name));
    expect(fehlend).toEqual([]);
  });

  it("enthält den Ordner der Werbebilder, den kopiere-werbebilder.mjs liest", () => {
    const skript = readFileSync(join(process.cwd(), "skripte", "kopiere-werbebilder.mjs"), "utf8");
    expect(skript).toContain("quelle/werbung");
    expect(ORDNER_FUER_DAS_PAKET).toContain("werbung");
  });
});
