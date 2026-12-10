/** Ambrose flüstert am Brett (Tischblase.tsx; Durchlauf 9.12.2026, S5 Punkt 8). */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Tischblase } from "./Tischblase";
import { LEERE_BLASEN, type Blasenzeile } from "./tischblasen";
import { TischKontext } from "./tischkontext";

const zeile = (geist: boolean): Blasenzeile => ({
  schluessel: "z1",
  lage: "unten",
  sprecher: null,
  name: geist ? "Ambrose" : "Marco",
  text: "Der Läufer hängt.",
  stimmung: null,
  geist,
  vorrang: "tisch",
  testid: "abenteuer-moment",
});

function zeige(z: Blasenzeile) {
  const steuerung = {
    stand: { ...LEERE_BLASEN, unten: [z] },
    zeige: () => {},
    schliesse: () => {},
  };
  return renderToStaticMarkup(
    <TischKontext value={steuerung}>
      <Tischblase lage="unten" />
    </TischKontext>,
  );
}

describe("Tischblase", () => {
  it("Ambrose flüstert: „nur du hörst ihn“ und kursiver Ton", () => {
    const html = zeige(zeile(true));
    expect(html).toContain("nur du hörst ihn");
    expect(html).toContain('data-ton="fluestern"');
  });

  it("der Gegner spricht laut", () => {
    const html = zeige(zeile(false));
    expect(html).toContain("Marco");
    expect(html).not.toContain("nur du hörst ihn");
    expect(html).not.toContain("data-ton");
  });
});
