/**
 * Tests der Übersicht fälliger Wiederholungen ohne verwaiste Karten (Prüfung 4.12.2026): Die
 * Zahl und der nächste Termin („Nichts fällig. Als Nächstes am …“) kommen nur aus Karten, deren
 * Aufgabe es noch gibt.
 */
process.env.TZ = "Europe/Berlin";

import { describe, expect, it } from "vitest";
import type { Karte, WiederholterTrainer } from "../../../training/wiederholung";
import { uebersichtAus } from "./vorhandeneAufgaben";

const JETZT = new Date(2026, 11, 4, 10);
const karte = (faellig: Date): Karte => ({ kasten: 1, faellig: faellig.toISOString(), verlauf: [] });
/** Filter wie im Hook: Strukturaufgaben „weg-…“ gibt es nicht mehr, alle anderen schon. */
const filtere = (trainer: WiederholterTrainer, ids: readonly string[]) =>
  trainer === "struktur" ? ids.filter((id) => !id.startsWith("weg-")) : ids;

describe("Übersicht fälliger Wiederholungen", () => {
  it("verwaiste Karten zählen nicht und bestimmen nicht den nächsten Termin", () => {
    const alt = karte(new Date(2026, 10, 1));
    const karten = {
      "struktur:weg-1": alt,
      "struktur:weg-2": alt,
      "struktur:weg-3": alt,
      "taktik:taktik-b-7.6": karte(new Date(2026, 11, 9)),
    };
    const uebersicht = uebersichtAus(karten, {}, filtere, JETZT);
    expect(uebersicht.gesamt).toBe(0);
    expect(uebersicht.naechster).toEqual(new Date(2026, 11, 9));
  });

  it("zählt Übungen mit Kapitel und vorhandene Trainer-Aufgaben", () => {
    const karten = {
      "uebung:ueb:a": karte(new Date(2026, 11, 3)),
      "uebung:ueb:ohneStand": karte(new Date(2026, 11, 3)),
      "struktur:s-1": karte(new Date(2026, 11, 4)),
      "struktur:weg-1": karte(new Date(2026, 11, 1)),
    };
    const uebersicht = uebersichtAus(karten, { "ueb:a": { kapitel: 2 } }, filtere, JETZT);
    expect(uebersicht.reihe).toEqual([{ kapitel: 2, id: "ueb:a" }]);
    expect(uebersicht.trainer).toEqual([{ kennung: "struktur", anzahl: 1 }]);
    expect(uebersicht.gesamt).toBe(2);
  });

  it("ohne Karten: kein nächster Termin", () => {
    expect(uebersichtAus({}, {}, filtere, JETZT)).toMatchObject({ gesamt: 0, naechster: null });
  });
});
