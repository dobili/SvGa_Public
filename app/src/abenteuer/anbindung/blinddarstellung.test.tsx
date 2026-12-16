/**
 * Darstellung im Blindschach (blinddarstellung.tsx, Blindwahl.tsx; Wunsch des Autors 14.12.2026):
 * Vorgabe aus den Dialogvariablen und Damesteine in Weiß und Schwarz.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BLIND_DARSTELLUNG, blindvorgabe } from "./blinddarstellung";
import { Damestein } from "./Blindwahl";

describe("Blinddarstellung", () => {
  it("Vorgabe: ohne Angabe ganz blind, sonst die gemerkte Wahl", () => {
    expect(blindvorgabe(undefined)).toBe("blind");
    expect(blindvorgabe({})).toBe("blind");
    expect(blindvorgabe({ [BLIND_DARSTELLUNG]: "damesteine" })).toBe("damesteine");
    expect(blindvorgabe({ [BLIND_DARSTELLUNG]: "unsinn" })).toBe("blind");
  });

  it("Damestein: Großbuchstabe weiß, Kleinbuchstabe schwarz, nie das Figurzeichen", () => {
    const weiss = renderToStaticMarkup(
      <svg>
        <Damestein zeichen="N" x={0} y={0} />
      </svg>,
    );
    const schwarz = renderToStaticMarkup(
      <svg>
        <Damestein zeichen="q" x={0} y={0} />
      </svg>,
    );
    expect(weiss).toContain('data-farbe="w"');
    expect(schwarz).toContain('data-farbe="b"');
    expect(weiss).toContain("brett-figur");
    expect(weiss).not.toContain("N");
  });
});
