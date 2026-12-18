/**
 * Tests für Knopfschicht.tsx: Jedes Feld nennt Bildschirmlesern seine Figur, auch Falke, Bison und
 * Drache, die Märchenfiguren des Schach-Abenteuers (FEN-Buchstaben H, E, D; Rückfrage aus der
 * Reparatur der Oberflächentests, 18.12.2026: „ein Feld mit eingesetztem Drachen liest sich nur als
 * b1“). Server-Renderer, ohne Browser.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { alleFelder, figurenAusFen } from "./geometrie";
import { Knopfschicht } from "./Knopfschicht";
import type { useZiehen } from "./useZiehen";

/** Wischen ohne Wirkung (die Beschriftung braucht es nicht). */
const OHNE_WISCHEN = { ereignisse: {}, klickGilt: () => true } as unknown as Omit<
  ReturnType<typeof useZiehen>,
  "gezogen"
>;

/** Die Beschriftungen aller Felder einer Stellung, Feld → Name. */
function beschriftungen(fen: string): Map<string, string> {
  const html = renderToStaticMarkup(
    <Knopfschicht
      felder={alleFelder(false)}
      figuren={figurenAusFen(fen)}
      ausgewaehlt={null}
      beiFeld={() => undefined}
      greifbar={[]}
      wahl={false}
      wischen={OHNE_WISCHEN}
      gedreht={false}
    />,
  );
  const namen = new Map<string, string>();
  for (const [, feld, name] of html.matchAll(/data-feld="([a-h][1-8])"[^>]*aria-label="([^"]*)"/g))
    if (feld && name) namen.set(feld, name);
  return namen;
}

describe("Knopfschicht: Namen der Felder", () => {
  it("nennt gewöhnliche Figuren und leere Felder", () => {
    const namen = beschriftungen("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1");
    expect(namen.get("e2")).toBe("e2, Bauer (Weiß)");
    expect(namen.get("e8")).toBe("e8, König (Schwarz)");
    expect(namen.get("d4")).toBe("d4");
  });

  it("nennt Drache, Falke und Bison mit Namen und Farbe, auch mit Tasche in der FEN", () => {
    const namen = beschriftungen("rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RDBQKBHR[Ehe] b KQkq - 0 1");
    expect(namen.get("b1")).toBe("b1, Drache (Weiß)");
    expect(namen.get("g1")).toBe("g1, Falke (Weiß)");
    const schwarz = beschriftungen("rebqkbdr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    expect(schwarz.get("b8")).toBe("b8, Bison (Schwarz)");
    expect(schwarz.get("g8")).toBe("g8, Drache (Schwarz)");
  });
});
