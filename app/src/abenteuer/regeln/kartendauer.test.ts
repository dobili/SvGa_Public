/**
 * Tests der Wirkdauer der Karten (regeln/kartendauer.ts, Wünsche des Autors, 7.12.2026): Dauer in
 * eigenen Zügen, ganze Partie, Einsätze (je Werkzeug bei der Endspielfibel), Schalter.
 */
import { describe, expect, it } from "vitest";
import kartendatei from "../../../../inhalte/abenteuer/karten.json";
import type { Kartensorte, Kartenspiel } from "../schnittstelle/karten";
import { leererAbenteuerstand } from "./spielstand";
import { mitGespielterKarte } from "./karten";
import {
  kartenrest,
  offeneAnzeige,
  einsatzMoeglich,
  gesamtEinsaetze,
  mitEinsatz,
  mitUmgeschalteterAnzeige,
  restEinsaetze,
  restZuege,
  wirktNoch,
} from "./kartendauer";

const SORTEN = kartendatei.karten as unknown as Kartensorte[];
const sorte = (kennung: string): Kartensorte => {
  const s = SORTEN.find((x) => x.kennung === kennung);
  if (!s) throw new Error(`Karte ${kennung} fehlt`);
  return s;
};
const LAGE = { eigeneZuege: 4, halbzug: 8, beendet: false, leserAmZug: true, engineDenkt: false };
const spiel = (kennung: string, zusatz: Partial<Kartenspiel> = {}): Kartenspiel => ({
  kennung,
  stufe: sorte(kennung).stufe,
  halbzug: 8,
  ...zusatz,
});

describe("Wirkdauer der Karten", () => {
  it("hat die Dauer und Einsätze aus den Wünschen des Autors", () => {
    expect(sorte("fingerzeig").dauer).toEqual({ art: "zuege", zuege: 3, schalter: true });
    expect(sorte("gefahrenradar").dauer).toEqual({ art: "zuege", zuege: 5, schalter: true });
    expect(sorte("roentgenblick").dauer).toEqual({ art: "zuege", zuege: 5, schalter: true });
    expect(sorte("warnsignale").dauer).toEqual({ art: "zuege", zuege: 5, schalter: true });
    expect(sorte("abzaehlen").dauer).toEqual({ art: "partie", schalter: true });
    expect(gesamtEinsaetze(sorte("planfinder"))).toBe(2);
    for (const k of ["wasDroht", "taktikspuernase", "waage", "bauernkompass", "elementarmatt"])
      expect(gesamtEinsaetze(sorte(k)), k).toBe(3);
    expect(gesamtEinsaetze(sorte("endspielfibel"))).toBe(9);
    expect(gesamtEinsaetze(sorte("endspielfibel"), "k8-opposition")).toBe(3);
    expect(sorte("zielkompass").dauer).toBeUndefined();
    expect(sorte("faktorenwaage").dauer).toBeUndefined();
  });

  it("zählt die Dauer in eigenen Zügen ab dem Ausspielen", () => {
    const finger = spiel("fingerzeig", { eigeneZuege: 4 });
    expect(restZuege(sorte("fingerzeig"), finger, 4)).toBe(3);
    expect(restZuege(sorte("fingerzeig"), finger, 6)).toBe(1);
    expect(wirktNoch(sorte("fingerzeig"), finger, { ...LAGE, eigeneZuege: 7 })).toBe(false);
    // Zweite Chance nimmt einen Zug zurück: höchstens die volle Dauer.
    expect(restZuege(sorte("fingerzeig"), finger, 3)).toBe(3);
  });

  it("zählt Einsätze, bei der Endspielfibel je Werkzeug", () => {
    const fibel = sorte("endspielfibel");
    const zweiMalOpposition = spiel("endspielfibel", {
      einsaetze: [
        { halbzug: 2, werkzeug: "k8-opposition" },
        { halbzug: 4, werkzeug: "k8-opposition" },
      ],
    });
    expect(restEinsaetze(fibel, zweiMalOpposition, "k8-opposition")).toBe(1);
    expect(restEinsaetze(fibel, zweiMalOpposition, "k9-turmbegriffe")).toBe(3);
    expect(restEinsaetze(fibel, zweiMalOpposition)).toBe(7);
    // Bauernkompass teilt seine drei Einsätze zwischen Bauern und Feldern.
    const kompass = spiel("bauernkompass", {
      einsaetze: [
        { halbzug: 2, werkzeug: "k5-bauern" },
        { halbzug: 4, werkzeug: "k5-felder" },
      ],
    });
    expect(restEinsaetze(sorte("bauernkompass"), kompass)).toBe(1);
  });

  it("erlaubt einen Einsatz je Werkzeug und Stellung, nur am Zug", () => {
    const waage = sorte("waage");
    const eben = spiel("waage", { einsaetze: [{ halbzug: 8 }] });
    expect(einsatzMoeglich(waage, eben, LAGE)).toBe(false);
    expect(einsatzMoeglich(waage, eben, { ...LAGE, halbzug: 10 })).toBe(true);
    expect(einsatzMoeglich(waage, eben, { ...LAGE, halbzug: 10, leserAmZug: false })).toBe(false);
    const fibel = spiel("endspielfibel", {
      einsaetze: [{ halbzug: 8, werkzeug: "k8-opposition" }],
    });
    const lage = LAGE;
    expect(einsatzMoeglich(sorte("endspielfibel"), fibel, lage, "k8-opposition")).toBe(false);
    expect(einsatzMoeglich(sorte("endspielfibel"), fibel, lage, "k8-schluesselfelder")).toBe(true);
  });

  it("verbucht Ausspielen, Einsatz und Schalter im Spielstand", () => {
    const stand = {
      ...leererAbenteuerstand(new Date("2026-12-07T10:00:00Z"), "Kim", 800, true),
      karten: [{ kennung: "endspielfibel", anzahl: 1, erhalten: "x" }],
      partiekarten: {
        deck: ["endspielfibel", "roentgenblick"],
        gespielt: [],
        wiedereinstieg: false,
        letzterHalbzug: null,
      },
    };
    const fibel = sorte("endspielfibel");
    const gespielt = mitGespielterKarte(stand, fibel, 8, {
      eigeneZuege: 4,
      werkzeug: "k8-opposition",
    });
    const nachEinsatz = mitEinsatz(gespielt, "endspielfibel", 10, "k9-turmbegriffe");
    expect(nachEinsatz.partiekarten?.gespielt[0]?.einsaetze).toEqual([
      { halbzug: 8, werkzeug: "k8-opposition" },
      { halbzug: 10, werkzeug: "k9-turmbegriffe" },
    ]);
    // Einsätze kosten keine Karte: Der Besitz bleibt.
    expect(nachEinsatz.karten).toHaveLength(1);
    const roentgen = mitGespielterKarte(nachEinsatz, sorte("roentgenblick"), 10, {
      eigeneZuege: 5,
    });
    const aus = mitUmgeschalteterAnzeige(roentgen, "roentgenblick");
    expect(aus.partiekarten?.gespielt[1]?.aus).toBe(true);
    const wieder = mitUmgeschalteterAnzeige(aus, "roentgenblick");
    expect(wieder.partiekarten?.gespielt[1]?.aus).toBeUndefined();
    expect(wieder.partiekarten?.gespielt[1]?.eigeneZuege).toBe(5);
  });
});

