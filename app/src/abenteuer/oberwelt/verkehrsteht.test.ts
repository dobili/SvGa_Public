/**
 * Story-Fahrzeug, das beim Betreten schon am Halt steht (Routeneigenschaft `steht`, Wunsch S2
 * 19.12.2026, Schulbus Cedar Creek): Die Bedingung wird beim Laden ausgewertet
 * (regeln/figurbedingung.ts), die Route liest nur „true“ (verkehrsroute.ts), das Fahrzeug steht
 * an derselben Stelle wie nach einer Ankunft und fährt erst nach `fahreAb` (verkehr.ts).
 */
import { describe, expect, it } from "vitest";
import { ohneFigurenNachBedingung } from "../regeln/figurbedingung";
import { fahreAb, neuerVerkehr, schrittVerkehr, setzeZumHalt, stelleAnDenHalt } from "./verkehr";
import { liesRouten, streckeZu, type Route } from "./verkehrsroute";

const BEDINGUNG = "teamAngekommen und nicht endeAkt1Gesehen";
const karte = {
  layers: [
    {
      name: "verkehr",
      objects: [
        {
          name: "bus",
          type: "verkehr",
          properties: [
            { name: "route", type: "string", value: "-4,22;29,22;33,26;40,26" },
            { name: "art", type: "string", value: "bus" },
            { name: "halt", type: "string", value: "35,26" },
            { name: "story", type: "string", value: "true" },
            { name: "steht", type: "string", value: BEDINGUNG },
          ],
        },
      ],
    },
  ],
};

const routeBei = (variablen: Record<string, unknown>): Route => {
  const r = liesRouten(ohneFigurenNachBedingung(karte, () => undefined, variablen))[0];
  if (!r) throw new Error("Route fehlt");
  return r;
};
const SICHT = { links: 0, oben: 0, rechts: 60, unten: 40 };

describe("Fahrzeug steht am Halt", () => {
  it("wertet die Bedingung beim Laden aus", () => {
    expect(routeBei({ teamAngekommen: true }).stehtAmHalt).toBe(true);
    expect(routeBei({ teamAngekommen: true, endeAkt1Gesehen: true }).stehtAmHalt).toBeUndefined();
    expect(routeBei({}).stehtAmHalt).toBeUndefined();
  });

  it("steht dort, wo eine Ankunft hält, und fährt erst nach der Abfahrt", () => {
    const r = routeBei({ teamAngekommen: true });
    const halt = streckeZu(r, r.halt ?? { x: 0, y: 0 });
    const v = neuerVerkehr(
      [r],
      () => 0.5,
      () => 3,
    );
    const f = stelleAnDenHalt(v, r, halt);
    expect(f?.strecke).toBe(halt);
    for (let i = 0; i < 20; i++) schrittVerkehr(v, 0.1, SICHT, () => false);
    expect(f?.strecke).toBe(halt);
    if (f) fahreAb(f);
    for (let i = 0; i < 20; i++) schrittVerkehr(v, 0.1, SICHT, () => false);
    expect(f?.strecke ?? 0).toBeGreaterThan(halt);
    // Gleiche Stelle wie nach einer Ankunft.
    const w = neuerVerkehr(
      [r],
      () => 0.5,
      () => 3,
    );
    const g = setzeZumHalt(w, r, halt);
    for (let i = 0; i < 200; i++) schrittVerkehr(w, 0.1, SICHT, () => false);
    expect(g?.strecke).toBeCloseTo(halt);
  });
});
