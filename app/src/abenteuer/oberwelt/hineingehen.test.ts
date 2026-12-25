/** Tests: Dinge an einem Eingang (`hinein`) beginnen beim Hineingehen (Hotel, 25.12.2026). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { erfuellt } from "../regeln/bedingung";
import { beginntBeimHineingehen } from "../regeln/hineingehen";
import { liesAusloeser, meldeschritt, MELDE_START, type Ausloeser } from "./ausloeserebene";

const NISCHE: Ausloeser = { name: "hotel", typ: "ausloeser", x: 51, y: 30, hinein: ["oben"] };
const GEHWEG: Ausloeser = { name: "hotel", typ: "ausloeser", x: 51, y: 31 };
const HOTEL = [NISCHE, GEHWEG];
const START = { ...MELDE_START, startOffen: false };
const held = (y: number, richtung: string, geht = true) => ({ x: 51, y, richtung, geht });

describe("Hineingehen an einem Ding (hinein)", () => {
  it("liest die Eigenschaft aus der Karte", () => {
    const properties = [{ name: "hinein", value: "oben,unten" }];
    expect(liesAusloeser([{ name: "treppe", x: 16, y: 0, properties }], 16)).toEqual([
      { name: "treppe", typ: "ausloeser", x: 1, y: 0, hinein: ["oben", "unten"] },
    ]);
  });

  it("meldet durch, wenn der Held in der Nische auf die Tür zugeht", () => {
    expect(meldeschritt(START, HOTEL, held(30, "oben")).meldung).toMatchObject({ durch: true });
  });

  it("nicht im Vorbeigehen, nicht im Stehen, nicht auf dem Gehweg davor", () => {
    for (const lage of [held(30, "links"), held(30, "oben", false), held(31, "oben")]) {
      expect(meldeschritt(START, HOTEL, lage).meldung).toMatchObject({ durch: false });
    }
  });

  /** Geht die Lagen der Reihe nach durch; Ausgabe: je Bild, ob `durch` gemeldet wurde. */
  const ablauf = (lagen: readonly ReturnType<typeof held>[], start = START) => {
    let zustand = start;
    return lagen.map((lage) => {
      const schritt = meldeschritt(zustand, HOTEL, lage);
      zustand = schritt.zustand;
      return schritt.meldung?.durch === true;
    });
  };

  it("nur einmal: weiter gedrückt, während und nach dem Gespräch (S4, Wärterhaus)", () => {
    const drueckt = held(30, "oben");
    const imGespraech = held(30, "oben", false);
    const bilder = [drueckt, drueckt, imGespraech, imGespraech, drueckt, drueckt];
    expect(ablauf(bilder)).toEqual([true, false, false, false, false, false]);
  });

  it("wieder, wenn der Held die Schwelle verlassen hat", () => {
    const bilder = [held(30, "oben"), held(31, "unten"), held(30, "oben")];
    expect(ablauf(bilder)).toEqual([true, false, true]);
  });

  it("nicht, wenn die Karte neu aufgebaut wird und der Held schon auf der Schwelle steht", () => {
    expect(ablauf([held(30, "oben"), held(30, "oben")], MELDE_START)).toEqual([false, false]);
  });

  it("„Ansehen“ bleibt: ein Ding, kein Übergang, auch direkt nach dem Laden der Karte", () => {
    const lage = held(30, "oben", false);
    expect(meldeschritt(MELDE_START, HOTEL, lage).meldung).toMatchObject({ name: "hotel" });
  });
});

describe("beginntBeimHineingehen", () => {
  const hotel = { dialog: "x.hotel", hinein: "nadelSiliconBay > 0 und nicht tabletNachtGesehen" };
  it("nur solange es etwas zu erzählen gibt", () => {
    expect(beginntBeimHineingehen(hotel, {})).toBe(false);
    expect(beginntBeimHineingehen(hotel, { nadelSiliconBay: 1 })).toBe(true);
    const danach = { nadelSiliconBay: 1, tabletNachtGesehen: true };
    expect(beginntBeimHineingehen(hotel, danach)).toBe(false);
  });
  it("nicht ohne Dialog, ohne hinein oder ohne Auslöser", () => {
    expect(beginntBeimHineingehen({ hinein: "nicht x" }, {})).toBe(false);
    expect(beginntBeimHineingehen({ dialog: "x.y" }, {})).toBe(false);
    expect(beginntBeimHineingehen(undefined, {})).toBe(false);
  });
});

describe("Daten", () => {
  const datei = new URL("../../../../inhalte/abenteuer/orte.json", import.meta.url);
  const { orte } = JSON.parse(readFileSync(datei, "utf8")) as {
    readonly orte: readonly {
      readonly ausloeser: readonly {
        readonly name: string;
        readonly art: string;
        readonly dialog?: string;
        readonly hinein?: string;
      }[];
    }[];
  };
  const mit = orte.flatMap((o) => o.ausloeser.filter((a) => a.hinein));
  it.each(mit.map((a) => [a.name, a] as const))("%s: Dialog, lesbare Bedingung", (_, a) => {
    expect(a.art).not.toBe("uebergang");
    expect(a.dialog).toBeTruthy();
    // Am Spielanfang gibt es an keinem dieser Eingänge etwas zu erzählen.
    expect(erfuellt(a.hinein ?? "", {})).toBe(false);
  });
});
