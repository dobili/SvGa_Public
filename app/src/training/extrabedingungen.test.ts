/**
 * Tests der Bedingungen und der Liste der Extras seit „Aussehen im Profilkopf“ (4.12.2026):
 * Abzeichen, Akt, Liga, Dialogvariablen, Clubnadeln, mehrere Funde, Sichtbarkeit ohne Spielstand,
 * Umfang der App-Extras und Vollständigkeit von Bildern, Texten und Verweisen.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { istTextschluessel } from "../i18n/sprache";
import en from "../i18n/en.json";
import { ABZEICHEN } from "../ui/komponenten/fortschritt/abzeichen";
import {
  bedingungErfuellt,
  EXTRAS,
  freieExtras,
  sichtbareExtras,
  SPIELBEDINGUNGEN,
  zaehleNadeln,
  type Extralage,
  type Spielmerkmale,
} from "./extras";
import { TRAINER } from "./trainer";

const OEFFENTLICH = resolve(__dirname, "../../public");

function lage(teil: Partial<Extralage> = {}): Extralage {
  return {
    stufe: 1,
    volleOrdengruppen: new Set(),
    themenstufen: {},
    abenteuerfunde: new Set(),
    ...teil,
  };
}

function spiel(teil: Partial<Spielmerkmale> = {}): Extralage {
  return lage({ abenteuerAktiv: true, spiel: { akt: 1, liga: null, variablen: {}, ...teil } });
}

describe("Neue Bedingungsarten", () => {
  it("Abzeichen: frei mit dem verdienten Abzeichen, sonst nicht", () => {
    const b = { art: "abzeichen", kennung: "erstePartie" } as const;
    expect(bedingungErfuellt(b, lage())).toBe(false);
    expect(bedingungErfuellt(b, lage({ abzeichen: new Set(["ersterSieg"]) }))).toBe(false);
    expect(bedingungErfuellt(b, lage({ abzeichen: new Set(["erstePartie"]) }))).toBe(true);
  });

  it("Akt: ab dem genannten Akt; ohne Spielstand nie", () => {
    const b = { art: "akt", ab: 3 } as const;
    expect(bedingungErfuellt(b, lage())).toBe(false);
    expect(bedingungErfuellt(b, spiel({ akt: 2 }))).toBe(false);
    expect(bedingungErfuellt(b, spiel({ akt: 3 }))).toBe(true);
    expect(bedingungErfuellt(b, spiel({ akt: 4 }))).toBe(true);
  });

  it("Liga: Silber schaltet Bronze und Silber frei, nicht Gold", () => {
    const silber = spiel({ liga: "silber" });
    expect(bedingungErfuellt({ art: "liga", stufe: "bronze" }, silber)).toBe(true);
    expect(bedingungErfuellt({ art: "liga", stufe: "silber" }, silber)).toBe(true);
    expect(bedingungErfuellt({ art: "liga", stufe: "gold" }, silber)).toBe(false);
    expect(bedingungErfuellt({ art: "liga", stufe: "bronze" }, spiel())).toBe(false);
  });

  it("Dialogvariable: true, Zahl über 0 oder Text zählen; false, 0 und leer nicht", () => {
    const b = { art: "dialog", variable: "victorGesehen" } as const;
    expect(bedingungErfuellt(b, spiel({ variablen: { victorGesehen: true } }))).toBe(true);
    expect(bedingungErfuellt(b, spiel({ variablen: { victorGesehen: 2 } }))).toBe(true);
    expect(bedingungErfuellt(b, spiel({ variablen: { victorGesehen: "ja" } }))).toBe(true);
    expect(bedingungErfuellt(b, spiel({ variablen: { victorGesehen: false } }))).toBe(false);
    expect(bedingungErfuellt(b, spiel({ variablen: { victorGesehen: 0 } }))).toBe(false);
    expect(bedingungErfuellt(b, spiel())).toBe(false);
  });

  it("Clubnadeln: zählt nur die acht Nadelvariablen über 0", () => {
    const variablen = { nadelRiverton: 2, nadelIronwood: 0, nadelMapleFalls: 1, andere: 5 };
    expect(zaehleNadeln(spiel({ variablen }))).toBe(2);
    expect(bedingungErfuellt({ art: "nadeln", anzahl: 2 }, spiel({ variablen }))).toBe(true);
    expect(bedingungErfuellt({ art: "nadeln", anzahl: 3 }, spiel({ variablen }))).toBe(false);
  });

  it("Holzfiguren brauchen alle vier Funde", () => {
    const drei = new Set(["holzspringer", "holzlaeufer", "holzturm"]);
    expect(freieExtras(lage({ abenteuerfunde: drei })).has("rahmen-holzfiguren")).toBe(false);
    const vier = new Set([...drei, "pavillonspringer"]);
    expect(freieExtras(lage({ abenteuerfunde: vier })).has("rahmen-holzfiguren")).toBe(true);
  });

  it("Beispiele aus der Liste: Titel und Hintergründe werden frei", () => {
    expect(freieExtras(lage({ abzeichen: new Set(["rivalen3"]) })).has("titel-botbezwinger")).toBe(
      true,
    );
    expect(freieExtras(lage({ stufe: 7 })).has("hintergrund-sternenhimmel")).toBe(true);
    expect(freieExtras(spiel({ akt: 2 })).has("hintergrund-port-delacroix")).toBe(true);
    expect(freieExtras(spiel({ liga: "gold" })).has("titel-liga-gold")).toBe(true);
    const ambrose = spiel({ variablen: { abschiedGesehen: true } });
    expect(freieExtras(ambrose).has("titel-ambrose")).toBe(true);
  });
});

describe("Sichtbarkeit ohne Spielstand", () => {
  it("ohne Spielstand ist kein Extra aus dem Spiel zu sehen", () => {
    const ohne = sichtbareExtras(lage());
    expect(ohne.some((e) => SPIELBEDINGUNGEN.has(e.bedingung.art))).toBe(false);
    expect(ohne.some((e) => e.art === "portraet")).toBe(false);
    expect(sichtbareExtras(spiel())).toHaveLength(EXTRAS.length);
  });
});

describe("Umfang der App-Extras (Wunsch des Autors, 4.12.2026)", () => {
  const app = sichtbareExtras(lage());
  const zahl = (art: string) => app.filter((e) => e.art === art).length;

  it("mindestens 12 Rahmen, 10 Hintergründe und 12 Titel allein mit der App", () => {
    expect(zahl("rahmen")).toBeGreaterThanOrEqual(12);
    expect(zahl("hintergrund")).toBeGreaterThanOrEqual(10);
    expect(zahl("titel")).toBeGreaterThanOrEqual(12);
    expect(zahl("anstecker")).toBeGreaterThanOrEqual(6);
  });

  it("früh gibt es etwas: das erste Abzeichen und Stufe 2 bis 4 schalten Extras frei", () => {
    const frueh = lage({ stufe: 4, abzeichen: new Set(["erstePartie", "ersteUebung"]) });
    expect(freieExtras(frueh).size).toBeGreaterThanOrEqual(6);
  });
});

describe("Vollständigkeit der Liste", () => {
  it("jedes genannte Abzeichen gibt es", () => {
    const abzeichen = new Set(ABZEICHEN.map((a) => a.kennung));
    for (const e of EXTRAS) {
      if (e.bedingung.art === "abzeichen") expect(abzeichen.has(e.bedingung.kennung)).toBe(true);
    }
  });

  it("jeder Präfix der Meisterschaft ist ein Trainer", () => {
    const trainer = new Set<string>(TRAINER.map((t) => t.kennung));
    for (const e of EXTRAS) {
      const b = e.bedingung;
      if (b.art === "meisterschaft" && b.praefix) expect(trainer.has(b.praefix)).toBe(true);
    }
  });

  it("jedes Bild außer den Porträts liegt in public/", () => {
    for (const e of EXTRAS) {
      if (e.art !== "portraet") expect(existsSync(resolve(OEFFENTLICH, e.bild)), e.bild).toBe(true);
    }
  });

  it("jedes Extra hat einen Namen auf Deutsch und Englisch, jeder Titel seinen Text", () => {
    const englisch: Readonly<Record<string, string>> = en;
    for (const e of EXTRAS) {
      expect(istTextschluessel(`extras.name.${e.kennung}`), e.kennung).toBe(true);
      expect(englisch[`extras.name.${e.kennung}`], e.kennung).toBeTruthy();
      if (e.art === "titel") expect(istTextschluessel(`themen.titel.${e.wert}`)).toBe(true);
    }
  });
});
