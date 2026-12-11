/**
 * Tests der Bögen (verkehrsbogen.ts, Wunsch des Autors 11.12.2026: Zugräder auch in Kurven auf den
 * Schienen): Viertelkreis an einer Ecke mit Halbmesser, Richtung nach der Tangente, Lesen von
 * „x,y,r“ aus Tiled, spitze Ecken bleiben.
 */
import { describe, expect, it } from "vitest";
import { geglaettet } from "./verkehrsbogen";
import { laenge, lageBei, liesRouten, type Route } from "./verkehrsroute";

const ECKE: Route = {
  name: "wuestenzug",
  art: "zug",
  punkte: [
    { x: 52, y: 4 },
    { x: 56, y: 4 },
    { x: 56, y: 10 },
  ],
  radien: [0, 3.5, 0],
  dichte: "land",
  takt: [240, 480],
  hoechstens: 2,
  tempo: 4,
  bilder: [],
  halt: null,
  wenn: null,
  gegen: 0,
};

describe("Bögen", () => {
  it("Viertelkreis: alle Bogenpunkte im Abstand des Halbmessers von der Mitte", () => {
    const b = geglaettet(ECKE);
    const mitte = { x: 52.5, y: 7.5 };
    const bogen = b.punkte.slice(1, -1);
    for (const p of bogen) expect(Math.hypot(p.x - mitte.x, p.y - mitte.y)).toBeCloseTo(3.5, 5);
    expect(bogen[0]).toMatchObject({ x: 52.5, y: 4 });
    expect(bogen.at(-1)?.x).toBeCloseTo(56, 5);
    expect(bogen.at(-1)?.y).toBeCloseTo(7.5, 5);
  });
  it("Richtung folgt der Tangente: rechts, schräg, unten", () => {
    const b = geglaettet(ECKE);
    expect(lageBei(b, 0.2).richtung).toBe("rechts");
    const mitteDesBogens = 0.5 + (Math.PI / 2) * 3.5 * 0.5;
    expect(lageBei(b, mitteDesBogens).richtung).toBe("rechtsUnten");
    expect(lageBei(b, laenge(b) - 0.2).richtung).toBe("unten");
  });
  it("kürzer als die Ecke: Viertelkreis statt zwei Kanten", () => {
    expect(laenge(geglaettet(ECKE))).toBeLessThan(laenge(ECKE));
  });
  it("ohne Halbmesser bleibt die Route, wie sie ist", () => {
    const spitz = { ...ECKE, radien: [0, 0, 0] };
    expect(geglaettet(spitz)).toBe(spitz);
  });
  it("liest den Halbmesser aus „x,y,r“", () => {
    const eigen = [
      { name: "route", value: "52,4;56,4,3.5;56,10" },
      { name: "art", value: "zug" },
    ];
    const karte = { layers: [{ objects: [{ name: "z", type: "verkehr", properties: eigen }] }] };
    const [r] = liesRouten(karte);
    expect(r?.radien).toEqual([0, 3.5, 0]);
    expect(r?.punkte[1]).toEqual({ x: 56, y: 4 });
  });
});
