/**
 * Märchenfiguren auf dem Brett des Abenteuers: Falke (H), Bison (E) und Drache (D) erscheinen als
 * Pixelfigur des Brettstils, auch auf Brettern mit gezeichneten Bildern ohne eigene Märchenbilder.
 *
 * Warum: Befund des Autors 13.12.2026 (beta 0.3.208, Drachenfest Summit City): Nach der Wahl
 * „Drache“ beim Zug von der Grundreihe stand der Drache in der Stellung, aber nicht auf dem Brett.
 * Figur.tsx brach vor dem Brettstil ab, weil es für „D“ keine Buchpfade gibt. Die Variantenprobe
 * (tests/durchlauf/variantenprobe.spec.ts) zeigte es im echten Brett: Tasche leer, Feld leer.
 * Regel: Kapitel 0 kennt keine Märchenfiguren; die Regeln stehen in spiel/varianten/maerchenfiguren.ts.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Brettstilvorgabe } from "../../ui/brett/brettstil";
import { Figur } from "../../ui/brett/Figur";
import { bildvorgabe } from "./Bilderzeichnung";
import { brettstilvorgabe } from "./Zeichnung";

/** Der Stil, den das vorgetäuschte useBrettstil liefert (in der App setzt ihn die Partie). */
let stil: Brettstilvorgabe | null = null;

vi.mock("../../ui/brett/brettstil", async (original) => ({
  ...(await original<typeof import("../../ui/brett/brettstil")>()),
  useBrettstil: () => stil,
}));

/** Zeichnet eine Figur auf a8 und gibt das SVG als Text zurück. */
function zeichne(zeichen: string): string {
  return renderToStaticMarkup(
    <svg>
      <Figur zeichen={zeichen} x={0} y={0} satz="buch" farbe="#000000" />
    </svg>,
  );
}

const MAERCHEN = ["H", "E", "D", "h", "e", "d"];

describe("Märchenfiguren auf dem Brett des Abenteuers", () => {
  it.each(MAERCHEN)("zeichnet %s als Pixelfigur des Stils", (zeichen) => {
    stil = brettstilvorgabe("schiefer");
    expect(zeichne(zeichen)).toContain("<rect");
  });

  it.each(MAERCHEN)("zeichnet %s auf gezeichnetem Brett ohne eigenes Bild als Pixelfigur", (z) => {
    stil = bildvorgabe("schiefer", { brett: "blob:brett", figuren: { K: "blob:K" }, farben: null });
    const svg = zeichne(z);
    expect(svg).toContain("<rect");
    expect(svg).not.toContain("<image");
  });

  it("zeichnet gewöhnliche Figuren weiter als Bild des Satzes", () => {
    stil = bildvorgabe("schiefer", { brett: "blob:brett", figuren: { K: "blob:K" }, farben: null });
    expect(zeichne("K")).toContain('href="blob:K"');
  });

  it("zeichnet ohne Brettstil (Buch) keine Märchenfigur und keinen Fehler", () => {
    stil = null;
    expect(zeichne("D")).toBe("<svg></svg>");
    expect(zeichne("N")).toContain("<path");
  });
});
