/**
 * Tests für kartenjahreszeit.ts: Jahreszeit nach dem Stand der Geschichte, Karte im Winter ohne
 * Blumen und Pfützen, Pfad des Hintergrunds, Wetter für Ink (P6 Akt 2, erster Schnee nach dem Kauf).
 */
import { describe, expect, it } from "vitest";
import {
  hintergrundpfad,
  jahreszeitlich,
  jahreszeitvorgabe,
  mitJahreszeit,
  wetterDer,
  ruhendesTier,
  winterfremd,
} from "./kartenjahreszeit";
import { jahreszeitDer } from "./jahreszeitfarben";

const RIVERTON = {
  jahreszeit_zustaende: { "kaufGesehen und nadelDesertSprings < 1": "winter" as const },
};

describe("Jahreszeit nach dem Stand", () => {
  it("Schnee vom Kauf des Werks bis zur Nadel in Desert Springs", () => {
    expect(jahreszeitvorgabe(RIVERTON, { nadelIronwood: 1 })).toBeNull();
    expect(jahreszeitvorgabe(RIVERTON, { kaufGesehen: true })).toBe("winter");
    expect(jahreszeitvorgabe(RIVERTON, { kaufGesehen: true, nadelDesertSprings: 1 })).toBeNull();
    expect(jahreszeitvorgabe(undefined, { kaufGesehen: true })).toBeNull();
  });

  it("setzt die Eigenschaft und nimmt Blumen und Pfützen fort, den Pilzkiosk nicht", () => {
    const karte = {
      properties: [{ name: "kennung", value: "riverton.aussen" }],
      layers: [
        {
          objects: [
            { name: "wc5Wildblumen", type: "moebel" },
            { name: "rv9PfuetzeKlein", type: "moebel" },
            { name: "pilzkiosk", type: "moebel" },
            { name: "pfuetze", type: "ausloeser" },
            { name: "libellen", type: "tier" },
            { name: "enten", type: "tier" },
          ],
        },
      ],
    };
    const winter = mitJahreszeit(karte, "winter");
    expect(jahreszeitDer(winter)).toBe("winter");
    expect(winter.layers[0]?.objects.map((o) => o.name)).toEqual(["pilzkiosk", "pfuetze", "enten"]);
    expect(mitJahreszeit(karte, null)).toBe(karte);
    expect(winterfremd("rv9PfuetzeKlein", "winter_mild")).toBe(false);
    // Bahndamm (22.12.2026): Löwenzahn und Kürbisfeld nur in der Winterfassung fort, Ware bleibt
    expect(winterfremd("wc5Loewenzahn", "winter_mild")).toBe(true);
    expect(winterfremd("n1Kuerbis", "winter_mild")).toBe(true);
    expect(winterfremd("n1Kuerbis", "herbst")).toBe(false);
    expect(winterfremd("iw8KorbKuerbis", "winter")).toBe(false);
    expect(winterfremd("n9MaisWand", "winter_mild")).toBe(true); // Kürbishof: Irrgarten abgeerntet
    expect(winterfremd("kh12KuerbisFeld", "winter_mild")).toBe(true);
    expect(winterfremd("n1KuerbisKiste", "winter_mild")).toBe(false);
    expect(winterfremd("iw8KorbMais", "winter")).toBe(false);
    // Steinbruchgrube (22.12.2026): Seerosen trugen Schneehauben auf offenem Wasser
    expect(winterfremd("mf27Seerose1", "winter")).toBe(true);
    expect(winterfremd("mf27Seerose1", "herbst")).toBe(false);
    // Sommertiere ruhen im Winter (Libellen im Schneetreiben am Kanalweg, Spieltest 8.12.2026)
    expect(ruhendesTier("libellen", "winter")).toBe(true);
    expect(ruhendesTier("schmetterlinge", "winter_mild")).toBe(true);
    expect(ruhendesTier("libellen", "herbst")).toBe(false);
    expect(ruhendesTier("enten", "winter")).toBe(false);
    // Herbst im Epilog: Blumen und Pfützen bleiben
    expect(winterfremd("mf4Blumenbeet", "herbst")).toBe(false);
    expect(winterfremd("rv9PfuetzeKlein", "herbst")).toBe(false);
  });

  it("lässt Pilzsammlerin und Picknick im Winter ruhen, andere Statisten nicht (Hinweis S2, 25.12.2026)", () => {
    const karte = {
      layers: [
        {
          objects: [
            { name: "pilzsammlerin", type: "statist" },
            { name: "picknickVater", type: "statist" },
            { name: "vogelbeobachterin", type: "statist" },
          ],
        },
      ],
    };
    const namen = (j: "winter_mild" | "herbst") =>
      mitJahreszeit(karte, j).layers[0]?.objects.map((o) => o.name);
    expect(namen("winter_mild")).toEqual(["vogelbeobachterin"]);
    expect(namen("herbst")).toHaveLength(3);
  });

  it("Hintergrund mit Jahreszeit nur, wenn sie von der Szene abweicht", () => {
    expect(hintergrundpfad("riverton.aussen", "tische-kaputt", "winter", null)).toBe(
      "grafik/karten/riverton.aussen-tische-kaputt.winter.png",
    );
    expect(hintergrundpfad("riverton.aussen", null, "winter", "winter")).toBe(
      "grafik/karten/riverton.aussen.png",
    );
    expect(hintergrundpfad("riverton.aussen", null, null, null)).toBe(
      "grafik/karten/riverton.aussen.png",
    );
  });

  it("jahreszeitlich: Karte und Hintergrund zusammen", () => {
    const w = jahreszeitlich(
      { properties: [] },
      RIVERTON,
      { kaufGesehen: true },
      "riverton.aussen",
      null,
    );
    expect(jahreszeitDer(w.karte)).toBe("winter");
    expect(w.hintergrund).toBe("grafik/karten/riverton.aussen.winter.png");
  });

  it("offene Halle: Schnee nur im Hintergrund, keine Flocken und keine umgefärbten Möbel", () => {
    const karte = {
      properties: [],
      layers: [{ objects: [{ name: "rvBlumentopf", type: "moebel" }] }],
    };
    const pavillon = { ...RIVERTON, offen: true };
    const w = jahreszeitlich(karte, pavillon, { kaufGesehen: true }, "riverton.pavillon", "montag");
    expect(w.karte.layers).toBe(karte.layers); // Topfpflanzen bleiben
    expect(w.karte.properties).toEqual([{ name: "hallenschnee", type: "bool", value: true }]);
    expect(jahreszeitDer(w.karte)).toBeNull(); // danach richten sich Schnee und Farben (szene.ts)
    expect(w.hintergrund).toBe("grafik/karten/riverton.pavillon-montag.winter.png");
    const sommer = jahreszeitlich(karte, pavillon, {}, "riverton.pavillon", null);
    expect(sommer.hintergrund).toBe("grafik/karten/riverton.pavillon.png");
    expect(sommer.karte).toBe(karte);
  });

  it("Wetter für Ink: Schnee vor Regen", () => {
    expect(wetterDer("winter", "regen")).toBe("schnee");
    expect(wetterDer(null, "regen")).toBe("regen");
    expect(wetterDer("winter_mild", null)).toBe("");
  });
});
