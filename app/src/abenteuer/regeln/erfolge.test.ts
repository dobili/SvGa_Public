// Erkennung der Erfolge (6.12.2026): nachträglich aus dem Stand, Prüflauf ohne Doppelte, einzelne
// Partiemerkmale (Matt mit wenig Material, kurzer Prozess, hartnäckig, Mut).
import { describe, expect, it } from "vitest";
import { LEERER_ERFOLGSSTAND } from "../schnittstelle/erfolge";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { erfolgsfortschritt, erreichteErfolge, kartenGesehenMit } from "./erfolge";
import { ERFOLGE, erfolgstext } from "./erfolgsliste";
import {
  allePartien,
  groessterMut,
  hartnaeckigGesiegt,
  kurzerProzess,
  mattMitWenigMaterial,
} from "./erfolgspartien";
import { ergebnisMit, partieGegen } from "./erfolge.testhilfe";
import { leererStand, SPIELDATEN } from "./sammlung.testhilfe";
import de from "../../../../inhalte/abenteuer/texte/de.json";
import en from "../../../../inhalte/abenteuer/texte/en.json";

const JETZT = new Date("2026-12-06T12:00:00.000Z");
const SCHAEFERMATT = "1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#";
const TURMMATT = '[FEN "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1"]\n\n1. Ra8#';
const MATT_WEISS = { art: "matt", sieger: "white" } as const;

/** Ein Stand mit diesen Protokolleinträgen. */
function mitPartien(...protokoll: Abenteuerstand["protokoll"]): Abenteuerstand {
  return { ...leererStand(), protokoll };
}

/** Erreichte Erfolge eines Stands ohne gemerkte Karten. */
function erreicht(stand: Abenteuerstand) {
  return erreichteErfolge({ stand, daten: SPIELDATEN, kartenGesehen: new Set() });
}

describe("Erfolgsliste", () => {
  it("hat 25 bis 40 Erfolge, eindeutige Kennungen und Texte in beiden Sprachen", () => {
    expect(ERFOLGE.length).toBeGreaterThanOrEqual(25);
    expect(ERFOLGE.length).toBeLessThanOrEqual(40);
    expect(new Set(ERFOLGE.map((e) => e.kennung)).size).toBe(ERFOLGE.length);
    const texte: Record<string, Record<string, string>> = { de, en };
    for (const sprache of Object.values(texte)) {
      for (const e of ERFOLGE) {
        expect(sprache[erfolgstext(e.kennung, "titel")]).toBeTruthy();
        expect(sprache[erfolgstext(e.kennung, "text")]).toBeTruthy();
      }
    }
  });
});

describe("erreichteErfolge", () => {
  it("findet im leeren Stand nichts", () => {
    expect(erreicht(leererStand())).toEqual([]);
  });

  it("erkennt nachträglich aus einem älteren Stand: Akt, erster Sieg, Nadel", () => {
    const stand: Abenteuerstand = {
      ...mitPartien(partieGegen("mapleFalls.skaterJo", "sieg")),
      handlung: { ...leererStand().handlung, akt: 2 },
      clubs: [{ kennung: "mapleFalls", nadel: "bronze", aufgabenreihe: false, versuche: 1 }],
    };
    expect(erreicht(stand)).toEqual(expect.arrayContaining(["akt1", "ersterSieg", "ersteNadel"]));
    expect(erreicht(stand)).not.toContain("akt2");
  });

  it("zählt den Sieg gegen den Rivalen in jeder seiner Begegnungen", () => {
    expect(erreicht(mitPartien(partieGegen("summitCity.victor", "sieg")))).toContain("rivale");
    expect(erreicht(mitPartien(partieGegen("summitCity.victor", "remis")))).not.toContain("rivale");
  });

  it("erkennt die gewonnene Revanche und die Blickpunkte", () => {
    const blick = Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [`blick_stelle${i}_gesehen`, true]),
    );
    const stand: Abenteuerstand = {
      ...leererStand(),
      revanchen: [{ gegner: "ironwood.bigJoe", ausgang: "sieg", beendet: "2026-12-06" }],
      dialogvariablen: blick,
    };
    expect(erreicht(stand)).toEqual(expect.arrayContaining(["revanche", "ersterSieg", "blick10"]));
  });

  it("zählt Karten, die der Leser je besessen hat, auch verbrauchte", () => {
    const zehn = SPIELDATEN.karten.slice(0, 10).map((k) => k.kennung);
    const r = erreichteErfolge({
      stand: leererStand(),
      daten: SPIELDATEN,
      kartenGesehen: new Set(zehn),
    });
    expect(r).toContain("karten10");
    expect(r).not.toContain("alleKarten");
  });
});

