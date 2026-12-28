/** Tests für regeln/figurbedingung.ts: Figuren mit `wenn` stehen nur, wenn die Bedingung gilt. */
import { describe, expect, it } from "vitest";
import orte from "../../../../inhalte/abenteuer/orte.json";
import {
  bedingteFigurUmgeschlagen,
  dingbedingungen,
  moebelbedingungen,
  ohneFigurenNachBedingung,
} from "./figurbedingung";

const karte = {
  layers: [
    { type: "tilelayer" },
    {
      type: "objectgroup",
      objects: [
        { name: "tessa", type: "figur" },
        { name: "ada", type: "figur" },
        { name: "tessa", type: "ausloeser" },
      ],
    },
  ],
};
const bedingungen: Record<string, string> = { tessa: "tessaStufe >= 2" };
const bedingungZu = (name: string, typ: string) =>
  typ === "figur" ? bedingungen[name] : undefined;

function namen(k: typeof karte): string[] {
  return (k.layers[1]?.objects ?? []).map((o) => `${o.type}:${o.name}`);
}

describe("ohneFigurenNachBedingung", () => {
  it("nimmt eine Figur weg, deren Bedingung nicht gilt", () => {
    const ergebnis = ohneFigurenNachBedingung(karte, bedingungZu, { tessaStufe: 1 });
    expect(namen(ergebnis)).toEqual(["figur:ada", "ausloeser:tessa"]);
  });

  it("lässt die Karte unverändert, wenn alle Bedingungen gelten", () => {
    expect(ohneFigurenNachBedingung(karte, bedingungZu, { tessaStufe: 2 })).toBe(karte);
  });

  it("meldet eine fehlerhafte Bedingung", () => {
    expect(() => ohneFigurenNachBedingung(karte, () => "((", {})).toThrow();
  });
});

describe("bedingte Möbel", () => {
  const mitMoebel = {
    layers: [
      {
        type: "objectgroup",
        objects: [
          {
            name: "ccTisch",
            type: "moebel",
            properties: [{ name: "wenn", value: "lilyGeholfen" }],
          },
          { name: "ccStuhl", type: "moebel", properties: [{ name: "tiefe", value: 3 }] },
        ],
      },
    ],
  };
  const namenDerMoebel = (k: typeof mitMoebel) => (k.layers[0]?.objects ?? []).map((o) => o.name);

  it("nimmt ein Möbel weg, dessen Eigenschaft wenn nicht gilt", () => {
    const ergebnis = ohneFigurenNachBedingung(mitMoebel, () => undefined, {});
    expect(namenDerMoebel(ergebnis)).toEqual(["ccStuhl"]);
  });

  it("behält ein Möbel mit sofort verborgen, bis die Bedingung gilt (Okoros Kiste)", () => {
    const kiste = {
      name: "ds28Kellerkiste",
      type: "moebel",
      properties: [
        { name: "wenn", value: "kisteOben" },
        { name: "sofort", value: true },
      ],
    };
    const karte = { layers: [{ type: "objectgroup", objects: [kiste] }] };
    const vorher = ohneFigurenNachBedingung(karte, () => undefined, {});
    expect(vorher.layers[0]?.objects[0]?.properties).toContainEqual({
      name: "verborgen",
      value: true,
    });
    expect(ohneFigurenNachBedingung(karte, () => undefined, { kisteOben: true })).toBe(karte);
  });

  it("lässt es stehen, wenn die Bedingung gilt", () => {
    const ergebnis = ohneFigurenNachBedingung(mitMoebel, () => undefined, { lilyGeholfen: true });
    expect(ergebnis).toBe(mitMoebel);
  });
});

describe("Verkehrsrouten mit Bedingung", () => {
  it("nimmt eine Route weg, deren wenn nicht gilt (Umzugs-LKW steht noch)", () => {
    const route = {
      name: "hauptstrasse",
      type: "verkehr",
      properties: [{ name: "wenn", value: "lkwWeg" }],
    };
    const karte = { layers: [{ type: "objectgroup", objects: [route] }] };
    expect(ohneFigurenNachBedingung(karte, () => undefined, {}).layers[0]?.objects).toEqual([]);
    expect(ohneFigurenNachBedingung(karte, () => undefined, { lkwWeg: true })).toBe(karte);
  });
});

