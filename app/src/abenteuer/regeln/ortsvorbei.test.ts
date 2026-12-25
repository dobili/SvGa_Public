/**
 * Tests der Auslöser im Vorbeigehen (regeln/ortsvorbei.ts; Befund des Autors, 30.11.2026): Der
 * Abend am Steg von Cedar Creek beginnt, wenn der Held am Ufer vorbeikommt, einmal je Annäherung,
 * und nur solange der Questschritt läuft. Dazu die Daten: Jeder Auslöser mit `vorbei` hat einen
 * Dialog, eine lesbare Bedingung und ein Feld auf einer Szene seines Orts.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { erfuellt } from "./bedingung";
import { ortsvorbeiHier, type Ausloeservorbei, type Ortsstelle } from "./ortsvorbei";

const ABEND: Ausloeservorbei = {
  radius: 4,
  wenn: "nadelCedarCreek > 0 und nicht endeAkt1Gesehen",
};
const STEG: Ortsstelle = { name: "steg", feld: { x: 49, y: 14 }, angabe: ABEND };
const NACH_DEM_CLUBKAMPF = { nadelCedarCreek: 1 };
const KEINER: ReadonlySet<string> = new Set();

describe("Auslöser im Vorbeigehen", () => {
  it("beginnt im Radius, wenn die Bedingung gilt", () => {
    const takt = ortsvorbeiHier([STEG], { x: 46, y: 15 }, NACH_DEM_CLUBKAMPF, KEINER);
    expect(takt.stelle).toEqual(STEG);
    expect([...takt.ausgeloest]).toEqual(["steg"]);
  });

  it("nicht außerhalb des Radius und nicht ohne Bedingung", () => {
    expect(ortsvorbeiHier([STEG], { x: 42, y: 19 }, NACH_DEM_CLUBKAMPF, KEINER).stelle).toBeNull();
    expect(ortsvorbeiHier([STEG], { x: 48, y: 14 }, {}, KEINER).stelle).toBeNull();
    const danach = { nadelCedarCreek: 1, endeAkt1Gesehen: true };
    expect(ortsvorbeiHier([STEG], { x: 48, y: 14 }, danach, KEINER).stelle).toBeNull();
  });

  it("einmal je Annäherung: erst nach dem Verlassen des Radius wieder", () => {
    const erst = ortsvorbeiHier([STEG], { x: 48, y: 14 }, NACH_DEM_CLUBKAMPF, KEINER);
    const bleibt = ortsvorbeiHier([STEG], { x: 50, y: 14 }, NACH_DEM_CLUBKAMPF, erst.ausgeloest);
    expect(bleibt.stelle).toBeNull();
    const weg = ortsvorbeiHier([STEG], { x: 40, y: 20 }, NACH_DEM_CLUBKAMPF, bleibt.ausgeloest);
    expect(weg.ausgeloest.size).toBe(0);
    const zurueck = ortsvorbeiHier([STEG], { x: 47, y: 15 }, NACH_DEM_CLUBKAMPF, weg.ausgeloest);
    expect(zurueck.stelle).toEqual(STEG);
  });

  it("wird die Bedingung im Radius wahr, beginnt er beim nächsten Schritt", () => {
    const vorher = ortsvorbeiHier([STEG], { x: 48, y: 14 }, {}, KEINER);
    expect(vorher.ausgeloest.size).toBe(0);
    const nachher = ortsvorbeiHier([STEG], { x: 49, y: 15 }, NACH_DEM_CLUBKAMPF, vorher.ausgeloest);
    expect(nachher.stelle).toEqual(STEG);
  });

  it("von zweien der nähere", () => {
    const nah: Ortsstelle = { name: "bank", feld: { x: 45, y: 15 }, angabe: ABEND };
    const takt = ortsvorbeiHier([STEG, nah], { x: 46, y: 15 }, NACH_DEM_CLUBKAMPF, KEINER);
    expect(takt.stelle?.name).toBe("bank");
  });
});

interface Ausloeserangabe {
  readonly name: string;
  readonly karte?: string;
  readonly dialog?: string;
  readonly vorbei?: Ausloeservorbei;
}
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const orte = JSON.parse(readFileSync(new URL("orte.json", INHALTE), "utf8")) as {
  readonly orte: readonly {
    readonly kennung: string;
    readonly ausloeser: readonly Ausloeserangabe[];
  }[];
};
const szenen = readdirSync(new URL("szenen/", INHALTE))
  .filter((datei) => datei.endsWith(".json"))
  .map(
    (datei) =>
      JSON.parse(readFileSync(new URL(`szenen/${datei}`, INHALTE), "utf8")) as {
        readonly karte: string;
        readonly ausloeser?: readonly { readonly name: string }[];
      },
  );

describe("Daten der Auslöser im Vorbeigehen", () => {
  const mitVorbei = orte.orte.flatMap((o) =>
    o.ausloeser
      .filter((a) => a.vorbei)
      .map((a) => [`${o.kennung}.${a.name}`, o.kennung, a] as const),
  );
  it("gibt es (Steg, Werkbank, Bahnsteig von Desert Springs)", () => {
    expect(mitVorbei.map(([kennung]) => kennung)).toEqual([
      "cedarCreek.zwillingeStreit",
      "cedarCreek.steg",
      "portDelacroix.werkbank",
      "desertSprings.bahnhof",
    ]);
  });
  it.each(mitVorbei)("%s: Dialog, lesbare Bedingung, Feld auf einer Szene", (_, ort, a) => {
    expect(a.dialog).toBeTruthy();
    expect(() => erfuellt(a.vorbei?.wenn ?? "", {})).not.toThrow();
    const karten = szenen.filter(
      (s) => s.karte.startsWith(`${ort}.`) && (!a.karte || s.karte === a.karte),
    );
    expect(karten.some((s) => s.ausloeser?.some((x) => x.name === a.name))).toBe(true);
  });
});
