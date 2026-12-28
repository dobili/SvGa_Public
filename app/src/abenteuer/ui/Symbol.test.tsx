/** Tests des Menüsymbols (Symbol.tsx): Lage auf dem Bogen, nur Bild für Vorleseprogramme. */
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import namen from "./menuesymbole.json";
import { Symbol } from "./Symbol";

it("findet die Lage auf dem Bogen: acht Symbole je Reihe", () => {
  const html = renderToStaticMarkup(<Symbol name="einstellungen" />);
  expect(namen.indexOf("einstellungen")).toBe(8);
  expect(html).toContain("--symbol-spalte:0");
  expect(html).toContain("--symbol-reihe:1");
  expect(html).toContain('aria-hidden="true"');
});

it("jeder Name kommt genau einmal vor", () => {
  expect(new Set(namen).size).toBe(namen.length);
});
