/**
 * Tests der Hinweise zur Wertung auf der Ergebniskarte (Wunsch des Autors, 8.12.2026): Revanche,
 * Karte, App-Wertung erscheinen mit ihrem Text; ohne Hinweise kein Absatz. Dazu der Platz für
 * den Knopf „Teilen“ nach einem gewonnenen Clubkampf: Er ändert die Hauptknöpfe nicht.
 * Server-Renderer.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Wertungshinweis } from "../regeln/wertungshinweis";
import type { Kipppunkt, Partieergebnis } from "../schnittstelle/partie";
import type { Teilbildplan } from "../teilen/teilbildplan";
import { Partieergebniskarte } from "./Ergebniskarten";

const SIEG = { ausgang: "sieg" } as unknown as Partieergebnis;

const PLAN = { satz: "Kim hat Tom besiegt." } as unknown as Teilbildplan;

function zeichne(hinweise?: readonly Wertungshinweis[], teilbild?: Teilbildplan): string {
  return renderToStaticMarkup(
    <Partieergebniskarte
      ergebnis={SIEG}
      gegner="Tom"
      club={null}
      neueNadel={null}
      kipppunkt={null}
      {...(hinweise ? { hinweise } : {})}
      {...(teilbild ? { teilbild } : {})}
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

describe("Knopf „Teilen“ auf der Ergebniskarte", () => {
  it("hat ohne Plan keine Kopfzeile", () => {
    expect(zeichne()).not.toContain("abenteuer-ergebnis-kopf");
  });

  it("stellt mit Plan nur die Kopfzeile dazu; „Weiter“ bleibt letzter Knopf der Karte", () => {
    const ohne = zeichne();
    const mit = zeichne(undefined, PLAN);
    expect(mit).toContain('<div class="abenteuer-ergebnis-kopf"><p><strong>Gewonnen gegen Tom!');
    expect(
      mit.replace('<div class="abenteuer-ergebnis-kopf">', "").replace("</p></div>", "</p>"),
    ).toBe(ohne);
    expect(mit).toMatch(/<button[^>]*class="knopf-haupt"[^>]*>Weiter<\/button><\/div><\/section>$/);
  });
});

describe("Wiedereinstieg mit Sanduhr (R25, Kartenprobe 25.12.2026)", () => {
  const KIPPPUNKT = { halbzug: 26, fen: "" } as unknown as Kipppunkt;
  const mitKnopf = (sanduhr: boolean) =>
    renderToStaticMarkup(
      <Partieergebniskarte
        ergebnis={{ ausgang: "niederlage" } as unknown as Partieergebnis}
        gegner="Coach Delgado"
        club={null}
        neueNadel={null}
        kipppunkt={KIPPPUNKT}
        beiWiedereinstieg={() => undefined}
        {...(sanduhr ? { beiSanduhr: () => undefined } : {})}
        beiWeiter={() => undefined}
      />,
    );

  it("zeigt den zweiten Knopf mit „Gold bleibt möglich“ nur, wo es ihn gibt", () => {
    expect(mitKnopf(true)).toContain("Mit Sanduhr ab hier");
    expect(mitKnopf(true)).toContain("Gold bleibt möglich");
    expect(mitKnopf(false)).not.toContain("Sanduhr");
    expect(mitKnopf(false)).toContain("Noch einmal von Zug 14");
  });
});
