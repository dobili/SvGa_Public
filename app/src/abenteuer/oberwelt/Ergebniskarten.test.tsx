/**
 * Tests der Hinweise zur Wertung auf der Ergebniskarte (Wunsch des Autors, 8.12.2026): Revanche,
 * Karte, App-Wertung erscheinen mit ihrem Text; ohne Hinweise kein Absatz. Server-Renderer.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Wertungshinweis } from "../regeln/wertungshinweis";
import type { Partieergebnis } from "../schnittstelle/partie";
import { Partieergebniskarte } from "./Ergebniskarten";

const SIEG = { ausgang: "sieg" } as unknown as Partieergebnis;

function zeichne(hinweise?: readonly Wertungshinweis[]): string {
  return renderToStaticMarkup(
    <Partieergebniskarte
      ergebnis={SIEG}
      gegner="Tom"
      club={null}
      neueNadel={null}
      kipppunkt={null}
      {...(hinweise ? { hinweise } : {})}
      beiWiedereinstieg={() => undefined}
      beiWeiter={() => undefined}
    />,
  );
}

describe("Hinweise zur Wertung", () => {
  it("zeigt Revanche und App-Wertung", () => {
    const html = zeichne(["revanche", "app"]);
    expect(html).toContain("Revanche: Diesmal gibt es keine Münzen");
    expect(html).toContain("zählt auch für deine Wertung in der App");
  });

  it("sagt, dass ein Sieg mit Karte nicht zählt", () => {
    expect(zeichne(["karte"])).toContain("zählt dieser Sieg nicht für deine Spielstärke");
  });

  it("zeigt ohne Hinweise keinen", () => {
    expect(zeichne()).not.toContain("abenteuer-ergebnis-hinweis");
  });
});
