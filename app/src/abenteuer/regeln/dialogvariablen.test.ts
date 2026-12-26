// Dialogvariablen aus Ergebnissen: Namen wie in den Ink-Dateien der Helfer.
import { MINUTEN_JE_STUNDE, MINUTEN_JE_TAG } from "./spieluhr";
import { describe, expect, it } from "vitest";
import {
  variablenNachBesuch,
  variablenAusBesitz,
  variablenNachFund,
  variablenNachNadel,
  variablenNachDialog,
  variablenNachPartie,
  variablenNachRunde,
} from "./dialogvariablen";
import { leererAbenteuerstand } from "./spielstand";

describe("Dialogvariablen aus Ergebnissen", () => {
  it("merkt sich die Art des Endes, damit „Matt!“ nur nach einem Matt kommt", () => {
    expect(
      variablenNachPartie("herausforderer.henry", "niederlage", {}, 40, "aufgabe")
        .endeHerausfordererHenry,
    ).toBe("aufgabe");
    expect(
      variablenNachPartie("herausforderer.henry", "sieg", {}, 30, "matt").endeHerausfordererHenry,
    ).toBe("matt");
    expect(variablenNachPartie("herausforderer.henry", "sieg", {}, 30, null)).toHaveProperty(
      "endeHerausfordererHenry",
      "",
    );
    expect(variablenNachPartie("herausforderer.henry", "sieg")).not.toHaveProperty(
      "endeHerausfordererHenry",
    );
  });

  it("zählt Remis, damit der zweite Remis-Nachsatz anders klingt (Spieltest Akt 4)", () => {
    expect(
      variablenNachPartie("herausforderer.mats", "remis", { remisHerausfordererMats: 1 })
        .remisHerausfordererMats,
    ).toBe(2);
    expect(variablenNachPartie("herausforderer.mats", "sieg")).not.toHaveProperty(
      "remisHerausfordererMats",
    );
  });

  it("bildet die Langform mit Ort aus der Kennung der Begegnung", () => {
    expect(variablenNachPartie("mapleFalls.clubkampf", "sieg")).toEqual({
      ausgangMapleFallsClubkampf: "sieg",
      siegeMapleFallsClubkampf: 1,
      partienMapleFallsClubkampf: 1,
    });
    expect(
      variablenNachPartie("riverton.harlan", "sieg", { siegeRivertonHarlan: 2 })
        .siegeRivertonHarlan,
    ).toBe(3);
    expect(
      variablenNachPartie("riverton.harlan", "niederlage", {
        siegeRivertonHarlan: 2,
        partienRivertonHarlan: 4,
      }),
    ).toEqual({
      ausgangRivertonHarlan: "niederlage",
      partienRivertonHarlan: 5,
    });
    expect(variablenNachPartie("cedarCreek.rosaDuell", "niederlage")).toEqual({
      ausgangCedarCreekRosaDuell: "niederlage",
      partienCedarCreekRosaDuell: 1,
    });
    // Abgebrochen zählt nicht als gespielte Partie (Nachsätze nach Revanchen, 8.12.2026).
    expect(variablenNachPartie("cedarCreek.rosaDuell", "abgebrochen")).toEqual({
      ausgangCedarCreekRosaDuell: "abgebrochen",
    });
  });

  it("merkt die Länge der Partie in Zügen (Nachgespräch nach Länge, R2)", () => {
    expect(variablenNachPartie("mapleFalls.ersteLektion", "sieg", {}, 7)).toEqual({
      ausgangMapleFallsErsteLektion: "sieg",
      siegeMapleFallsErsteLektion: 1,
      partienMapleFallsErsteLektion: 1,
      zuegeMapleFallsErsteLektion: 4,
    });
    expect(
      variablenNachPartie("mapleFalls.ersteLektion", "niederlage", {}, 60)
        .zuegeMapleFallsErsteLektion,
    ).toBe(30);
  });

  it("zählt eine Aufgabe vor dem ersten Zug als kurze Partie, nicht als unbekannte (N94)", () => {
    const danach = variablenNachPartie("siliconBay.theoPartie", "niederlage", {}, 0, "aufgabe");
    expect(danach.zuegeSiliconBayTheoPartie).toBe(1);
  });

  it("merkt bestandene Runden unter dem Namen der Runde", () => {
    expect(variablenNachRunde("mapleFalls.reiheSam", true)).toEqual({
      reiheSamBestanden: true,
      mapleFallsReiheSamBestanden: true,
      reiheSamVersucht: true,
      mapleFallsReiheSamVersucht: true,
    });
    expect(variablenNachRunde("wegMapleCedar.tafel", true)).toMatchObject({
      wegMapleCedarTafelBestanden: true,
    });
    expect(variablenNachFund("schluessel")).toEqual({ gefundenSchluessel: true });
    // Auch ohne Bestehen gilt die Runde als versucht (Rätseltafeln reagieren auf den Fehlversuch).
    expect(variablenNachRunde("wegMapleCedar.tafel", false)).toEqual({
      tafelVersucht: true,
      wegMapleCedarTafelVersucht: true,
    });
  });

  it("fehlerfrei nur mit Bestehen und jeder Aufgabe richtig (Vorschlag S1, 11.12.2026)", () => {
    expect(variablenNachRunde("mapleFalls.reiheSam", true, true)).toMatchObject({
      reiheSamFehlerfrei: true,
      mapleFallsReiheSamFehlerfrei: true,
      reiheSamBestanden: true,
    });
    expect(variablenNachRunde("mapleFalls.reiheSam", true)).not.toHaveProperty(
      "reiheSamFehlerfrei",
    );
    expect(variablenNachRunde("mapleFalls.reiheSam", false, true)).not.toHaveProperty(
      "reiheSamFehlerfrei",
    );
  });

  it("merkt den ersten Besuch eines Ortes", () => {
    expect(variablenNachBesuch("cedarCreek")).toEqual({ besuchtCedarCreek: true });
  });

  it("leitet Besitz, Münzen und die Karte unter dem Helden für Dialoge ab", () => {
    const stand = {
      ...leererAbenteuerstand(new Date("2026-11-08T12:00:00Z"), "Kim", null, false),
      muenzen: 25,
      gegenstaende: ["taschenlampe"],
      karten: [{ kennung: "kuehlerKopf", anzahl: 1, erhalten: "2026-11-08T12:00:00Z" }],
    };
    expect(variablenAusBesitz(stand, new Date(2027, 0, 15))).toEqual({
      muenzen: 25,
      // Saisonturniere: Januar 2027 gehört zum Winter 2026 (regeln/saison.ts).
      saison: "winter",
      saisonJahr: 2026,
      // Ward auf der Parkbank oder im Sessel (summit-city-huette.ink, ward_lektion).
      hierKarte: stand.position.karte,
      hatTaschenlampe: true,
      hatKarteKuehlerKopf: true,
      // Spieluhr: neuer Stand am ersten Tag um 8 Uhr (regeln/spieluhr.ts).
      stunde: 8,
      spieleabendTag: false,
    });
  });

  it("Spieleabend bei Greta: gerader Spieltag und Stunde der Spieluhr", () => {
    const stand = leererAbenteuerstand(new Date("2026-11-08T12:00:00Z"), "Kim", null, false);
    const zweiterAbend = { ...stand, spieluhr: MINUTEN_JE_TAG + 19 * MINUTEN_JE_STUNDE };
    expect(variablenAusBesitz(zweiterAbend)).toMatchObject({ stunde: 19, spieleabendTag: true });
    const dritterMorgen = { ...stand, spieluhr: 2 * MINUTEN_JE_TAG + 7 * MINUTEN_JE_STUNDE };
    expect(variablenAusBesitz(dritterMorgen)).toMatchObject({ stunde: 7, spieleabendTag: false });
  });

  it("zählt die Nadel von 0 bis 3", () => {
    expect(variablenNachNadel("mapleFalls", null)).toEqual({ nadelMapleFalls: 0 });
    expect(variablenNachNadel("cedarCreek", "gold")).toEqual({ nadelCedarCreek: 3 });
  });
});

