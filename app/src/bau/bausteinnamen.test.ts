/**
 * Tests der Dateinamen der Bausteine (bau/bausteinnamen.ts). Anlass: Prüfbericht PWA vom 4.12.2026.
 * Die zwei Bausteine von ffish hießen beide „assets/ffish-<hash>.js“; der Service Worker hielt sie
 * für Fassungen derselben Datei und löschte offline den Code von ffish.
 */
import { describe, expect, it } from "vitest";
import { bausteinDateiname } from "./bausteinnamen";

const MODULE = "/app/node_modules/ffish-es6";

describe("Dateinamen der Bausteine", () => {
  it("gibt Code und Adress-Baustein von ffish verschiedene Namen", () => {
    const code = bausteinDateiname({ name: "ffish", moduleIds: [`${MODULE}/ffish.js`] });
    const adresse = bausteinDateiname({ name: "ffish", moduleIds: [`${MODULE}/ffish.wasm?url`] });
    expect(code).toBe("assets/ffish-code-[hash].js");
    expect(adresse).toBe("assets/ffish-adresse-[hash].js");
  });

  it("behält den festen Namen des Abenteuers und sonst das Standardmuster", () => {
    expect(bausteinDateiname({ name: "abenteuer", moduleIds: [] })).toBe(
      "assets/abenteuer-[hash].js",
    );
    expect(bausteinDateiname({ name: "react", moduleIds: ["/x/react.js"] })).toBe(
      "assets/[name]-[hash].js",
    );
  });
});
