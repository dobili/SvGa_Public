/** Fundbild (Fundbild.tsx): Platzhalter, solange das Bild lädt (Durchlauf 9.12.2026, S5 Punkt 9). */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Fundbild } from "./Fundbild";

describe("Fundbild", () => {
  it("hält den Platz, solange das Bild lädt: „Weiter“ springt nicht weg", () => {
    const html = renderToStaticMarkup(<Fundbild bild="bilder/funde/zeitung1858.webp" />);
    expect(html).toContain('class="abenteuer-fundbild"');
    expect(html).toContain('data-laedt="ja"');
  });

  it("ohne Bild nichts", () => {
    expect(renderToStaticMarkup(<Fundbild bild={null} />)).toBe("");
  });
});
