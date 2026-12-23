/**
 * Tests zu dialog/bildmitte.ts: Ausschnitt der Szenenbilder im Hochformat (23.12.2026).
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { bildmitte, MIT_BILDMITTE } from "./bildmitte";
import { szenenbildpfad } from "./szenenbild";

const DIALOGE = join(__dirname, "../../../../inhalte/abenteuer/dialoge/de");

/** Pfade aller Szenenbilder der deutschen Dialoge. */
function benutztePfade(): Set<string | null> {
  const texte = readdirSync(DIALOGE)
    .filter((datei) => datei.endsWith(".ink"))
    .map((datei) => readFileSync(join(DIALOGE, datei), "utf8"));
  const kennungen = texte.flatMap((t) =>
    [...t.matchAll(/#szenenbild:(\w+)/g)].map((m) => m[1] ?? ""),
  );
  return new Set(kennungen.map((szenenbild) => szenenbildpfad({ szenenbild })));
}

describe("Bildmitte der Szenenbilder", () => {
  it("rückt zur handelnden Person, sonst bleibt die Mitte", () => {
    expect(bildmitte("bilder/bruecke-clubraum-tafel.webp")).toBe("88%");
    expect(bildmitte("bilder/busfahrt.webp")).toBe("50%");
    expect(bildmitte("kein-bild")).toBe("50%");
  });

  it("kennt nur Bilder, die ein Dialog zeigt, mit Werten von 0 bis 100", () => {
    const benutzt = benutztePfade();
    expect(MIT_BILDMITTE.filter((name) => !benutzt.has(`bilder/${name}.webp`))).toEqual([]);
    for (const name of MIT_BILDMITTE) {
      const wert = Number.parseInt(bildmitte(`bilder/${name}.webp`), 10);
      expect(wert).toBeGreaterThanOrEqual(0);
      expect(wert).toBeLessThanOrEqual(100);
    }
  });
});
