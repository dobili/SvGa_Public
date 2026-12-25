/**
 * Dauertest Zeichen der Karten im Spiel (Wunsch des Autors, 10.12.2026: „bei allen Karten, die man
 * ausspielen kann, die irgendwas markieren … sind die ausreichend erläutert für jemanden, der das
 * Buch nicht hat“).
 *
 * Warum: Die Kartenlehre zeigte nur die Zeichen ihres Beispielbretts (Sieben Warnsignale: W1, W2,
 * W6), im Spiel setzen die Karten aber mehr: die Faktorenwaage Pfeile, die Schlüsselfelder den
 * Königszug, Was droht? einen blauen Pfeil. Der Test spielt jede Werkzeugkarte auf einer Auswahl
 * der Buchabbildungen (jede dritte Abbildung, beide Farben, wie im Spiel über werkzeugkarte) und
 * meldet jedes Zeichen und jede Kennung, die die vollständige Erklärung der Karte
 * (anbindung/kartenzeichen.ts) nicht kennt. Karten mit eigener Anzeige prüft er an ihren Bildern
 * (Gefahrenradar, Was droht?). Ziel und Obergrenze: 0 Befunde.
 * Abhilfe: Stichwort in ui/werkzeuge/legenden.ts, Kennung in ui/werkzeuge/kennungen.ts oder Zeile
 * in ANZEIGEN (kartenzeichen.ts).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import kartendatei from "../../../../inhalte/abenteuer/karten.json";
import type { Kartensorte } from "../schnittstelle/karten";
import { gefahrenradar } from "./gefahrenradar";
import { hatSpieltext } from "../texte/texte";
import { kartenzeichen, spielquelle, werkzeugeDerKarte } from "./kartenzeichen";
import { drohungsanzeige, werkzeugkarte } from "./kartenwirkungen";
import { unerklaert } from "./zeichenerklaerung";

const SORTEN = kartendatei.karten as unknown as Kartensorte[];
const FARBEN = { eigen: "Weiß", gegner: "Schwarz" };
/** Jede dritte Abbildung: genug Vielfalt, ohne den Lauf lang zu machen. */
const SCHRITT = 3;
const KAPITEL = 13;

/** Die FEN einer Auswahl der Buchabbildungen (Kapitel 0 bis 12, aus den App-Daten). */
function buchstellungen(): string[] {
  const fens: string[] = [];
  for (let k = 0; k < KAPITEL; k += 1) {
    const datei = new URL(
      `../../../public/daten/de/a1/kap${String(k).padStart(2, "0")}.json`,
      import.meta.url,
    );
    const kapitel = JSON.parse(readFileSync(datei, "utf8")) as {
      abbildungen: { fen: string }[];
    };
    fens.push(...kapitel.abbildungen.map((a) => a.fen));
  }
  return fens.filter((_, i) => i % SCHRITT === 0);
}

describe("Zeichen der Karten im Spiel", () => {
  it("jedes Zeichen jeder Werkzeugkarte ist in ihrer Erklärung (0 Befunde)", () => {
    const befunde = new Set<string>();
    const stellungen = buchstellungen();
    for (const sorte of SORTEN) {
      for (const werkzeug of werkzeugeDerKarte(sorte.wirkung)) {
        const quelle = spielquelle(sorte.wirkung, FARBEN, werkzeug);
        if (!quelle) continue;
        for (const fen of stellungen)
          for (const eigene of ["white", "black"] as const)
            for (const offen of unerklaert(
              werkzeugkarte(fen, werkzeug, eigene).markierungen,
              quelle,
            ))
              befunde.add(`${sorte.kennung} (${werkzeug}): ${offen}`);
      }
    }
    expect([...befunde]).toEqual([]);
  }, 120_000);

  it("Gefahrenradar und Was droht? erklären ihre Zeichen", () => {
    const radar = SORTEN.find((s) => s.wirkung.art === "gefahrenradar");
    const droht = SORTEN.find((s) => s.wirkung.art === "drohung");
    if (!radar || !droht) throw new Error("Karten fehlen in karten.json");
    // Der Springer e5 hängt: Schwarz schlägt ihn mit dem Bauern d6.
    const bild = gefahrenradar("4k3/8/3p4/4N3/8/8/8/4K3 w - - 0 1", "white");
    const radarquelle = spielquelle(radar.wirkung, FARBEN);
    expect(bild.markierungen.length).toBeGreaterThan(0);
    expect(radarquelle && unerklaert(bild.markierungen, radarquelle)).toEqual([]);
    const drohquelle = spielquelle(droht.wirkung, FARBEN);
    const echt = drohungsanzeige("6k1/8/8/8/8/8/4q3/6K1 b - - 0 1", "e2e1", "droht");
    const ruhig = drohungsanzeige("4k3/8/8/8/8/8/8/4K3 b - - 0 1", "e8f7", "ruhig");
    expect(
      drohquelle && unerklaert([...echt.markierungen, ...ruhig.markierungen], drohquelle),
    ).toEqual([]);
  });

  it("jede Karte, die etwas markiert, hat eine vollständige Erklärung für die Kartenlehre", () => {
    const markierend = new Set(
      "fingerzeig fluestern mentorzug gefahrenradar drohung werkzeug".split(" "),
    );
    const ohne = SORTEN.filter((s) => markierend.has(s.wirkung.art))
      .filter((s) =>
        kartenzeichen(s.wirkung, FARBEN).every((g) => g.erklaerung.zeichen.length === 0),
      )
      .map((s) => s.kennung);
    expect(ohne).toEqual([]);
  });

  it("Sieben Warnsignale erklären alle sieben Signale mit ganzem Satz", () => {
    const sorte = SORTEN.find((s) => s.kennung === "warnsignale");
    const gruppen = sorte ? kartenzeichen(sorte.wirkung, FARBEN) : [];
    const kennungen = gruppen.flatMap((g) => g.erklaerung.kennungen);
    expect(kennungen.map((k) => k.kennung)).toEqual(["W1", "W2", "W3", "W4", "W5", "W6", "W7"]);
    expect(kennungen.every((k) => (k.lang ?? "").length > 20)).toBe(true);
  });

  it("jede Werkzeugkarte mit Fachbegriffen in ihren Sätzen erklärt sie (kartenbegriffe)", () => {
    // Abzählen und Röntgenblick sagen nur Züge und Zahlen; alle anderen nennen Begriffe des
    // Buches („Regel 2“, „Planfragen“, „Erkennungsbild“).
    const ohneBegriffe = new Set(["abzaehlen", "roentgenblick"]);
    const fehlt = SORTEN.filter((s) => s.wirkung.art === "werkzeug")
      .filter((s) => !ohneBegriffe.has(s.kennung))
      .filter((s) => !hatSpieltext(`kartenbegriffe.${s.kennung}`))
      .map((s) => s.kennung);
    expect(fehlt).toEqual([]);
  });
});
