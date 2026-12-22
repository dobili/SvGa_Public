/**
 * Test zu regeln/nachtsheim.ts mit den echten Daten (orte.json, tagesablaeufe.json): Kinder und
 * einige Erwachsene sind nachts zu Hause, und jede Ausnahme hält ihre Person da (Befund N6,
 * 22.12.2026; Auflage des Hauptchats: ein Test je Ausnahme).
 * Rolle im Gesamtbild: Komponententest, läuft mit `npm run pruefen`.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { aufstellungsstunde } from "./auftritt";
import { nachtsheim } from "./nachtsheim";
import {
  blockZur,
  nachTagesablauf,
  personenDerFiguren,
  type Ortsfigur,
  type Tagesablaeufe,
} from "./tagesablauf";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const lies = <T>(name: string): T => JSON.parse(readFileSync(new URL(name, INHALTE), "utf8")) as T;
const ablaeufe = lies<Tagesablaeufe>("tagesablaeufe.json");
const { orte } = lies<{ orte: { kennung: string; figuren: Ortsfigur[] }[] }>("orte.json");

/** Wer nachts nicht am Szenenplatz steht: freie Personen und fehlende Objekte zusammen. */
function weg(
  ort: string,
  variablen: Record<string, unknown> = {},
  ziele: string[] = [],
  stunde = 23,
): string[] {
  const o = orte.find((x) => x.kennung === ort);
  if (!o) throw new Error(`Ort ${ort} fehlt`);
  const zuordnung = personenDerFiguren(o.figuren, ablaeufe);
  const r = nachtsheim(o, zuordnung, new Set(ziele), variablen, ablaeufe, stunde);
  return [...r.frei, ...r.fehlt];
}

describe("nachtsheim", () => {
  it("schickt die Kinder nachts nach Hause, tagsüber nicht", () => {
    const stand = { ankunftCedarCreekGesehen: true, maeEingeladen: true, nadelCedarCreek: 0 };
    expect(weg("cedarCreek", { ...stand, nadelRiverton: 0 })).toEqual(
      expect.arrayContaining(["dex", "mae", "zwillinge", "jonah"]),
    );
    expect(weg("cedarCreek", { ...stand, nadelRiverton: 0 }, [], 20)).toEqual([]);
    expect(weg("cedarCreek", { ...stand, nadelRiverton: 0 }, [], 7)).toEqual([]);
    expect(weg("mapleFalls", { endeAkt1Gesehen: true })).toContain("owen");
  });

  it("lässt die Zwillinge bis zur Ankunftsszene auf der Treppe", () => {
    expect(weg("cedarCreek", { nadelRiverton: 0 })).not.toContain("zwillinge");
    expect(weg("cedarCreek", { nadelRiverton: 0 })).not.toContain("jonah");
  });

  it("hält, wer Ziel eines Schritts, Umwegs oder von „Was jetzt?“ ist", () => {
    expect(weg("cedarCreek", {}, ["dex"])).not.toContain("dex");
    // Auch über eine andere Figur derselben Person: Ziel ist Carla im Club.
    expect(weg("mapleFalls", { nadelIronwood: 1 })).toContain("carla");
    expect(weg("mapleFalls", { nadelIronwood: 1 }, ["carlaClub"])).not.toContain("carla");
  });

  it("hält Mae, solange sie zur Sternennacht einladen kann", () => {
    const bereit = { reiheMaeBestanden: true };
    expect(weg("cedarCreek", bereit)).not.toContain("mae");
    expect(weg("cedarCreek", { ...bereit, maeEingeladen: true })).toContain("mae");
    expect(weg("cedarCreek", { ...bereit, nachtImLesesaal: true })).toContain("mae");
  });

  it("hält Tamsin bis zu Slicks erstem Auftritt und solange sie „Zuschauen“ anbieten kann", () => {
    expect(weg("riverton")).not.toContain("tamsin");
    const bereit = { slickGetroffen: true, reiheTamsinBestanden: true };
    expect(weg("riverton", bereit)).not.toContain("tamsin");
    expect(weg("riverton", { ...bereit, zuschauenAngeboten: true })).toContain("tamsin");
  });

  it("hält Mrs. Albescu, wenn der Held den Schlüssel bringt", () => {
    expect(weg("riverton")).toContain("albescu");
    expect(weg("riverton", { gefundenSchluessel: true })).not.toContain("albescu");
  });

  it("hält Odette, bis ihr Flohmarkt erledigt ist", () => {
    const da = { nadelMapleFalls: 1 };
    expect(weg("wegMapleCedar", da)).not.toContain("odette");
    expect(weg("wegMapleCedar", { ...da, flohmarktKarteErhalten: true })).toContain("odette");
  });

  it("lässt niemanden vor den Augen des Spielers verschwinden", () => {
    // Um 20 Uhr aufgestellt; nach Gespräch oder Partie auf derselben Karte gilt 20 Uhr weiter.
    const vorher = { karte: "cedarCreek.bibliothek", figuren: new Map(), stunde: 20 };
    const stunde = aufstellungsstunde(vorher, "cedarCreek.bibliothek", 22);
    expect(weg("cedarCreek", {}, [], stunde)).toEqual([]);
    expect(
      weg("cedarCreek", {}, [], aufstellungsstunde(vorher, "cedarCreek.aussen", 22)),
    ).toContain("dex");
  });

  it("setzt Mrs. Calloway erst auf die Veranda, wenn auch Owen da ist (ihr Text beschreibt ihn)", () => {
    for (let stunde = 0; stunde < 24; stunde++) {
      const block = blockZur(ablaeufe.figuren.calloway, stunde);
      const veranda = block?.karte === "mapleFalls.aussen";
      const owenWeg = weg("mapleFalls", { endeAkt1Gesehen: true }, [], stunde).includes("owen");
      expect(veranda && owenWeg, `${stunde} Uhr`).toBe(false);
    }
  });

  it("nimmt fehlende Objekte von der Karte, andere bleiben", () => {
    const karte = {
      layers: [
        {
          name: "ausloeser",
          objects: ["dex", "okafor"].map((name) => ({ name, type: "figur", x: 0, y: 0 })),
        },
      ],
    };
    const neu = nachTagesablauf(karte, {
      karte: "cedarCreek.bibliothek",
      stunde: 23,
      zuordnung: new Map([["dex", "dex"]]),
      fest: new Set(["dex"]),
      fehlt: new Set(["dex"]),
      ablaeufe: { figuren: {} },
    });
    expect(neu.layers[0]?.objects.map((o) => o.name)).toEqual(["okafor"]);
  });
});
