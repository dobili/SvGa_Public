/**
 * Tests: eigene Eröffnungsabweichungen als Wiederholungskarten (Funktion B): Aufnehmen nach der
 * Auswertung, eine Karte je Stellung, Nachtrag, „Nicht üben“ und Lesen gespeicherter Stände.
 */
import { describe, expect, it } from "vitest";
import { leereDaten, wandleUm } from "../speicher/format";
import type { Partieeintrag } from "../speicher/partieeintrag";
import { partieAus, QUELLEN } from "../spiel/eroeffnungsabweichung.testhilfe";
import {
  abweichungskarte,
  eintragAus,
  LEERER_ABWEICHUNGSSTAND,
  mitGeprueftenPartien,
  mitVerworfen,
  ungepruefte,
  type Abweichungsdaten,
} from "./eigeneabweichungen";
import { beantworte, faellige } from "./wiederholung";

const JETZT = new Date("2026-12-05T10:00:00.000Z");
const SCHOTTISCH_LC4 = "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Bc4";
/** Kennung der Stellung vor 5. Lc4 (ohne Zugzähler). */
const KENNUNG = "r1bqkb1r/pppp1ppp/2n2n2/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq -";
const LEER: Abweichungsdaten = { eigeneAbweichungen: LEERER_ABWEICHUNGSSTAND, karten: {} };

/** Ein ausgewerteter Eintrag (Werte nur der Länge nach). */
function eintrag(zuege: string, id: string, begonnen: string, ausgewertet = true): Partieeintrag {
  const partie = partieAus(zuege, "white", id, begonnen);
  const werte = ausgewertet ? partie.zuege.map(() => 0).concat(0) : [];
  return { partie, werte, beste: werte.map(() => ""), abstaende: [], varianten: [] };
}

const P1 = eintrag(SCHOTTISCH_LC4, "p1", "2026-12-01T10:00:00.000Z");
const P2 = eintrag(SCHOTTISCH_LC4, "p2", "2026-12-03T10:00:00.000Z");
/** Der Eintrag, wie die Auswertung ihn aus der Abweichung in P1 baut. */
const FUND = eintragAus(
  {
    halbzug: 8,
    fen: "r1bqkb1r/pppp1ppp/2n2n2/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 1 5",
    kennung: KENNUNG,
    gespielt: "Bc4",
    buchzuege: ["Nc3"],
    eroeffnung: "Schottische Partie",
    kapitel: 2,
    abbildung: "2.33",
  },
  P1.partie,
);

describe("mitGeprueftenPartien", () => {
  it("nimmt die Abweichung als Eintrag und heute fällige Karte auf", () => {
    const neu = mitGeprueftenPartien(LEER, [P1], [P1], QUELLEN, JETZT);
    expect(neu.eigeneAbweichungen.eintraege[KENNUNG]).toMatchObject({
      gespielt: "Bc4",
      buchzuege: ["Nc3"],
      partie: "p1",
      verworfen: false,
    });
    expect(faellige(neu.karten, JETZT)).toEqual([abweichungskarte(KENNUNG)]);
    expect(neu.eigeneAbweichungen.geprueft).toEqual(["p1"]);
  });

  it("dieselbe Stelle aus zwei Partien ergibt eine Karte", () => {
    const neu = mitGeprueftenPartien(LEER, [P1, P2], [P2, P1], QUELLEN, JETZT);
    expect(Object.keys(neu.karten)).toEqual([abweichungskarte(KENNUNG)]);
    expect(neu.eigeneAbweichungen.eintraege[KENNUNG]?.partie).toBe("p2");
  });

  it("Partie ohne Abweichung: nur als geprüft vermerkt", () => {
    const imBuch = eintrag("e4 e5 Nf3 Nc6 Bb5", "p3", "2026-12-02T10:00:00.000Z");
    const neu = mitGeprueftenPartien(LEER, [imBuch], [imBuch], QUELLEN, JETZT);
    expect(neu.karten).toEqual({});
    expect(neu.eigeneAbweichungen.geprueft).toEqual(["p3"]);
  });

  it("eine neue Partie mit derselben Abweichung holt die geübte Karte nach Kasten 1", () => {
    const erst = mitGeprueftenPartien(LEER, [P1], [P1], QUELLEN, JETZT);
    const karte = abweichungskarte(KENNUNG);
    const geuebt = beantworte(erst.karten[karte] ?? null, "richtig", new Date("2026-12-05T11:00Z"));
    expect(geuebt.kasten).toBe(2);
    const mitUebung = { ...erst, karten: { [karte]: geuebt } };
    const p3 = eintrag(SCHOTTISCH_LC4, "p3", "2026-12-06T10:00:00.000Z");
    const danach = mitGeprueftenPartien(mitUebung, [p3], [p3, P1], QUELLEN, JETZT);
    expect(danach.karten[karte]?.kasten).toBe(1);
    // Eine ältere Partie (Nachtrag) ändert die geübte Karte nicht.
    const alt = mitGeprueftenPartien(mitUebung, [P2], [P2, P1], QUELLEN, JETZT);
    expect(alt.karten[karte]?.kasten).toBe(2);
  });

  it("Partien, die nicht mehr gespeichert sind, fallen aus „geprüft“", () => {
    const erst = mitGeprueftenPartien(LEER, [P1], [P1], QUELLEN, JETZT);
    const neu = mitGeprueftenPartien(erst, [P2], [P2], QUELLEN, JETZT);
    expect(neu.eigeneAbweichungen.geprueft).toEqual(["p2"]);
  });
});

