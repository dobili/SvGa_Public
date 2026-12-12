/**
 * Sitzende unter Gehenden davor (Befund des Autors 12.12.2026: Juno lief vor dem sitzenden
 * Schaffner und wurde teils von ihm verdeckt). Wer vor einer Bank vorbeigeht, hebt heldtiefe.ts knapp
 * über die Bank; die Sitzende (sitzplatz.ts) und der Vordergrund ihres Sitzes (vordergrund.ts)
 * müssen darunter bleiben, über der Bank selbst.
 */
import { describe, expect, it } from "vitest";
import { heldtiefe, tiefenmoebel } from "./heldtiefe";
import { SITZ_TIEFENABSTAND, sitzlage } from "./sitzplatz";
import { VORDERGRUND_ABSTAND } from "./vordergrund";

const K = 16;
/** Bank 32 × 32 auf (0, 48), gesperrt nur die obere Hälfte, Sortierlinie 78 unter dem Fuß davor. */
const BANK = {
  name: "bahnsteigBank",
  x: 0,
  y: 48,
  tiefe: 78,
  angabe: {
    breite: 32,
    hoehe: 32,
    kollision: true,
    maske_fein: ["########", "########", "........", "........"],
  },
};
const bild = (x: number, y: number) => ({ x: x - 10, y: y - 28, breite: 20, hoehe: 38 });

describe("Sitzende und Gehende davor", () => {
  const moebel = tiefenmoebel([BANK], K);
  const gehende = heldtiefe(16, 74, bild(16, 74), moebel, K).tiefe;
  const sitzende = sitzlage({ ...BANK, breite: 32, hoehe: 32 }, { x: 0, y: 3 }, K).tiefe;

  it("die Gehende vor der Bank liegt über der Sitzenden und dem Vordergrund des Sitzes", () => {
    expect(gehende).toBeGreaterThan(BANK.tiefe);
    expect(gehende).toBeGreaterThan(sitzende);
    expect(gehende).toBeGreaterThan(sitzende + VORDERGRUND_ABSTAND);
  });

  it("die Sitzende liegt über ihrer Bank", () => {
    expect(sitzende).toBe(BANK.tiefe + SITZ_TIEFENABSTAND);
    expect(sitzende).toBeGreaterThan(BANK.tiefe);
  });

  it("wer hinter der Bank geht, bleibt unter der Sitzenden", () => {
    expect(heldtiefe(16, 44, bild(16, 44), moebel, K).tiefe).toBeLessThan(sitzende);
  });
});
