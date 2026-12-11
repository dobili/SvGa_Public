/**
 * Tests für fahrt.ts und radfahrt.ts (zuFussNachDerFahrt): Nach Zug, Bus, Fähre, Boot und
 * Schnellreise kommt der Held zu Fuß an; er steigt nicht mit dem Rad aus dem Zug (Wunsch des
 * Autors, 11.12.2026). Dazu: Die Fahrzeug-Übergänge in orte.json tragen `fahrzeug`.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { fahreNach } from "./fahrt";
import { RAD_VARIABLE, zuFussNachDerFahrt } from "./radfahrt";

const ORTE = new URL("../../../../inhalte/abenteuer/orte.json", import.meta.url);

describe("zu Fuß nach der Fahrt", () => {
  it("setzt „abgestiegen“ und lässt die übrigen Variablen stehen", () => {
    const danach = zuFussNachDerFahrt({ [RAD_VARIABLE]: false, nadelPortDelacroix: 1 });
    expect(danach).toEqual({ [RAD_VARIABLE]: true, nadelPortDelacroix: 1 });
  });

  it("fahreNach schreibt erst den Stand zu Fuß, dann wechselt es die Karte", () => {
    const folge: string[] = [];
    const stand = { dialogvariablen: { [RAD_VARIABLE]: false } } as unknown as Abenteuerstand;
    let geschrieben: Abenteuerstand | null = null;
    fahreNach(
      {
        standRef: { current: stand },
        schreibe: (neu) => {
          geschrieben = neu;
          folge.push("schreibe");
        },
        wechsleKarte: (karte, ausloeser) => folge.push(`wechsle ${karte} ${ausloeser}`),
      },
      "wegDelacroixDesert.canyonpfad",
      "zurueckDelacroix",
    );
    expect(folge).toEqual(["schreibe", "wechsle wegDelacroixDesert.canyonpfad zurueckDelacroix"]);
    expect((geschrieben as Abenteuerstand | null)?.dialogvariablen[RAD_VARIABLE]).toBe(true);
  });

  it("Wüstenzug, Fähren, Luftboot und Bus sind in orte.json als Fahrzeug markiert", () => {
    const orte = JSON.parse(readFileSync(ORTE, "utf8")) as {
      orte: { kennung: string; ausloeser: { name: string; fahrzeug?: boolean }[] }[];
    };
    const fahrzeuge = orte.orte.flatMap((o) =>
      o.ausloeser.filter((a) => a.fahrzeug === true).map((a) => `${o.kennung}.${a.name}`),
    );
    expect(fahrzeuge.sort()).toEqual(
      [
        "bayou.zurueckDelacroix",
        "portDelacroix.bayou",
        "portDelacroix.wuestenzug",
        "siliconBay.faehre",
        "siliconBay.inselfaehre",
        "wegDelacroixDesert.zurueckDelacroix",
        "wegIronwoodSilicon.zurueckIronwood",
        "wegSiliconDelacroix.zurueckSilicon",
      ].sort(),
    );
  });
});
