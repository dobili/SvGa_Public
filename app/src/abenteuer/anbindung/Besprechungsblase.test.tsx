/**
 * Tests der Blase der Partiebesprechung (Besprechungsblase.tsx, Wunsch des Autors 8.12.2026):
 * Ambrose steht bei jedem Halbzug, die Höhe folgt dem längsten Satz und ist mit und ohne Satz
 * dieselbe. Server-Renderer (das Porträt lädt erst im Browser, hier zählt die Geist-Erscheinung); die Höhe zeigt sich am unsichtbaren Maßsatz, der beide Male gleich ist.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Besprechungsblase } from "./Besprechungsblase";
import { laengsterSatz, RUHIGE_ZEILE } from "./besprechungstexte";

const LANG = "Hier hast du den Springer stehen lassen, und Ward hat ihn sofort genommen.";
const MASS = laengsterSatz(["Schau mal.", LANG, ""]);

/** Der Maßsatz, der die Höhe bestimmt. */
function massAus(html: string): string {
  return /data-testid="besprechung-mass"[^>]*>(.*?)<\/p>/.exec(html)?.[1] ?? "";
}

describe("Besprechungsblase", () => {
  it("nimmt den längsten Satz als Maß", () => {
    expect(MASS).toBe(LANG);
    expect(laengsterSatz([])).toBe(RUHIGE_ZEILE);
  });

  it("hat mit und ohne Satz dieselbe Höhe und zeigt Ambrose", () => {
    const mit = renderToStaticMarkup(
      <Besprechungsblase text="Schau mal." ruhig="3. Sf3" mass={MASS} mitAmbrose />,
    );
    const ohne = renderToStaticMarkup(
      <Besprechungsblase text="" ruhig="3. Sf3" mass={MASS} mitAmbrose />,
    );
    expect(massAus(mit)).toContain(LANG);
    expect(massAus(ohne)).toBe(massAus(mit));
    for (const html of [mit, ohne]) expect(html).toContain('data-erscheinung="geist"');
    expect(ohne).toContain('data-ruhig="ja"');
    expect(ohne).toContain("3. Sf3");
    expect(mit).not.toContain("data-ruhig");
  });

  it("zeigt am Anfang ohne Zug die ruhige Zeile", () => {
    const html = renderToStaticMarkup(
      <Besprechungsblase text="" ruhig="" mass={MASS} mitAmbrose={false} />,
    );
    expect(html).toContain(RUHIGE_ZEILE);
  });
});