describe("bedingteFigurUmgeschlagen", () => {
  const hale = "nadelMapleFalls > 0 und nicht kenntHale";
  it("meldet, wenn Hale nach dem Gespräch gehen muss", () => {
    const vorher = { nadelMapleFalls: 1, kenntHale: false };
    const nachher = { nadelMapleFalls: 1, kenntHale: true };
    expect(bedingteFigurUmgeschlagen([undefined, hale], vorher, nachher)).toBe(true);
  });
  it("bleibt still, wenn sich nichts ändert", () => {
    const stand = { nadelMapleFalls: 1, kenntHale: false };
    expect(bedingteFigurUmgeschlagen([hale], stand, { ...stand, andere: 3 })).toBe(false);
  });
});

describe("moebelbedingungen", () => {
  it("liest das wenn der Möbel, nicht der Figuren (Abzeichen im Saloon)", () => {
    const karte = {
      layers: [
        {
          objects: [
            { type: "moebel", properties: [{ name: "wenn", value: "nicht abzeichenGefunden" }] },
            { type: "moebel" },
            { type: "figur", name: "pruitt" },
          ],
        },
      ],
    };
    expect(moebelbedingungen(karte)).toEqual(["nicht abzeichenGefunden"]);
  });
});

interface Ausloeserangabe {
  readonly name: string;
  readonly art: string;
  readonly karte?: string;
  readonly wenn?: string;
}
const alleAusloeser = (orte.orte as { ausloeser: readonly Ausloeserangabe[] }[]).flatMap(
  (o) => o.ausloeser,
);

describe("Dinge mit Bedingung", () => {
  const aus = (zu: ReadonlyMap<string, string>) => (name: string, typ: string) =>
    typ === "ausloeser" ? zu.get(name) : undefined;
  const ort = (ausloeser: readonly Ausloeserangabe[]) =>
    dingbedingungen(ausloeser, "cedarCreek.aussen");

  it("liest das wenn eines Dings, nicht das eines Übergangs oder einer anderen Karte", () => {
    const bedingungen = ort([
      { name: "zugRiverton", art: "dialog", karte: "cedarCreek.aussen", wenn: "gesehen" },
      { name: "flussweg", art: "uebergang", karte: "cedarCreek.aussen", wenn: "offen" },
      { name: "zettel", art: "gegenstand", karte: "cedarCreek.bibliothek", wenn: "gesehen" },
    ]);
    expect([...bedingungen]).toEqual([["zugRiverton", "gesehen"]]);
  });

  // Fund 23.12.2026: Der Zug fuhr schon im neuen Spiel, weil die App `wenn` an Dingen nie las.
  it("nimmt jedes Ding der Spieldaten von der Karte, solange seine Bedingung nicht gilt", () => {
    const bedingte = alleAusloeser.filter((a) => a.art !== "uebergang" && a.wenn !== undefined);
    expect(bedingte.map((a) => a.name)).toContain("zugRiverton");
    for (const a of bedingte) {
      const zu = dingbedingungen(bedingte, a.karte ?? "");
      const karte = { layers: [{ objects: [{ type: "ausloeser", name: a.name }] }] };
      const leer = ohneFigurenNachBedingung(karte, aus(zu), {});
      expect(leer.layers[0]?.objects, a.name).toEqual([]);
    }
  });

  it("stellt den Zug nach Riverton nach dem ersten Besuch auf die Karte", () => {
    const zu = dingbedingungen(alleAusloeser, "cedarCreek.aussen");
    const karte = { layers: [{ objects: [{ type: "ausloeser", name: "zugRiverton" }] }] };
    const danach = { ankunftRivertonGesehen: true };
    expect(ohneFigurenNachBedingung(karte, aus(zu), danach)).toBe(karte);
  });
});
