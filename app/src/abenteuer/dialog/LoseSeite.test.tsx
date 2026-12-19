/**
 * Tests zu dialog/LoseSeite.tsx: Die Seite trägt den Bleistiftvermerk, aber keinen Knopf; „Weiter“
 * gehört ins Fenster darunter (Hinweis des Autors 19.12.2026). Server-Renderer, ohne Browser.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LoseSeite } from "./LoseSeite";

const MARKE = { kennung: "fund.seite07", bild: 0 };

describe("lose Buchseite", () => {
  it("zeigt den Vermerk unter dem Brett und keinen Knopf", () => {
    const html = renderToStaticMarkup(
      <LoseSeite marke={MARKE} text="Mit Bleistift darunter: „Ein Springer, zwei Ziele.“" />,
    );
    expect(html).toContain('data-testid="abenteuer-loseseite"');
    expect(html).toContain("„Ein Springer, zwei Ziele.“</figcaption>");
    expect(html).not.toContain("<button");
  });

  it("füllt die Seite mit unleserlichen Zeilen, die Vorleser überspringen", () => {
    const html = renderToStaticMarkup(<LoseSeite marke={MARKE} text="Eine lose Seite." />);
    const bloecke = html.match(/class="abenteuer-seitenzeilen"[^>]*aria-hidden="true"/g) ?? [];
    expect(bloecke).toHaveLength(2);
  });

  it("zeigt ohne Vermerk nur die Seite", () => {
    const html = renderToStaticMarkup(<LoseSeite marke={MARKE} text="Eine lose Seite." />);
    expect(html).not.toContain("figcaption");
  });
});
