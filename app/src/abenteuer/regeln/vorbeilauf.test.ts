/**
 * Tests des Vorbeilaufs (regeln/vorbeilauf.ts; Befund des Autors, 28.11.2026): Tessa steht nicht
 * herum und springt nicht weg, sondern läuft herein, wenn der Held vorbeikommt, und ist danach fort.
 * Dazu die Daten: Jede Figur mit Vorbeilauf hat ein Wartefeld, einen Merker und ein `#gehe` in
 * der ersten Zeile, die ihr Gespräch erreicht.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { ANGESPROCHEN } from "./ansprechen";
import {
  nachVorbei,
  vorbeiHier,
  vorbeiStart,
  wennMitVorbei,
  type Vorbeiangabe,
  type Vorbeistelle,
} from "./vorbeilauf";

const TESSA: Vorbeiangabe = { von: "66,12", radius: 5, merker: "tessaLandstrasseGesehen" };
const STELLE: Vorbeistelle = { name: "tessa", platz: { x: 54, y: 13 }, angabe: TESSA };

describe("Vorbeilauf", () => {
  it("wennMitVorbei hängt „nicht Merker“ an die Bedingung", () => {
    const figur = { wenn: "nadelCedarCreek == 0", auftritt: { vorbei: TESSA } };
    expect(wennMitVorbei(figur)).toBe("(nadelCedarCreek == 0) und nicht tessaLandstrasseGesehen");
    expect(wennMitVorbei({ auftritt: { vorbei: TESSA } })).toBe("nicht tessaLandstrasseGesehen");
    expect(wennMitVorbei({ wenn: "kenntHale" })).toBe("kenntHale");
    expect(wennMitVorbei(undefined)).toBeUndefined();
  });

  it("vorbeiStart liest das Wartefeld", () => {
    expect(vorbeiStart("66,12")).toEqual({ x: 66, y: 12 });
    expect(vorbeiStart("zurueckPark")).toBeNull();
  });

  it("vorbeiHier löst im Radius aus, einmal", () => {
    expect(vorbeiHier([STELLE], { x: 50, y: 14 }, {})).toEqual(STELLE);
    expect(vorbeiHier([STELLE], { x: 47, y: 14 }, {})).toBeNull();
    expect(vorbeiHier([STELLE], { x: 50, y: 14 }, { tessaLandstrasseGesehen: true })).toBeNull();
  });

  it("nachVorbei setzt Merker und `angesprochen`", () => {
    const stand = { dialogvariablen: { nadelMapleFalls: 1 } } as unknown as Abenteuerstand;
    expect(nachVorbei(stand, TESSA.merker).dialogvariablen).toEqual({
      nadelMapleFalls: 1,
      tessaLandstrasseGesehen: true,
      [ANGESPROCHEN]: true,
    });
  });
});

interface Figur {
  readonly kennung: string;
  readonly dialog?: string;
  readonly auftritt?: { readonly vorbei?: Vorbeiangabe };
}
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const orte = JSON.parse(readFileSync(new URL("orte.json", INHALTE), "utf8")) as {
  readonly orte: readonly { readonly figuren: readonly Figur[] }[];
};

describe("Daten des Vorbeilaufs", () => {
  const mitVorbei = orte.orte.flatMap((o) => o.figuren).filter((f) => f.auftritt?.vorbei);
  it("gibt es (Tessa auf drei Karten)", () => {
    expect(mitVorbei.map((f) => f.kennung)).toEqual([
      "wegMapleCedar.tessa",
      "wegMapleCedar.tessaFluss",
      "wegMapleCedar.tessaZedern",
    ]);
  });
  it.each(mitVorbei.map((f) => [f.kennung, f] as const))(
    "%s: Wartefeld, Merker und ein #gehe der Figur im Dialog",
    (kennung, f) => {
      const name = kennung.slice(kennung.indexOf(".") + 1);
      expect(vorbeiStart(f.auftritt?.vorbei?.von ?? "")).not.toBeNull();
      const datei = (f.dialog ?? "").split(".")[0] ?? "";
      const ink = readFileSync(new URL(`dialoge/de/${datei}.ink`, INHALTE), "utf8");
      expect(ink).toContain(`#gehe:${name}>held`);
      expect(ink).toMatch(new RegExp(`#gehe:${name}>\\w+>rennt>nebenbei`));
    },
  );
});