describe("Variablen nach einem Dialog", () => {
  it("ein Fund während des Dialogs bleibt, auch wenn Ink den Startwert zurückgibt", () => {
    const vorher = { gefundenSchluessel: false };
    const jetzt = { gefundenSchluessel: true, muenzenX: 1 };
    const ausInk = { gefundenSchluessel: false, albescuGetroffen: true };
    expect(variablenNachDialog(vorher, jetzt, ausInk)).toEqual({
      gefundenSchluessel: true,
      muenzenX: 1,
      albescuGetroffen: true,
    });
  });

  it("was Ink selbst ändert, gewinnt sonst", () => {
    expect(variablenNachDialog({ a: 1 }, { a: 1 }, { a: 2 })).toEqual({ a: 2 });
  });

  it("Zwischenstand: was Ink selbst gesichert hat, ist keine Änderung der Hülle", () => {
    // Knoten 1: Ink setzt x = 1, die Oberwelt sichert (useDialogende.ts, sichereVariablen).
    const vorher = { x: 0, gefundenSchluessel: false };
    const erst = variablenNachDialog(vorher, vorher, { x: 1, gefundenSchluessel: false });
    expect(erst).toEqual({ x: 1, gefundenSchluessel: false });
    // Dazwischen setzt die Hülle einen Fund; am Ende hat Ink x = 2 und kennt den Fund nicht.
    const jetzt = { ...erst, gefundenSchluessel: true };
    const ende = variablenNachDialog(vorher, jetzt, { x: 2, gefundenSchluessel: false }, erst);
    expect(ende).toEqual({ x: 2, gefundenSchluessel: true });
  });
});
