/**
 * Tests von Gegnergalerie und Erfolgsübersicht (6.12.2026) mit dem Server-Renderer: Schattenriss
 * ohne Namen, Bilanz und Revanche nur für Getroffene, geheime offene Erfolge nur als „???“.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Erfolgsuebersicht } from "../anbindung/Erfolgsuebersicht";
import { partieGegen } from "../regeln/erfolge.testhilfe";
import { ERFOLGE, erfolgstext } from "../regeln/erfolgsliste";
import { leererStand, SPIELDATEN } from "../regeln/sammlung.testhilfe";
import { tSpiel } from "../texte/texte";
import { Gegnergalerie } from "./Gegnergalerie";

describe("Gegnergalerie", () => {
  it("zeigt Getroffene mit Bilanz und Revanche, die anderen als Schattenriss ohne Namen", () => {
    const stand = {
      ...leererStand(),
      protokoll: [
        partieGegen("ironwood.bigJoe", "sieg"),
        partieGegen("ironwood.bigJoe", "niederlage"),
      ],
    };
    const html = renderToStaticMarkup(
      <Gegnergalerie stand={stand} daten={SPIELDATEN} beiRevanche={() => undefined} />,
    );
    expect(html).toContain(tSpiel("galerie.bilanz", { siege: 1, remis: 0, niederlagen: 1 }));
    expect(html.match(/data-testid="abenteuer-revanche"/g)).toHaveLength(1);
    expect(html).toContain('data-getroffen="nein"');
    // Kein Name eines Ungetroffenen im Dokument, etwa der Rivale.
    expect(html).not.toContain(tSpiel("figur.victor.name"));
  });
});

describe("Erfolgsübersicht", () => {
  it("zeigt den Stand und verdeckt offene geheime Erfolge", () => {
    const html = renderToStaticMarkup(<Erfolgsuebersicht />);
    expect(html).toContain(tSpiel("erfolge.stand", { anzahl: 0, gesamt: ERFOLGE.length }));
    expect(html).toContain(tSpiel(erfolgstext("ersterSieg", "titel")));
    expect(html).not.toContain(tSpiel(erfolgstext("abspann", "titel")));
    expect(html).toContain(tSpiel("erfolge.geheim"));
  });
});
