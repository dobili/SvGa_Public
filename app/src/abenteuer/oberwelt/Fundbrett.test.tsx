/**
 * Tests für Fundbrett.tsx, fundanzeige.ts und die Fundliste (Paket „Buchseiten“, 19.12.2026): Eine
 * lose Seite mit Stellung zeigt ein kleines Brett auf Papier, ohne Titel, Kapitel, Bildunterschrift
 * oder Abbildungskennung; das Fund-Fenster bekommt es über die Bildangabe „brett:<FEN>“.
 * Server-Renderer, ohne Browser.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Fundbrett } from "./Fundbrett";
import { fundmeldungsbild, stellungDerMeldung } from "./fundanzeige";
import { Meldungsleiste } from "./Meldungsleiste";

const FEN = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
const SEITE = {
  kennung: "seite03",
  bild: "bilder/fund-seite03.webp",
  brett: { fen: FEN, abbildung: "4.12" },
};

describe("Fundbrett", () => {
  it("zeichnet das Brett auf dem Blatt, ohne Unterschrift und ohne Abbildungskennung", () => {
    const html = renderToStaticMarkup(<Fundbrett fen={FEN} />);
    expect(html).toContain('data-testid="abenteuer-fundbrett"');
    expect(html).toContain("brett-figur");
    expect(html).not.toContain("figcaption");
    expect(html).not.toContain("4.12");
    expect(html).not.toMatch(/Abb\.|Kapitel|Abbildung/);
  });

  it("klein für die Zeile der Sammlung und der Fensterbank", () => {
    expect(renderToStaticMarkup(<Fundbrett fen={FEN} klein />)).toContain(
      "abenteuer-fundbrett-klein",
    );
  });
});

describe("Fund-Fenster", () => {
  it("eine lose Seite reist als „brett:<FEN>“, andere Funde mit ihrem Bild", () => {
    expect(fundmeldungsbild(SEITE)).toBe(`brett:${FEN}`);
    expect(fundmeldungsbild({ kennung: "kompass", bild: "bilder/fund-kompass.webp" })).toBe(
      "bilder/fund-kompass.webp",
    );
    expect(stellungDerMeldung(`brett:${FEN}`)).toBe(FEN);
    expect(stellungDerMeldung("bilder/fund-kompass.webp")).toBeNull();
    expect(stellungDerMeldung(null)).toBeNull();
  });

  it("die Meldung zeigt das Brett statt eines Bildes", () => {
    const nichts = () => undefined;
    const html = renderToStaticMarkup(
      <Meldungsleiste text="Gefunden" bild={`brett:${FEN}`} beiSchliessen={nichts} />,
    );
    expect(html).toContain('data-testid="abenteuer-fundbrett"');
    expect(html).not.toContain("abenteuer-fundbild");
  });
});