describe("Schutzengel: Rest wie bei den anderen Karten mit Dauer (Kartenprobe 25.12.2026)", () => {
  const engel = sorte("schutzengel");
  const rest = (halbzug: number, dazu: object = {}) =>
    kartenrest(engel, spiel("schutzengel", { halbzug: 10, ...dazu }), { ...LAGE, halbzug })?.rest;

  it("zählt seine fünf eigenen Züge herunter und ist nach dem Aufhalten verbraucht", () => {
    expect([10, 11, 12, 13, 14, 18, 19, 20].map((h) => rest(h))).toEqual([
      5,
      4,
      4,
      3,
      3,
      1,
      undefined,
      undefined,
    ]);
    expect(rest(12, { ausgeloest: true })).toBeUndefined();
    // Zweite Chance vor das Ausspielen zurück: höchstens die volle Dauer.
    expect(rest(8)).toBe(5);
  });
});

describe("Anzeige nach dem Neuladen (offeneAnzeige)", () => {
  const karten = (kennung: string, dazu: object) => ({
    deck: [kennung],
    gespielt: [spiel(kennung, dazu)],
    wiedereinstieg: false,
    letzterHalbzug: 8,
  });
  const sorten = ["fluestern", "endspielfibel", "gefahrenradar", "zweiteChance"].map(sorte);

  it("nennt die in diesem Halbzug gespielte Karte mit ihrem Werkzeug", () => {
    const fluestern = karten("fluestern", { halbzug: 8 });
    expect(offeneAnzeige(fluestern, sorten, 8)?.sorte.kennung).toBe("fluestern");
    expect(offeneAnzeige(fluestern, sorten, 10)).toBeNull();
    const einsaetze = [
      { halbzug: 4, werkzeug: "k9-turmbegriffe" },
      { halbzug: 8, werkzeug: "k8-opposition" },
    ];
    expect(
      offeneAnzeige(karten("endspielfibel", { halbzug: 4, einsaetze }), sorten, 8),
    ).toMatchObject({ werkzeug: "k8-opposition" });
  });

  it("lässt Karten mit Dauer (die rechnen ohnehin) und Karten ohne Bild aus", () => {
    expect(offeneAnzeige(karten("gefahrenradar", { halbzug: 8 }), sorten, 8)).toBeNull();
    expect(offeneAnzeige(karten("zweiteChance", { halbzug: 8 }), sorten, 8)).toBeNull();
  });
});
