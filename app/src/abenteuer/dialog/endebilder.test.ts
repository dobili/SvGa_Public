/**
 * Das neue Ende (Wunsch des Autors, 1.1.2027, Punkt 22): Feier, Heimfahrt und Ankunft stehen zweimal in Ink,
 * einmal nach dem Abschied (capital-arena-aussen.abschied_ende) und einmal zum Wiedersehen am Brett auf dem
 * Schreibtisch (maple-falls-dachboden.rueckschau). Ink kennt keine Knoten aus anderen Dateien; dieser Test
 * hält beide Fassungen gleich und prüft, dass der Abspann nur nach dem Epilog kommt.
 * Abhängigkeiten: die Ink-Dateien beider Sprachen.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const BILDER = ["endeFeier", "endeHeimfahrt", "endeZuhause"];

function knoten(sprache: string, datei: string, name: string): string {
  const pfad = `../../../../inhalte/abenteuer/dialoge/${sprache}/${datei}.ink`;
  const text = readFileSync(new URL(pfad, import.meta.url), "utf8");
  return text.split(`=== ${name} ===`)[1]?.split("\n=== ")[0] ?? "";
}

/** Die Erzählzeilen vom ersten Feierwort bis zur Ankunft, ohne die Uhr. */
function feierzeilen(text: string): string[] {
  const zeilen = text.split("\n");
  const beginn = zeilen.findIndex((z) => z.includes("#musik:ironwood.feier"));
  const ende = zeilen.findIndex((z) => z.includes("#szenenbild:endeZuhause"));
  return zeilen.slice(beginn, ende + 1).map((z) => z.replace(/ #uhr:\S+/g, ""));
}

describe.each(["de", "en"])("Ende nach dem Finale (%s)", (sprache) => {
  const abschied = knoten(sprache, "capital-arena-aussen", "abschied_ende");
  const rueckschau = knoten(sprache, "maple-falls-dachboden", "rueckschau");

  it("erzählt Feier, Heimfahrt und Ankunft an beiden Stellen gleich", () => {
    expect(feierzeilen(abschied)).toEqual(feierzeilen(rueckschau));
    for (const bild of BILDER) expect(abschied).toContain(`#szenenbild:${bild}`);
  });

  it("zeigt den Abspann nach Lilys Frage und in der Rückschau, nicht nach dem Abschied", () => {
    expect(abschied).not.toContain("zeigeAbspann");
    expect(knoten(sprache, "maple-falls-dachboden", "epilog_lily")).toContain("~ zeigeAbspann()");
    expect(rueckschau).toContain("~ zeigeAbspann()");
  });
});
