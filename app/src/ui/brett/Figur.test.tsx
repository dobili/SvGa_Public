/**
 * Tests der Figur auf dem Brett mit einem Brettstil von außen (Befund des Autors, Drachenfest
 * 13.12.2026): Der eingesetzte Drache stand unsichtbar auf dem Brett, weil Figur.tsx nach dem
 * Pfad im Buchsatz fragte, bevor der Stil zeichnen durfte. Falke, Bison und Drache (H, E, D) gibt
 * es nur als Pixelfiguren des Abenteuers. Läuft in Node mit dem Server-Renderer.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { STILTABELLE, type Brettstilkennung } from "../../abenteuer/brett/brettstile";
import { brettstilvorgabe } from "../../abenteuer/brett/Zeichnung";
import { setzeBrettstil } from "./brettstil";
import { Figur } from "./Figur";

const STIL = Object.keys(STILTABELLE)[0] as Brettstilkennung;
let aufraeumen: (() => void) | null = null;

afterEach(() => {
  aufraeumen?.();
  aufraeumen = null;
});

function zeichne(zeichen: string): string {
  return renderToStaticMarkup(
    <svg>
      <Figur zeichen={zeichen} x={0} y={0} satz="buch" farbe="#000000" />
    </svg>,
  );
}

describe("Figur mit Brettstil des Abenteuers", () => {
  for (const zeichen of ["D", "d", "H", "h", "E", "e"]) {
    it(`zeichnet die Märchenfigur ${zeichen} als Pixelfigur`, () => {
      aufraeumen = setzeBrettstil(brettstilvorgabe(STIL));
      expect(zeichne(zeichen)).toContain("<rect");
    });
  }

  it("zeichnet ohne Stil eine Märchenfigur nicht, eine gewöhnliche schon", () => {
    expect(zeichne("D")).toBe("<svg></svg>");
    expect(zeichne("N")).toContain("<path");
  });
});
