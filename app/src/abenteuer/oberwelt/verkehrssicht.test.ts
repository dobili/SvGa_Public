/**
 * Tests für verkehrssicht.ts und die Regeln in verkehr.ts (Wunsch des Autors 21.12.2026): An einem
 * Endpunkt auf der Karte bleibt das Fahrzeug stehen und verschwindet erst außer Sicht; an einem
 * Startpunkt auf der Karte taucht es nur außer Sicht auf; Routen vom Rand zum Rand wie bisher.
 */
import { describe, expect, it } from "vitest";
import { neuerVerkehr, schrittVerkehr, type Darf, type Sicht } from "./verkehr";
import type { Route } from "./verkehrsroute";
import { ausserSicht, fahrzeugAusserSicht, mitInnenenden } from "./verkehrssicht";

const DT = 0.1;
const KARTE = { width: 60, height: 40 };
/** Ausschnitt im Hochformat um (30, 20): 8 Felder breit, 18 hoch. */
const BEI_DER_STATION: Sicht = { links: 26, oben: 11, rechts: 34, unten: 29 };
const WEIT_WEG: Sicht = { links: 0, oben: 0, rechts: 8, unten: 18 };

function route(punkte: { x: number; y: number }[], name = "zurStation"): Route {
  return {
    name,
    art: "auto",
    punkte,
    radien: punkte.map(() => 0),
    dichte: "stadt",
    takt: [0, 0],
    hoechstens: 1,
    tempo: 4,
    bilder: ["pkw"],
    halt: null,
    wenn: null,
    gegen: 0,
  };
}

const NIEMAND = () => false;

describe("Sicht im Hoch- und Querformat", () => {
  it("prüft ein Quadrat mit der längeren Seite und etwas Rand", () => {
    expect(ausserSicht({ x: 14, y: 9 }, WEIT_WEG)).toBe(false); // im Querformat sichtbar
    expect(ausserSicht({ x: 16, y: 9 }, WEIT_WEG)).toBe(true);
  });

  it("erkennt Enden auf der Karte, Routen vom Rand bleiben, wie sie sind", () => {
    const [station, rand] = mitInnenenden(
      [
        route([
          { x: -4, y: 20 },
          { x: 30, y: 20 },
        ]),
        route(
          [
            { x: -4, y: 20 },
            { x: 64, y: 20 },
          ],
          "durch",
        ),
      ],
      KARTE,
    );
    expect([station?.endeInnen, station?.startInnen]).toEqual([true, false]);
    expect([rand?.endeInnen, rand?.startInnen]).toEqual([false, false]);
  });
});

describe("Endpunkt auf der Karte", () => {
  const [r] = mitInnenenden(
    [
      route([
        { x: -4, y: 20 },
        { x: 30, y: 20 },
      ]),
    ],
    KARTE,
  );

  it("hält mit der Front am Ende und bleibt, solange man es sieht", () => {
    if (!r) throw new Error("Route fehlt");
    const v = neuerVerkehr(
      [r],
      () => 0,
      () => 2,
    );
    for (let t = 0; t < 30; t += DT) schrittVerkehr(v, DT, BEI_DER_STATION, NIEMAND);
    expect(v.fahrzeuge).toHaveLength(1);
    const f = v.fahrzeuge[0];
    expect(f?.angekommen).toBe(true);
    expect(f?.tempo).toBe(0);
    expect(f?.strecke).toBeCloseTo(34 - 1); // Front am Ende (Länge 34, Fahrzeug 2)
    // Kein zweites, solange das erste an der Station steht.
    for (let t = 0; t < 30; t += DT) schrittVerkehr(v, DT, BEI_DER_STATION, NIEMAND);
    expect(v.fahrzeuge).toHaveLength(1);
  });

  it("verschwindet erst außer Sicht", () => {
    if (!r) throw new Error("Route fehlt");
    const v = neuerVerkehr(
      [r],
      () => 0,
      () => 2,
    );
    for (let t = 0; t < 30; t += DT) schrittVerkehr(v, DT, BEI_DER_STATION, NIEMAND);
    const f = v.fahrzeuge[0];
    if (!f) throw new Error("kein Fahrzeug");
    expect(fahrzeugAusserSicht(f, BEI_DER_STATION)).toBe(false);
    // Der Held geht weg (die Route bleibt in Sichtnähe, aber das Fahrzeug außer Sicht).
    const daneben: Sicht = { links: 0, oben: 2, rechts: 8, unten: 20 };
    schrittVerkehr(v, DT, daneben, NIEMAND);
    expect(v.fahrzeuge.includes(f)).toBe(false);
  });
});