describe("Partiemerkmale", () => {
  it("Matt mit König und Turm ist wenig Material, Schäfermatt nicht", () => {
    expect(
      mattMitWenigMaterial(ergebnisMit("sieg", { pgn: TURMMATT, ende: MATT_WEISS }, "a#1")),
    ).toBe(true);
    expect(
      mattMitWenigMaterial(ergebnisMit("sieg", { pgn: SCHAEFERMATT, ende: MATT_WEISS }, "a#2")),
    ).toBe(false);
  });

  it("kurzer Prozess: Schäfermatt aus der Grundstellung ja, Turmmatt aus einer Stellung nein", () => {
    const schaefer = ergebnisMit(
      "sieg",
      { pgn: SCHAEFERMATT, ende: MATT_WEISS, halbzuege: 7 },
      "k#1",
    );
    const turm = ergebnisMit("sieg", { pgn: TURMMATT, ende: MATT_WEISS, halbzuege: 1 }, "k#2");
    expect(kurzerProzess(schaefer)).toBe(true);
    expect(kurzerProzess(turm)).toBe(false);
    expect(
      kurzerProzess(ergebnisMit("niederlage", { pgn: SCHAEFERMATT, ende: MATT_WEISS }, "k#3")),
    ).toBe(false);
  });

  it("hartnäckig: Sieg nach drei Niederlagen gegen denselben, Remis unterbricht", () => {
    const n = (g: string) => partieGegen(g, "niederlage");
    const s = (g: string) => partieGegen(g, "sieg");
    const ja = mitPartien(n("a.x"), n("a.x"), n("a.x"), s("a.x"));
    const nein = mitPartien(n("a.x"), n("a.x"), partieGegen("a.x", "remis"), n("a.x"), s("a.x"));
    const andere = mitPartien(n("a.x"), n("a.y"), n("a.x"), s("a.x"));
    expect(hartnaeckigGesiegt(allePartien(ja))).toBe(true);
    expect(hartnaeckigGesiegt(allePartien(nein))).toBe(false);
    expect(hartnaeckigGesiegt(allePartien(andere))).toBe(false);
  });

  it("Mut: größter Abstand eines Siegs mit Stärkevergleich", () => {
    const stand = mitPartien(
      partieGegen("a.x", "sieg", {}, { staerkevergleich: { gegner: 1100, held: 850 } }),
      partieGegen("a.y", "niederlage", {}, { staerkevergleich: { gegner: 1600, held: 850 } }),
      partieGegen("a.z", "sieg"),
    );
    expect(groessterMut(allePartien(stand))).toBe(250);
    expect(erreicht(stand)).toContain("mut200");
    expect(erreicht(stand)).not.toContain("mut400");
  });
});

describe("erfolgsfortschritt", () => {
  it("hängt neue Erfolge mit Zeitpunkt an und meldet sie", () => {
    const r = erfolgsfortschritt(
      LEERER_ERFOLGSSTAND,
      mitPartien(partieGegen("a.x", "sieg")),
      SPIELDATEN,
      JETZT,
    );
    expect(r?.neue).toEqual(["ersterSieg"]);
    expect(r?.stand.erreicht).toEqual([{ kennung: "ersterSieg", erreicht: JETZT.toISOString() }]);
  });

  it("gibt null, wenn sich nichts ändert, und vergisst nichts bei einem älteren Stand", () => {
    const stand = mitPartien(partieGegen("a.x", "sieg"));
    const erst = erfolgsfortschritt(LEERER_ERFOLGSSTAND, stand, SPIELDATEN, JETZT);
    if (!erst) throw new Error("erster Lauf ohne Ergebnis");
    expect(erfolgsfortschritt(erst.stand, stand, SPIELDATEN, JETZT)).toBeNull();
    expect(erfolgsfortschritt(erst.stand, leererStand(), SPIELDATEN, JETZT)).toBeNull();
  });

  it("merkt sich die Karten des Stands", () => {
    const karte = SPIELDATEN.karten[0]?.kennung ?? "";
    const stand = { ...leererStand(), karten: [{ kennung: karte }] } as unknown as Abenteuerstand;
    const r = erfolgsfortschritt(LEERER_ERFOLGSSTAND, stand, SPIELDATEN, JETZT);
    expect(r?.stand.kartenGesehen).toEqual([karte]);
    expect(kartenGesehenMit([karte, "x"], stand)).toEqual([karte, "x"]);
  });
});
