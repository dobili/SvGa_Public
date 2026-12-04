/**
 * Tests der Freischaltregeln für Extras (training/extras.ts, Gamifizierung P7): Stufen, Orden,
 * „nie wegnehmen“ und Vollständigkeit der Liste.
 */
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  bedingungErfuellt,
  EXTRAARTEN,
  EXTRAS,
  extrasDerArt,
  extraZu,
  freieExtras,
  sperre,
  type Extralage,
  type Ordengruppe,
} from "./extras";

function lage(
  stufe: number,
  gruppen: readonly Ordengruppe[] = [],
  themenstufen: Extralage["themenstufen"] = {},
): Extralage {
  return { stufe, volleOrdengruppen: new Set(gruppen), themenstufen, abenteuerfunde: new Set() };
}

describe("Freischaltregeln", () => {
  it("Stufe 1 schaltet nichts frei", () => {
    expect(freieExtras(lage(1)).size).toBe(0);
  });

  it("Stufe 2 bringt die Konfettifarben, Stufe 3 den Bronzerahmen", () => {
    expect([...freieExtras(lage(2))]).toEqual(["konfetti-bunt"]);
    expect([...freieExtras(lage(3))].sort()).toEqual(["konfetti-bunt", "rahmen-bronze"]);
  });

  it("Ringe kommen bei Stufe 3, 6 und 9, der Königsrahmen bei 10", () => {
    const ab = extrasDerArt("rahmen")
      .filter((e) => e.bedingung.art === "stufe" && !e.schmuck)
      .map((e) => (e.bedingung.art === "stufe" ? e.bedingung.ab : 0));
    expect(ab).toEqual([3, 6, 9]);
    expect(freieExtras(lage(10)).has("rahmen-krone")).toBe(true);
    expect(freieExtras(lage(9)).has("rahmen-gold")).toBe(true);
    expect(freieExtras(lage(8)).has("rahmen-gold")).toBe(false);
  });

  it("Figurensatz Gold ab Stufe 5", () => {
    expect(freieExtras(lage(4)).has("figuren-gold")).toBe(false);
    expect(freieExtras(lage(5)).has("figuren-gold")).toBe(true);
  });

  it("Brett Nacht und Gold nur mit allen Orden der Buchteile, nicht über die Stufe", () => {
    expect(freieExtras(lage(10)).has("brett-nacht-gold")).toBe(false);
    expect(freieExtras(lage(1, ["buchteile"]))).toEqual(
      new Set(["brett-nacht-gold", "titel-buecherwurm"]),
    );
    expect(bedingungErfuellt({ art: "orden", gruppe: "buchteile" }, lage(1, ["buchteile"]))).toBe(
      true,
    );
  });
});

describe("Sperre und nie wegnehmen", () => {
  it("gesperrt nur, wenn ein Extra dahinter steht und die Bedingung fehlt", () => {
    expect(sperre("figuren", "gold", "buch", lage(4))?.kennung).toBe("figuren-gold");
    expect(sperre("figuren", "gold", "buch", lage(5))).toBeUndefined();
    expect(sperre("figuren", "klassisch-cburnett", "buch", lage(1))).toBeUndefined();
  });

  it("ein gewähltes Extra bleibt frei, auch ohne Bedingung (Sicherung aus einer anderen App)", () => {
    expect(sperre("brett", "nacht-gold", "nacht-gold", lage(1))).toBeUndefined();
  });

  it("extraZu findet nur Werte der passenden Art", () => {
    expect(extraZu("rahmen", "gold")?.kennung).toBe("rahmen-gold");
    expect(extraZu("figuren", "gold")?.kennung).toBe("figuren-gold");
    expect(extraZu("brett", "gold")).toBeUndefined();
  });
});

