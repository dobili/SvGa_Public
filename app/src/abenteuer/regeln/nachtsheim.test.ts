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
import { ZIELE } from "./spieluhr";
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

/** Anhang am Ort: `nachtszenen` weglassen, damit nur `nachts_heim` und die Ziele zählen. */
const OHNE_RUHE = " ohne Ruhe";
const RIVERTON_WACH = `riverton${OHNE_RUHE}`;

/** Wer nachts nicht am Szenenplatz steht: freie Personen und fehlende Objekte zusammen. */
function weg(
  ort: string,
  variablen: Record<string, unknown> = {},
  ziele: string[] = [],
  stunde = 23,
): string[] {
  const [kennung, ohneRuhe] = ort.split(OHNE_RUHE);
  const gefunden = orte.find((x) => x.kennung === kennung);
  const o = gefunden && ohneRuhe !== undefined ? { ...gefunden, nachtszenen: undefined } : gefunden;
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

  it("hält ohne `nachtszenen` weiter, wer Ziel eines Schritts ist", () => {
    const bereit = { slickGetroffen: true, zuschauenAngeboten: true };
    expect(weg(RIVERTON_WACH, bereit)).toContain("tamsin");
    expect(weg(RIVERTON_WACH, bereit, ["tamsin"])).not.toContain("tamsin");
  });

  it("hält Tamsin bis zu Slicks erstem Auftritt und solange sie „Zuschauen“ anbieten kann", () => {
    expect(weg(RIVERTON_WACH)).not.toContain("tamsin");
    const bereit = { slickGetroffen: true, reiheTamsinBestanden: true };
    expect(weg(RIVERTON_WACH, bereit)).not.toContain("tamsin");
    expect(weg(RIVERTON_WACH, { ...bereit, zuschauenAngeboten: true })).toContain("tamsin");
  });

  it("hält Mrs. Albescu, wenn der Held den Schlüssel bringt", () => {
    expect(weg(RIVERTON_WACH)).toContain("albescu");
    expect(weg(RIVERTON_WACH, { gefundenSchluessel: true })).not.toContain("albescu");
  });
  it("lässt in Riverton nachts niemanden stehen, auch kein Ziel (Akt 2, 23.12.2026)", () => {
    const heim = weg("riverton", { gefundenSchluessel: true }, ["tamsin", "albescu"], 23);
    expect(heim).toEqual(expect.arrayContaining(["tamsin", "albescu", "slick", "harlan"]));
  });

  it("lässt {rivale} an der Stahlbrücke bis 23 Uhr warten, solange die Verabredung offen ist", () => {
    // „bis Abend“ (19 Uhr) und „bis Nacht“ (22 Uhr) führen beide in dieses Fenster.
    const offen = (stunde: number) => ({ einladungVerabredet: true, stunde });
    for (const h of [ZIELE.abend ?? 0, ZIELE.nacht ?? 0, 7]) {
      expect(weg("ironwood", offen(h), [], h)).not.toContain("victorBruecke");
    }
    for (const h of [23, 0, 6]) expect(weg("ironwood", offen(h), [], h)).toContain("victorBruecke");
    // Erwachsene ruhen wie sonst.
    expect(weg("ironwood", offen(23), ["gus"], 23)).toContain("gus");
  });

  it("lässt in Akt 3 und 4 nur da, wer nachts eine Szene hat (`nachtszene`)", () => {
    // Kreidenacht: {rivale} ist Kind, spielt aber nach Runde zwei nachts im U-Bahnhof.
    const kreide = { ankunftCapitalArenaGesehen: true, ausgangCapitalArenaKreidenacht2: "sieg" };
    expect(weg("capitalArena", kreide)).not.toContain("victorTisch");
    expect(weg("capitalArena", { ...kreide, kreidenachtErledigt: true })).toContain("victorTisch");
    // Nach dem Finale stehen alle drei für den Abschied auf der Treppe, die anderen Kinder nicht.
    const abend = weg("capitalArena", { arenaGesehen: true, finaleBesprochen: true });
    for (const n of ["junoAbschied", "victorAbschied", "grahamAbschied"]) {
      expect(abend).not.toContain(n);
    }
    expect(abend).toContain("miraHalle");
    // Lagerfeuer: Die Kinder bleiben bis 23 Uhr, danach nicht mehr.
    const lager = (stunde: number) => ({ ankunftCampGesehen: true, stunde });
    expect(weg("pinewoodCamp", lager(22), [], 22)).not.toContain("sam");
    expect(weg("pinewoodCamp", lager(23), [], 23)).toContain("sam");
    const danach = { ...lager(22), lagerfeuerGesehen: true };
    expect(weg("pinewoodCamp", danach, [], 22)).toContain("sam");
  });

  it("hält Zanes Clique auch nachts an ihrem Platz, bis alle drei besiegt sind (Zusage an den Autor)", () => {
    const clique = ["zane", "dante", "jojo"];
    const da = { ankunftRivertonGesehen: true, bullyZaneBesiegt: true, bullyDanteBesiegt: true };
    for (const h of [21, 23, 3, 6]) {
      for (const n of clique) expect(weg("riverton", da, [], h)).not.toContain(n);
    }
    expect(weg("riverton", { ...da, bullyJojoBesiegt: true })).toEqual(
      expect.arrayContaining(clique),
    );
  });

  it("hält auch die Cliquen in Silicon Bay und Capital Arena, bis alle drei besiegt sind", () => {
    const faelle: [string, string[], string[], Record<string, unknown>][] = [
      [
        "siliconBay",
        ["rae", "mika", "brick"],
        ["Rae", "Mika", "Brick"],
        { ankunftSiliconBayGesehen: true },
      ],
      [
        "capitalArena",
        ["kip", "trey", "sloane"],
        ["Kip", "Trey", "Sloane"],
        { arenaGesehen: true },
      ],
    ];
    for (const [ort, clique, namen, stand] of faelle) {
      const besiegt = (n: number) =>
        Object.fromEntries(namen.slice(0, n).map((name) => [`bully${name}Besiegt`, true]));
      for (const h of [21, 23, 3, 6]) {
        for (const n of clique)
          expect(weg(ort, { ...stand, ...besiegt(2) }, [], h)).not.toContain(n);
      }
      expect(weg(ort, { ...stand, ...besiegt(3) })).toEqual(expect.arrayContaining(clique));
    }
  });

  it("schickt Nova heim, während novaServer noch unsichtbar in der Tür wartet", () => {
    const stand = { ankunftSiliconBayGesehen: true };
    expect(weg("siliconBay", stand, [], 3)).toEqual(expect.arrayContaining(["nova", "novaKeller"]));
    expect(weg("siliconBay", stand, [], 3)).not.toContain("novaServer");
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
      // Mittags saß Owen im Park, während sie von ihm auf dem zweiten Stuhl sprach (Teil 121).
      const stuhl = blockZur(ablaeufe.figuren.owen, stunde)?.karte === "mapleFalls.aussen";
      expect(veranda && (owenWeg || !stuhl), `${stunde} Uhr`).toBe(false);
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