describe("ungepruefte", () => {
  it("nur ausgewertete, ungeprüfte Partien, älteste zuerst", () => {
    const offen = eintrag(SCHOTTISCH_LC4, "p4", "2026-12-04T10:00:00.000Z", false);
    const stand = { ...LEERER_ABWEICHUNGSSTAND, geprueft: ["p1"] };
    expect(ungepruefte([offen, P2, P1], stand).map((e) => e.partie.id)).toEqual(["p2"]);
    const alle = ungepruefte([P2, P1], LEERER_ABWEICHUNGSSTAND).map((e) => e.partie.id);
    expect(alle).toEqual(["p1", "p2"]);
  });

  it("nach einer Änderung der Regeln gelten alle als ungeprüft", () => {
    const alt = { ...LEERER_ABWEICHUNGSSTAND, regeln: 0, geprueft: ["p1", "p2"] };
    expect(ungepruefte([P2, P1], alt)).toHaveLength(2);
  });
});

describe("mitVerworfen", () => {
  it("„Nicht üben“ nimmt die Karte weg, und spätere Partien bringen sie nicht zurück", () => {
    const erst = mitGeprueftenPartien(LEER, [P1], [P1], QUELLEN, JETZT);
    const weg = mitVerworfen(erst, KENNUNG, FUND, true, JETZT);
    expect(weg.karten).toEqual({});
    expect(weg.eigeneAbweichungen.eintraege[KENNUNG]?.verworfen).toBe(true);
    const spaeter = mitGeprueftenPartien(weg, [P2], [P2, P1], QUELLEN, JETZT);
    expect(spaeter.karten).toEqual({});
  });

  it("„Doch üben“ legt die Karte wieder an, auch vor dem Nachtrag", () => {
    const weg = mitVerworfen(LEER, KENNUNG, FUND, true, JETZT);
    const wieder = mitVerworfen(weg, KENNUNG, FUND, false, JETZT);
    expect(faellige(wieder.karten, JETZT)).toEqual([abweichungskarte(KENNUNG)]);
    expect(wieder.eigeneAbweichungen.eintraege[KENNUNG]?.verworfen).toBe(false);
  });
});

describe("Speicherformat 12", () => {
  it("ein Stand übersteht Speichern und Lesen", () => {
    const neu = mitGeprueftenPartien(LEER, [P1], [P1], QUELLEN, JETZT);
    const daten = { ...leereDaten(JETZT), ...neu };
    const gelesen = wandleUm(JSON.parse(JSON.stringify(daten)), JETZT);
    expect(gelesen.ok && gelesen.daten.eigeneAbweichungen).toEqual(neu.eigeneAbweichungen);
    expect(gelesen.ok && gelesen.daten.karten).toEqual(neu.karten);
  });

  it("Format 11 ohne das Feld liest sich als leerer Stand", () => {
    const alt: Record<string, unknown> = { ...leereDaten(JETZT), schemaVersion: 11 };
    delete alt.eigeneAbweichungen;
    const gelesen = wandleUm(JSON.parse(JSON.stringify(alt)), JETZT);
    expect(gelesen.ok && gelesen.vonVersion).toBe(11);
    expect(gelesen.ok && gelesen.daten.eigeneAbweichungen).toEqual(LEERER_ABWEICHUNGSSTAND);
  });

  it("kaputte Einträge fallen weg, gültige bleiben", () => {
    const roh = {
      ...leereDaten(JETZT),
      eigeneAbweichungen: {
        regeln: 1,
        geprueft: ["p1", 7],
        eintraege: { kaputt: { fen: 3 }, [KENNUNG]: { ...FUND, kapitel: "zwei" } },
      },
    };
    const gelesen = wandleUm(JSON.parse(JSON.stringify(roh)), JETZT);
    if (!gelesen.ok) throw new Error("nicht gelesen");
    expect(gelesen.daten.eigeneAbweichungen.geprueft).toEqual(["p1"]);
    expect(Object.keys(gelesen.daten.eigeneAbweichungen.eintraege)).toEqual([KENNUNG]);
    expect(gelesen.daten.eigeneAbweichungen.eintraege[KENNUNG]?.kapitel).toBeNull();
  });
});
