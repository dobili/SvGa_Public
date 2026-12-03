// Tests des Web-App-Manifests: Buch-App wie bisher, Spielseite Chessfare (Bau mit APP_FASSUNG=spiel,
// docs/spiel/CHESSFARE_WEB.md) mit eigenem Namen und eigenen Symbolen.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { pwaManifest } from "./manifest";

const OEFFENTLICH = fileURLToPath(new URL("../../public", import.meta.url));

describe("pwaManifest", () => {
  it("Buch-App: unverändert „Schach von Grund auf“, auch in der Fassung „buch“", () => {
    expect(pwaManifest(false).name).toBe("Schach von Grund auf");
    expect(pwaManifest(true).short_name).toBe("Schach Beta");
    expect(pwaManifest(false, "buch")).toEqual(pwaManifest(false));
    expect(pwaManifest(false).icons.every((s) => s.src.includes("/symbol-"))).toBe(true);
  });

  it("Spielseite: Name Chessfare, Beta mit Zusatz, gleiche Adressen und Farben", () => {
    const spiel = pwaManifest(false, "spiel");
    expect(spiel.name).toBe("Chessfare");
    expect(spiel.short_name).toBe("Chessfare");
    expect(pwaManifest(true, "spiel").name).toBe("Chessfare (Beta)");
    expect(pwaManifest(true, "spiel").short_name).toBe("Chessfare Beta");
    expect(spiel.start_url).toBe("/app/");
    expect(spiel.scope).toBe("/");
    expect(spiel.theme_color).toBe(pwaManifest(false).theme_color);
  });

  it("Spielseite: Chessfare-Symbole 192, 512 und maskierbar 512, alle ausgeliefert", () => {
    const symbole = pwaManifest(false, "spiel").icons;
    expect(symbole.map((s) => `${s.sizes} ${s.purpose ?? "any"}`)).toEqual([
      "192x192 any",
      "512x512 any",
      "512x512 maskable",
    ]);
    for (const symbol of symbole) {
      expect(symbol.src).toContain("/symbole/chessfare-");
      expect(existsSync(`${OEFFENTLICH}${symbol.src}`), symbol.src).toBe(true);
    }
  });
});
