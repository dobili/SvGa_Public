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
const { orte } = lies<{
  orte: { kennung: string; figuren: Ortsfigur[]; nachtszenen?: boolean | string }[];
}>("orte.json");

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

  it("lässt die Geschichte in Akt 1 nachts ruhen: kein Ziel, kein Ankunftsdialog hält jemanden", () => {
    // Clubkampf um vier Uhr früh, Zwillinge um drei auf dem Gehweg (Verifizierer, 23.12.2026).
    expect(weg("cedarCreek", { nadelRiverton: 0 }, ["dex"])).toEqual(
      expect.arrayContaining(["zwillinge", "jonah", "dex", "okafor"]),
    );
    const club = { ersteNachtGesehen: true, clubBeigetreten: true };
    expect(weg("mapleFalls", club, ["coachDelgado"], 3)).toEqual(
      expect.arrayContaining(["coachDelgado", "juno", "lily", "sam"]),
    );
    // Erwachsene erst ab 23 Uhr, Kinder ab 21 Uhr.
    expect(weg("mapleFalls", club, [], 22)).not.toContain("coachDelgado");
    expect(weg("mapleFalls", club, [], 21)).toContain("juno");
    expect(weg("mapleFalls", club, [], 7)).toEqual([]);
  });

  it("lässt Szenen in der Nacht laufen: erster Abend, Sternennacht", () => {
    expect(weg("mapleFalls", {}, [], 23)).not.toContain("mutter");
    const sterne = { maeEingeladen: true, nadelCedarCreek: 0 };
    expect(weg("cedarCreek", sterne, ["maeSteg"])).not.toContain("maeSteg");
    expect(weg("cedarCreek", { ...sterne, sternennachtGesehen: true })).toContain("okafor");
  });

  it("hält anderswo weiter, wer Ziel eines Schritts ist", () => {
    const bereit = { slickGetroffen: true, zuschauenAngeboten: true };
    expect(weg("riverton", bereit)).toContain("tamsin");
    expect(weg("riverton", bereit, ["tamsin"])).not.toContain("tamsin");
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
