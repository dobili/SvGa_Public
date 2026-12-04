/**
 * Tests für useDaten: Schon geladene Daten stehen beim nächsten Einhängen sofort bereit
 * (Messung 4.12.2026: Die Heute-Karte erschien einen Moment nach der Kapitelliste und schob sie
 * nach unten). Die Tests laufen in Node ohne Browser; der Server-Renderer zeigt das erste Zeichnen,
 * also genau den Zustand, der über die Verschiebung entscheidet.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { anfang, merkeGeladen, useDaten } from "./useDaten";

/** Zeigt den Ladezustand eines Schlüssels als Text. */
function Anzeige({ schluessel }: { schluessel: string }) {
  const zustand = useDaten(() => Promise.resolve("neu"), schluessel);
  return <p>{zustand.art === "fertig" ? `fertig:${zustand.wert}` : zustand.art}</p>;
}

describe("useDaten", () => {
  it("beginnt ohne geladenen Wert mit „lädt“", () => {
    expect(anfang("probe-leer")).toEqual({ art: "laedt" });
    expect(renderToStaticMarkup(<Anzeige schluessel="probe-leer" />)).toBe("<p>laedt</p>");
  });

  it("zeigt einen schon geladenen Wert beim ersten Zeichnen", () => {
    merkeGeladen("probe-da", "alt");
    expect(anfang<string>("probe-da")).toEqual({ art: "fertig", wert: "alt" });
    expect(renderToStaticMarkup(<Anzeige schluessel="probe-da" />)).toBe("<p>fertig:alt</p>");
  });
});