describe("Startpunkt auf der Karte", () => {
  const [r] = mitInnenenden(
    [
      route([
        { x: 30, y: 20 },
        { x: 64, y: 20 },
      ]),
    ],
    KARTE,
  );

  it("taucht nicht im Bild auf, sondern erst, wenn der Anfang außer Sicht ist", () => {
    if (!r) throw new Error("Route fehlt");
    expect(r.startInnen).toBe(true);
    const v = neuerVerkehr(
      [r],
      () => 0,
      () => 2,
    );
    for (let t = 0; t < 10; t += DT) schrittVerkehr(v, DT, BEI_DER_STATION, NIEMAND);
    expect(v.fahrzeuge).toHaveLength(0);
    const rechts: Sicht = { links: 44, oben: 11, rechts: 52, unten: 29 }; // Route in Sichtnähe
    schrittVerkehr(v, DT, rechts, NIEMAND);
    expect(v.fahrzeuge).toHaveLength(1);
  });
});

describe("Einfahrt vor dem Helden", () => {
  it("setzt keinen Wagen ein, der gleich vor dem Helden halten müsste (Übergang am Rand)", () => {
    // Held am Übergang auf (1, 20): Feld frei (belegt sieht ihn nicht), aber der Grundriss trifft.
    const r = route(
      [
        { x: -4, y: 20 },
        { x: 64, y: 20 },
      ],
      "durch",
    );
    const v = neuerVerkehr(
      [r],
      () => 0,
      () => 2,
    );
    const amHelden: Darf = (_f, neu) => !(neu >= 4 && neu <= 7);
    const amRand: Sicht = { links: 0, oben: 11, rechts: 8, unten: 29 };
    for (let t = 0; t < 10; t += DT) schrittVerkehr(v, DT, amRand, NIEMAND, undefined, amHelden);
    expect(v.fahrzeuge).toHaveLength(0);
    // Der Held geht weiter: Jetzt fährt einer ein.
    schrittVerkehr(v, DT, amRand, NIEMAND, undefined, () => true);
    expect(v.fahrzeuge).toHaveLength(1);
  });
});

describe("Rückzug hinter dem Rand (Dinerprobe 22.12.2026)", () => {
  const r = route(
    [
      { x: -4, y: 20 },
      { x: 64, y: 20 },
    ],
    "durch",
  );
  /** Der Held steht an der Randkachel (1, 20): Wer dorthin führe, darf nicht. */
  const heldAmRand: Darf = (_f, neu) => -4 + neu + 1 < 1;
  const amRand: Sicht = { links: 0, oben: 11, rechts: 8, unten: 29 };

  it("ein Wagen, der noch ganz hinter dem Rand steckt, zieht sich zurück, statt halb im Bild zu warten", () => {
    const v = neuerVerkehr(
      [r],
      () => 0,
      () => 2,
    );
    v.bisNaechstes.set(r.name, 1000); // kein neuer
    v.fahrzeuge.push({
      id: 1,
      route: r,
      bild: "pkw",
      laenge: 2,
      strecke: 1,
      tempo: 4,
      haltBei: null,
    });
    schrittVerkehr(v, DT, amRand, NIEMAND, undefined, heldAmRand);
    expect(v.fahrzeuge).toHaveLength(0);
  });

  it("ein Wagen, der schon im Bild ist, wartet weiter (nichts verschwindet im Bild)", () => {
    const v = neuerVerkehr(
      [r],
      () => 0,
      () => 2,
    );
    v.bisNaechstes.set(r.name, 1000);
    v.fahrzeuge.push({
      id: 1,
      route: r,
      bild: "pkw",
      laenge: 2,
      strecke: 6,
      tempo: 0,
      haltBei: null,
    });
    for (let t = 0; t < 3; t += DT) schrittVerkehr(v, DT, amRand, NIEMAND, undefined, heldAmRand);
    expect(v.fahrzeuge).toHaveLength(1);
  });
});
