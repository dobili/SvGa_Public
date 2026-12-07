/**
 * Tests des Kartenzustands im Fächer (docs/spiel/29_Tischgespraech.md, Abschnitt Kartenfächer):
 * Zustand und Grund je Karte, im Einklang mit kartenSpielbar und passtZurPartie (R24, S2).
 * Jeder Grund hat einen Satz in den Spieltexten.
 */
import { describe, expect, it } from "vitest";
import kartendatei from "../../../../inhalte/abenteuer/karten.json";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { hatSpieltext } from "../texte/texte";
import { kartenSpielbar } from "./karten";
import { kartenzustand, zustandsschluessel, type Spiellage } from "./kartenzustand";
import { passtZurPartie } from "./zeitkarten";

const SORTEN = kartendatei.karten as unknown as Kartensorte[];
const sorte = (kennung: string): Kartensorte => {
  const s = SORTEN.find((x) => x.kennung === kennung);
  if (!s) throw new Error(`Karte ${kennung} fehlt`);
  return s;
};

/** Halbzug der Beispiele: der Leser ist nach drei eigenen Zügen wieder am Zug. */
const HALBZUG = 6;
const LAGE: Spiellage = {
  leserAmZug: true,
  engineDenkt: false,
  beendet: false,
  halbzug: HALBZUG,
  eigeneZuege: 3,
};
const PARTIE = { uhr: true, sprueche: true, remis: true };
const DECK: Partiekarten = {
  deck: SORTEN.map((s) => s.kennung),
  gespielt: [],
  wiedereinstieg: false,
  letzterHalbzug: null,
};

const mitGespielt = (kennung: string, halbzug: number): Partiekarten => ({
  ...DECK,
  gespielt: [{ kennung, stufe: sorte(kennung).stufe, halbzug }],
  letzterHalbzug: halbzug,
});

