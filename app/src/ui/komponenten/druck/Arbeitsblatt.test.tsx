/**
 * Tests des Arbeitsblattes (Funktion C): Seiten, Diagramme, Seite am Zug, Lösungsseite, Quelle.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Blattaufgabe } from "../../../druck/arbeitsblatt";
import { grundwahl } from "../../../druck/druckwahl";
import { Arbeitsblatt } from "./Arbeitsblatt";
import { aufgabenkopf } from "./drucktexte";

/** Eine Taktikaufgabe wie aus Abb. 7.6 (Spieß, Schwarz am Zug). */
function aufgabe(nummer: number, lichess = false): Blattaufgabe {
  return {
    art: "taktik",
    kennung: `taktik-${nummer}`,
    abbildung: lichess ? null : "7.6",
    uebung: null,
    stellung: { fen: "7r/6k1/8/8/8/8/8/R3K3 b - - 0 1", pfeile: [], felder: [] },
    amZug: "b",
    aufgabe: [],
    loesung: [{ art: "text", text: "1... Th1+ 2. Kd2 Txa1", stil: "fett" }],
    motiv: "spiess",
    mattbild: null,
    lichess,
  };
}

describe("Arbeitsblatt", () => {
  it("verteilt sieben Aufgaben auf zwei Seiten und hängt die Lösungen an", () => {
    const aufgaben = Array.from({ length: 7 }, (_, i) => aufgabe(i + 1, i === 6));
    const html = renderToStaticMarkup(
      <Arbeitsblatt aufgaben={aufgaben} wahl={grundwahl("taktik")} ueberschrift="Taktik" />,
    );
    expect(html.match(/data-testid="druckseite"/g)).toHaveLength(2);
    expect(html.match(/<svg class="druckbrett"/g)).toHaveLength(7);
    expect(html).toContain("Schwarz am Zug");
    expect(html).toContain("Finde die beste Fortsetzung.");
    expect(html).toContain('data-testid="druckloesungen"');
    expect(html).toContain("1... Th1+ 2. Kd2 Txa1");
    expect(html).toContain("(Spieß)");
    // Eine Mattaufgabe ohne Motiv nennt ihr Mattbild.
    const matt = { ...aufgabe(8), motiv: null, mattbild: "grundreihe" as const };
    const mitMatt = renderToStaticMarkup(
      <Arbeitsblatt aufgaben={[matt]} wahl={grundwahl("taktik")} ueberschrift="Taktik" />,
    );
    expect(mitMatt).toContain("(Grundreihenmatt)");
    // Quelle auf jeder Seite, mit Lichess-Lizenz, weil eine Aufgabe von dort kommt.
    expect(html.match(/data-testid="druckquelle"/g)).toHaveLength(3);
    expect(html).toContain("Schach von Grund auf");
    expect(html).toContain("CC0");
    // Keine Knöpfe auf dem Blatt.
    expect(html).not.toContain("<button");
  });

  it("lässt die Lösungsseite weg, wenn sie nicht gewählt ist", () => {
    const html = renderToStaticMarkup(
      <Arbeitsblatt
        aufgaben={[aufgabe(1)]}
        wahl={{ ...grundwahl("taktik"), loesungen: false }}
        ueberschrift="Taktik"
      />,
    );
    expect(html).not.toContain("druckloesungen");
    expect(html).not.toContain("CC0");
  });

  it("schreibt den Kopf jeder Aufgabe", () => {
    expect(aufgabenkopf(3, { ...aufgabe(1), uebung: 23, abbildung: "5.45" })).toBe(
      "3. Übung 23 · Abb. 5.45",
    );
    expect(aufgabenkopf(5, aufgabe(5, true))).toBe("5. Lichess");
    expect(aufgabenkopf(4, { ...aufgabe(4), abbildung: null })).toBe("4.");
  });
});
