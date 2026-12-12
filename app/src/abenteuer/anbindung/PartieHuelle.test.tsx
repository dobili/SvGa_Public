/**
 * Tests der Spielhülle mit Märchenfiguren: Nach dem Neuladen mitten im Drachenfest (Summit City)
 * sind die Regeln über ffish noch nicht geladen. Die Hülle zeigt dann „Das Brett wird aufgebaut“,
 * statt die Stellung zu rechnen und mit „Märchenregeln nicht geladen“ abzustürzen (Durchlauf nach
 * dem Abspann, 11.12.2026).
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { maerchenregelnGeladen } from "../../spiel/varianten/maerchenregeln";

vi.mock("../../speicher/speicher", async (original) => {
  const echt = await original<typeof import("../../speicher/speicher")>();
  const { leereDaten } = await import("../../speicher/format");
  const { DRACHE_START } = await import("../../spiel/varianten/maerchenfiguren");
  const daten = leereDaten(new Date(0));
  // Drachenfest mit zwei gespielten Zügen, wie der Speicher es nach dem Neuladen hält.
  const partie = {
    id: "p-drache",
    begonnen: "2026-12-11T09:50:00.000Z",
    einstellung: {
      startFen: DRACHE_START,
      eigeneFarbe: "white",
      stufe: 3,
      stufenJePhase: { eroeffnung: 3, mittelspiel: 3, endspiel: 3 },
      uhr: null,
      ruecknahmeErlaubt: false,
      abbildung: null,
      gegner: "engine",
      bot: null,
      stilname: "angreifer",
      hilfen: { symbole: false, werkzeuge: false },
      gewertet: false,
      eroeffnung: null,
      abenteuer: { kennung: "summitCity.drachenfest#1", variante: "drache" },
    },
    zuege: [
      { san: "Nf3", von: "leser", quelle: "leser", fehler: null, verlust: 0, stufe: 3 },
      { san: "Nf6", von: "engine", quelle: "engine", fehler: null, verlust: 0, stufe: 3 },
    ],
    ruecknahmen: 0,
    uhr: null,
    ende: null,
  };
  const zustand = {
    daten: { ...daten, spiel: { ...daten.spiel, laufend: partie } },
    geladen: true,
    fehler: null,
    dauerhaft: null,
  };
  return { ...echt, useSpeicher: <T,>(auswahl: (z: typeof zustand) => T) => auswahl(zustand) };
});
import { PartieHuelle } from "./PartieHuelle";

describe("Spielhülle mit Märchenfiguren nach dem Neuladen", () => {
  it("wartet auf die Regeln, statt die Stellung ohne sie zu rechnen", () => {
    expect(maerchenregelnGeladen()).toBe(false);
    const html = renderToStaticMarkup(<PartieHuelle wert="p-drache" />);
    expect(html).toContain("Das Brett wird aufgebaut");
  });
});