describe("Kartenzustand im Fächer", () => {
  it("zeigt eine spielbare Karte ohne Grund", () => {
    expect(kartenzustand(DECK, sorte("fingerzeig"), LAGE, PARTIE, null)).toEqual({
      zustand: "spielbar",
      grund: null,
    });
  });

  it("nennt den Grund je Fall", () => {
    const grund = (k: string, lage = LAGE, partie = PARTIE, karten = DECK) =>
      kartenzustand(karten, sorte(k), lage, partie, null).grund;
    expect(grund("fingerzeig", { ...LAGE, leserAmZug: false })).toBe("faecher.grund.nichtAmZug");
    expect(grund("fingerzeig", { ...LAGE, engineDenkt: true })).toBe("faecher.grund.nichtAmZug");
    expect(grund("fingerzeig", { ...LAGE, beendet: true })).toBe("faecher.grund.beendet");
    expect(grund("zweiteChance", { ...LAGE, eigeneZuege: 0 })).toBe("faecher.grund.ersterZug");
    expect(grund("kuehlerKopf", LAGE, { ...PARTIE, uhr: false })).toBe("faecher.grund.ohneUhr");
    expect(grund("grossesMaul", LAGE, { ...PARTIE, sprueche: false })).toBe(
      "faecher.grund.keinSpruch",
    );
    expect(grund("remisangebot", LAGE, { ...PARTIE, remis: false })).toBe(
      "faecher.grund.keinRemis",
    );
    expect(grund("bauernvorgabe")).toBe("faecher.grund.vorher");
    expect(grund("sanduhr")).toBe("faecher.grund.nachher");
    const andere = mitGespielt("waage", HALBZUG);
    expect(grund("fingerzeig", LAGE, PARTIE, andere)).toBe("faecher.grund.eineJeZug");
  });

  it("sperrt alle anderen Karten, solange eine wirkt", () => {
    const befund = kartenzustand(DECK, sorte("fingerzeig"), LAGE, PARTIE, "fluestern");
    expect(befund).toEqual({ zustand: "gesperrt", grund: "faecher.grund.laeuft" });
  });

  it("dreht Verbrauchskarten um, dauerhafte glänzen nur in ihrer Stellung", () => {
    const zweite = mitGespielt("zweiteChance", 2);
    expect(kartenzustand(zweite, sorte("zweiteChance"), LAGE, PARTIE, null)).toEqual({
      zustand: "verbraucht",
      grund: "faecher.grund.verbraucht",
    });
    const maul = mitGespielt("grossesMaul", 2);
    expect(kartenzustand(maul, sorte("grossesMaul"), LAGE, PARTIE, null)).toEqual({
      zustand: "verbraucht",
      grund: "faecher.grund.verbrauchtSpruch",
    });
    const jetzt = mitGespielt("zielkompass", HALBZUG);
    expect(kartenzustand(jetzt, sorte("zielkompass"), LAGE, PARTIE, null).zustand).toBe("wirkt");
    const frueher = mitGespielt("zielkompass", 2);
    expect(kartenzustand(frueher, sorte("zielkompass"), LAGE, PARTIE, null)).toEqual({
      zustand: "gespielt",
      grund: "faecher.grund.einmal",
    });
  });

  it("ist spielbar genau dann, wenn kartenSpielbar und passtZurPartie ja sagen", () => {
    const lagen: Spiellage[] = [LAGE, { ...LAGE, leserAmZug: false }, { ...LAGE, eigeneZuege: 0 }];
    const partien = [PARTIE, { uhr: false, sprueche: false, remis: false }];
    for (const s of SORTEN)
      for (const lage of lagen)
        for (const partie of partien) {
          const geht = kartenSpielbar(DECK, s, lage) && passtZurPartie(s, partie);
          const befund = kartenzustand(DECK, s, lage, partie, null);
          expect(befund.zustand === "spielbar", `${s.kennung}`).toBe(geht);
        }
  });

  it("hat für jeden Grund und Zustand einen Text", () => {
    const gruende = [
      "vorher nachher keinSpruch keinRemis ohneUhr beendet nichtAmZug eineJeZug ersterZug",
      "laeuft sonst verbraucht verbrauchtSpruch wirkt einmal",
      "aktivZuege aktivAus aktivPartie aktivEinsaetze einsaetzeVerbraucht abgelaufen wahl",
    ]
      .join(" ")
      .split(" ")
      .map((g) => `faecher.grund.${g}`);
    const zustaende = (
      ["spielbar", "gesperrt", "wirkt", "aktiv", "gespielt", "verbraucht"] as const
    ).map(zustandsschluessel);
    for (const schluessel of [...gruende, ...zustaende])
      expect(hatSpieltext(schluessel), schluessel).toBe(true);
  });

  it("zeigt Karten mit Dauer aktiv mit Restzahl (Wünsche des Autors, 7.12.2026)", () => {
    const gespielt = (kennung: string, zusatz: object): Partiekarten => ({
      ...DECK,
      gespielt: [{ kennung, stufe: sorte(kennung).stufe, halbzug: 2, ...zusatz }],
      letzterHalbzug: 2,
    });
    // Fingerzeig bei 1 eigenem Zug gespielt, jetzt 3: noch 1 von 3 Zügen.
    const finger = kartenzustand(
      gespielt("fingerzeig", { eigeneZuege: 1 }),
      sorte("fingerzeig"),
      LAGE,
      PARTIE,
      null,
    );
    expect(finger).toMatchObject({ zustand: "aktiv", rest: { art: "zuege", rest: 1, gesamt: 3 } });
    // Nach dem dritten eigenen Zug: abgelaufen.
    const ab = kartenzustand(
      gespielt("fingerzeig", { eigeneZuege: 0 }),
      sorte("fingerzeig"),
      LAGE,
      PARTIE,
      null,
    );
    expect(ab).toEqual({ zustand: "gespielt", grund: "faecher.grund.abgelaufen" });
    // Waage, einmal eingesetzt: 2/3; nach drei Einsätzen verbraucht (Verbrauchskarte).
    const einsatz = (n: number) => Array.from({ length: n }, (_, i) => ({ halbzug: 2 * i }));
    const waage = (n: number) =>
      kartenzustand(
        gespielt("waage", { einsaetze: einsatz(n) }),
        sorte("waage"),
        LAGE,
        PARTIE,
        null,
      );
    expect(waage(1)).toMatchObject({ zustand: "aktiv", werte: { rest: 2, gesamt: 3 } });
    expect(waage(3)).toEqual({ zustand: "verbraucht", grund: "faecher.grund.verbraucht" });
    // Abzählen: die ganze Partie aktiv, auch nach vielen Zügen; nach dem Ende nicht mehr.
    const zaehlen = gespielt("abzaehlen", {});
    expect(kartenzustand(zaehlen, sorte("abzaehlen"), LAGE, PARTIE, null).zustand).toBe("aktiv");
    const ende = { ...LAGE, beendet: true };
    expect(kartenzustand(zaehlen, sorte("abzaehlen"), ende, PARTIE, null).zustand).toBe("gespielt");
    // Röntgenblick ausgeblendet: aktiv, aber aus.
    const roentgen = gespielt("roentgenblick", { eigeneZuege: 3, aus: true });
    expect(kartenzustand(roentgen, sorte("roentgenblick"), LAGE, PARTIE, null)).toMatchObject({
      zustand: "aktiv",
      aus: true,
      grund: "faecher.grund.aktivAus",
    });
  });

  it("bittet bei Karten mit Auswahl um die Wahl", () => {
    expect(kartenzustand(DECK, sorte("endspielfibel"), LAGE, PARTIE, null)).toEqual({
      zustand: "spielbar",
      grund: "faecher.grund.wahl",
    });
  });
});
