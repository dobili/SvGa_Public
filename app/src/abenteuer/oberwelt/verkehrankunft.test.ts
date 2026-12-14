/**
 * Story-Ankunft eines Fahrzeugs (Befund 8 des Autors, 14.12.2026, Fernbus Crossroads): Sie setzt
 * kurz vor dem Halt außer Sicht ein, statt gut 100 Felder vorher am Anfang der Route, und kommt in
 * wenigen Sekunden an. „Abbrechen“ (fahreAb) lässt sie durchfahren.
 */
import { describe, expect, it } from "vitest";
import { ANFAHRT_FELDER, fahreAb, neuerVerkehr, schrittVerkehr, setzeZumHalt } from "./verkehr";
import { liesRouten, streckeZu, type Route } from "./verkehrsroute";

/** Route des Fernbusses in Crossroads (crossroads-aussen.json, Stand 14.12.2026). */
const FERNBUS: Route = (() => {
  const objekt = {
    name: "fernbusFahrt",
    type: "verkehr",
    properties: [
      { name: "route", type: "string", value: "-4,25;50,25,1.5;50,22,1.5;-4,22" },
      { name: "art", type: "string", value: "fernbus" },
      { name: "halt", type: "string", value: "2,22" },
      { name: "story", type: "string", value: "true" },
    ],
  };
  const [route] = liesRouten({ layers: [{ objects: [objekt] }] });
  if (!route) throw new Error("Route nicht lesbar");
  return route;
})();
const SICHT = { links: -10, oben: 0, rechts: 70, unten: 40 };
const DT = 0.1;
const WAGEN = 4;

/** Schritte bis `fertig` gilt; Ausgabe die Sekunden (höchstens `grenze`). */
function sekundenBis(v: ReturnType<typeof neuerVerkehr>, fertig: () => boolean, grenze = 60) {
  let t = 0;
  while (!fertig() && t < grenze) {
    schrittVerkehr(v, DT, SICHT, () => false);
    t += DT;
  }
  return t;
}

describe("Story-Ankunft", () => {
  it("setzt kurz vor dem Halt ein und steht nach wenigen Sekunden", () => {
    const v = neuerVerkehr(
      [FERNBUS],
      () => 0,
      () => WAGEN,
    );
    const halt = streckeZu(FERNBUS, FERNBUS.halt ?? { x: 0, y: 0 });
    expect(halt).toBeGreaterThan(100);
    const f = setzeZumHalt(v, FERNBUS, halt);
    expect(f?.strecke).toBe(halt - ANFAHRT_FELDER - WAGEN);
    const dauer = sekundenBis(v, () => f?.tempo === 0 && f.strecke === halt);
    expect(dauer).toBeLessThan(6);
  });

  it("kurze Route: beginnt am Anfang", () => {
    const v = neuerVerkehr(
      [FERNBUS],
      () => 0,
      () => WAGEN,
    );
    expect(setzeZumHalt(v, FERNBUS, 5)?.strecke).toBe(0);
  });

  it("abgebrochen: fährt durch bis zum Ende und verschwindet", () => {
    const v = neuerVerkehr(
      [FERNBUS],
      () => 0,
      () => WAGEN,
    );
    const halt = streckeZu(FERNBUS, FERNBUS.halt ?? { x: 0, y: 0 });
    const f = setzeZumHalt(v, FERNBUS, halt);
    if (f) fahreAb(f);
    sekundenBis(v, () => v.fahrzeuge.length === 0);
    expect(v.fahrzeuge).toHaveLength(0);
  });
});
