/**
 * Tests der Lehrpartie im Spiel (regeln/lehrpartie.ts) über den echten Weg: Auftrag aus den
 * Spieldaten, Ergebnis, Rückweg in den Spielstand.
 */
import { Compiler } from "inkjs/compiler/Compiler";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import { Geschichte, type Wirkungen } from "../dialog/geschichte";
import { auftragFuer, wiedereinstiegMoeglich } from "../oberwelt/auftraege";
import type { Partieauftrag, Partieergebnis } from "../schnittstelle/partie";
import { alsLehrpartie, istLehrpartie, LEHR_ELO } from "./lehrpartie";
import { schonEingetreten } from "./quests";
import { standNachPartie } from "./rueckweg";
import { leererAbenteuerstand } from "./spielstand";

const lies = (name: string) =>
  JSON.parse(
    readFileSync(new URL(`../../../../inhalte/abenteuer/${name}.json`, import.meta.url), "utf8"),
  ) as Record<string, unknown>;
const DATEN = {
  begegnungen: lies("begegnungen").begegnungen,
  gegner: lies("gegner").gegner,
  orte: lies("orte").orte,
  quests: lies("quests").quests,
  runden: [],
  karten: [],
} as unknown as Spieldaten;

const DRACHENFEST = "summitCity.drachenfest";
const STAND = leererAbenteuerstand(new Date("2026-12-27"), "Kim", 1200, true);

function auftrag(begegnung: string): Partieauftrag {
  const a = auftragFuer(begegnung, DATEN, STAND);
  if (!a) throw new Error(`${begegnung} fehlt`);
  return a;
}

function ergebnis(kennung: string, ausgang: Partieergebnis["ausgang"] = "sieg"): Partieergebnis {
  return {
    kennung,
    appPartieId: "p",
    ausgang,
    ende: null,
    pgn: "",
    halbzuege: 40,
    sekunden: 600,
    gespielteKarten: [],
    ruecknahmen: 0,
    momente: [],
    kipppunkt: null,
    genauigkeit: null,
    geschaetzteStaerke: null,
    beendet: "2026-12-27T10:00:00Z",
  };
}

describe("Lehrpartie: Auftrag", () => {
  it("behält Figur und Variante, senkt die Stärke fest und zählt für nichts", () => {
    const normal = auftrag(DRACHENFEST);
    const lehre = alsLehrpartie(normal);
    expect(lehre).toMatchObject({
      begegnung: DRACHENFEST,
      variante: "drache",
      profil: normal.profil,
      lehrpartie: true,
      zaehltFuerApp: false,
      uhr: null,
    });
    expect(lehre.staerke.zielElo).toBe(LEHR_ELO);
    expect(normal.staerke.zielElo).toBeGreaterThan(LEHR_ELO);
    expect(istLehrpartie(lehre.kennung)).toBe(true);
    expect(istLehrpartie(normal.kennung)).toBe(false);
    expect(lehre.kennung.split("#")[0]).toBe(DRACHENFEST);
  });
});

describe("Lehrpartie: Rückweg", () => {
  const lehre = alsLehrpartie(auftrag(DRACHENFEST)).kennung;

  it("setzt nur ihre drei Variablen: keine Münzen, kein Protokoll, keine Freigabe, keine Quest", () => {
    const { stand, begegnung } = standNachPartie(
      { ...STAND, laufendePartie: lehre },
      ergebnis(lehre),
      DATEN,
    );
    expect(begegnung).toBe(DRACHENFEST);
    expect(stand.dialogvariablen).toEqual({
      ...STAND.dialogvariablen,
      lehrpartieGespielt: true,
      lehrpartieAusgang: "sieg",
      lehrpartieEnde: "",
    });
    expect(stand.laufendePartie).toBeNull();
    expect(stand.muenzen).toBe(STAND.muenzen);
    expect(stand.wertung).toBe(STAND.wertung);
    expect(stand.protokoll).toEqual([]);
    expect(stand.freieVarianten).toBeUndefined();
    const schritt = DATEN.quests.find((q) => q.kennung === DRACHENFEST)?.schritte[0];
    if (!schritt) throw new Error("Quest fehlt");
    expect(schonEingetreten(schritt.ereignis, stand)).toBe(false);
  });

  it("der erste echte Sieg danach bringt alles und löscht das Zeichen der Lehrpartie", () => {
    const nachLehre = standNachPartie(STAND, ergebnis(lehre), DATEN).stand;
    const { stand } = standNachPartie(nachLehre, ergebnis(`${DRACHENFEST}#x`), DATEN);
    expect(stand.dialogvariablen.lehrpartieGespielt).toBe(false);
    expect(stand.freieVarianten).toEqual(["drache"]);
    expect(stand.protokoll).toHaveLength(1);
  });

  it("nennt das Aufgeben, damit die Figur es anspricht", () => {
    const e = {
      ...ergebnis(lehre, "niederlage"),
      ende: { art: "aufgabe", sieger: "black" } as const,
    };
    const { stand } = standNachPartie(STAND, e, DATEN);
    expect(stand.dialogvariablen.lehrpartieEnde).toBe("aufgabe");
  });

  it("bietet nach einer Niederlage keinen Wiedereinstieg an", () => {
    const e = ergebnis(lehre, "niederlage");
    expect(wiedereinstiegMoeglich(e, DRACHENFEST, DATEN, STAND)).toBe(false);
  });
});

describe("Lehrpartie: Aufruf aus Ink", () => {
  it("ruft beginneLehrpartie mit der Begegnung", () => {
    const ink = `EXTERNAL beginneLehrpartie(begegnung)
=== start ===
Hier gilt das Gegenteil.
~ beginneLehrpartie("cedarCreek.raeuberschach")
-> END
`;
    const aufrufe: string[] = [];
    const wirkungen = {
      beginneLehrpartie: (k: string) => aufrufe.push(k),
    } as unknown as Wirkungen;
    const json = new Compiler(ink).Compile().ToJson() ?? "";
    const g = new Geschichte(json, wirkungen, {}, "Kim");
    g.starte("start");
    for (let i = 0; i < 3 && aufrufe.length === 0; i++) g.weiter();
    expect(aufrufe).toEqual(["cedarCreek.raeuberschach"]);
  });
});