describe("Liste der Extras", () => {
  it("Kennungen sind eindeutig, je Art und Wert nur ein Extra", () => {
    const kennungen = EXTRAS.map((e) => e.kennung);
    expect(new Set(kennungen).size).toBe(kennungen.length);
    const paare = EXTRAS.map((e) => `${e.art}:${e.wert}`);
    expect(new Set(paare).size).toBe(paare.length);
  });

  it("jede Art hat mindestens ein Extra und jedes Extra ein Bild", () => {
    for (const art of EXTRAARTEN) expect(extrasDerArt(art).length).toBeGreaterThan(0);
    // Porträts liegen im privaten Paket (PNG), alle anderen Bilder sind eigene SVG oder
    // gezeichnete WebP (4.12.2026) mit dem eigenen SVG als Rückfall.
    for (const e of EXTRAS) {
      if (e.art === "portraet") expect(e.bild).toMatch(/\.png$/);
      else if (e.rueckfall) expect([e.bild, e.rueckfall]).toEqual([
        expect.stringMatching(/^extras\/bilder\/.+\.webp$/),
        expect.stringMatching(/\.svg$/),
      ]);
      else expect(e.bild).toMatch(/\.svg$/);
    }
  });

  it("jedes Bild und jeder Rückfall liegt unter public/", () => {
    const fehlend = EXTRAS.filter((e) => e.art !== "portraet")
      .flatMap((e) => [e.bild, e.rueckfall ?? e.bild])
      .filter((pfad) => !existsSync(new URL(`../../public/${pfad}`, import.meta.url)));
    expect(fehlend).toEqual([]);
  });
});

describe("Titel aus der Meisterschaft (P3)", () => {
  const gold = (praefix: string, anzahl: number) =>
    Object.fromEntries(
      Array.from({ length: anzahl }, (_, i) => [`${praefix}:thema${i}`, "gold" as const]),
    );

  it("„Taktiker“ erst mit fünf Taktikmotiven in Gold", () => {
    expect(freieExtras(lage(1, [], gold("taktik", 4))).has("titel-taktiker")).toBe(false);
    expect(freieExtras(lage(1, [], gold("taktik", 5))).has("titel-taktiker")).toBe(true);
  });

  it("Gold in anderen Trainern zählt nicht für „Taktiker“", () => {
    expect(freieExtras(lage(1, [], gold("endspiel", 5))).has("titel-taktiker")).toBe(false);
    expect(freieExtras(lage(1, [], gold("endspiel", 3))).has("titel-endspielkenner")).toBe(true);
  });

  it("Silber reicht nicht", () => {
    const silber = { ...gold("taktik", 4), "taktik:x": "silber" as const };
    // Über die Kennung, nicht die Position: Neue Einträge (brett-pavillon) verschieben die Liste.
    const taktiker = EXTRAS.find((e) => e.kennung === "titel-taktiker");
    if (!taktiker) throw new Error("titel-taktiker fehlt");
    expect(bedingungErfuellt(taktiker.bedingung, lage(1, [], silber))).toBe(false);
  });

  it("ein Fund im Schach-Abenteuer schaltet den Pavillon frei", () => {
    expect(freieExtras(lage(1)).has("brett-pavillon")).toBe(false);
    const mitFund = { ...lage(1), abenteuerfunde: new Set(["pavillonspringer"]) };
    expect(freieExtras(mitFund).has("brett-pavillon")).toBe(true);
  });
});

describe("Extras des Schach-Abenteuers", () => {
  it("sind ohne Spielstand unsichtbar, mit Spielstand da", async () => {
    const { EXTRAS, sichtbareExtras } = await import("./extras");
    const lage = {
      stufe: 1,
      volleOrdengruppen: new Set<never>(),
      themenstufen: {},
      abenteuerfunde: new Set<string>(),
    };
    const ohne = sichtbareExtras(lage);
    expect(ohne.some((e) => e.bedingung.art === "abenteuer")).toBe(false);
    expect(sichtbareExtras({ ...lage, abenteuerAktiv: true })).toHaveLength(EXTRAS.length);
  });
});
