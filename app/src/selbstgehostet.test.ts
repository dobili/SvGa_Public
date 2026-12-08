/**
 * Selbst gehostet (Wunsch des Autors, 29.11.2026): Das Spiel und die App laden nichts von fremden
 * Websites. Bilder, Schriften, Skripte und Stile kommen aus den eigenen Dateien oder dem eigenen
 * Paket; Verweise zum Antippen (Website, Buchhandel) sind erlaubt, weil der Leser sie selbst öffnet.
 * Geprüft: `url(http…)` in Stilen, `fetch`/`import` mit fremder Adresse im Code, Skripte, Stile
 * und Bilder mit fremder Adresse in index.html (ohne `rel="canonical"`, das lädt nichts).
 * Hinweis: `http://www.w3.org/2000/svg` in eingebetteten SVGs ist nur ein Namensraum.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const WURZEL = join(__dirname, "..");
const QUELLEN = join(WURZEL, "src");

/** Alle Dateien unter einem Ordner mit einer der Endungen. */
function dateien(ordner: string, endungen: readonly string[]): string[] {
  return readdirSync(ordner).flatMap((name) => {
    const pfad = join(ordner, name);
    if (statSync(pfad).isDirectory()) return dateien(pfad, endungen);
    return endungen.some((e) => name.endsWith(e)) ? [pfad] : [];
  });
}

/** Treffer eines Musters je Datei als „Datei: Treffer“. */
function treffer(liste: readonly string[], muster: RegExp): string[] {
  return liste.flatMap((d) =>
    [...readFileSync(d, "utf8").matchAll(muster)].map((m) => `${d.slice(WURZEL.length)}: ${m[0]}`),
  );
}

describe("nichts von fremden Websites", () => {
  it("Stile laden keine Bilder oder Schriften von außen", () => {
    expect(treffer(dateien(QUELLEN, [".css"]), /url\(\s*['"]?https?:\/\/[^)]*/g)).toEqual([]);
  });

  it("Code holt nichts von fremden Adressen", () => {
    const code = dateien(QUELLEN, [".ts", ".tsx"]).filter((d) => !d.endsWith(".test.ts"));
    expect(treffer(code, /(?:fetch|import)\(\s*['"`]https?:\/\/[^'"`]*/g)).toEqual([]);
  });

  it("index.html lädt keine fremden Skripte, Stile oder Bilder", () => {
    const html = readFileSync(join(WURZEL, "index.html"), "utf8");
    const fremd = [
      ...html.matchAll(/<(script|link|img)\b[^>]*\b(?:src|href)="https?:\/\/[^"]*"[^>]*>/g),
    ]
      .map((m) => m[0])
      // canonical und alternate (Sprachfassungen, 8.12.2026) laden nichts, sie nennen nur Adressen.
      .filter((tag) => !tag.includes('rel="canonical"') && !tag.includes('rel="alternate"'));
    expect(fremd).toEqual([]);
  });
});
