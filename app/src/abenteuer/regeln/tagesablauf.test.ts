/**
 * Tests der Tagesabläufe (regeln/tagesablauf.ts): Blöcke über Mitternacht, Zuordnung der
 * Szenenvarianten zur Person, Regel 1 (Geschichte geht vor) und die Aufstellung auf der Karte.
 */
import { describe, expect, it } from "vitest";
import ohnesitzbild from "./ohnesitzbild.json";
import {
  standStattSitz,
  blockZur,
  festAuf,
  festgehaltene,
  fortgeschickte,
  imBlock,
  nachTagesablauf,
  personenDerFiguren,
  type Tagesablaeufe,
} from "./tagesablauf";

const ABLAEUFE: Tagesablaeufe = {
  figuren: {
    carla: {
      ort: "mapleFalls",
      bloecke: [
        {
          art: "arbeit",
          von: 9,
          bis: 17,
          karte: "mapleFalls.aussen",
          feld: [28, 24],
          tut: "steht",
        },
        {
          art: "freizeit",
          von: 17,
          bis: 23,
          karte: "mapleFalls.park",
          feld: [22, 24],
          tut: "sitzt",
        },
        { art: "schlaf", von: 23, bis: 2 },
        { art: "nacht", von: 2, bis: 6, karte: "mapleFalls.diner", feld: [3, 4], tut: "sitzt" },
        {
          art: "nacht",
          von: 6,
          bis: 9,
          karte: "mapleFalls.diner",
          feld: [3, 5],
          tut: "steht",
          blick: "rechts",
        },
      ],
    },
    victor: { folgt_geschichte: true },
  },
};
const FIGUREN = [
  { kennung: "mapleFalls.carla", sprite: "figuren/carla.png" },
  { kennung: "mapleFalls.carlaClub", sprite: "figuren/carla.png", wenn: "clubabend" },
  { kennung: "mapleFalls.victor", sprite: "figuren/victor.png" },
];

/** Eine kleine Tiled-Karte mit Carla vor ihrem Haus. */
function karteMitCarla() {
  return {
    layers: [
      { name: "boden" },
      {
        name: "ausloeser",
        objects: [
          { name: "carla", type: "figur", x: 448, y: 384 },
          { name: "victor", type: "figur", x: 16, y: 16 },
        ],
      },
    ],
  };
}

describe("Tagesablauf", () => {
  it("Blöcke über Mitternacht und ganze Tage", () => {
    expect(imBlock({ von: 23, bis: 2 }, 0)).toBe(true);
    expect(imBlock({ von: 23, bis: 2 }, 2)).toBe(false);
    expect(imBlock({ von: 0, bis: 0 }, 13)).toBe(true);
    expect(blockZur(ABLAEUFE.figuren.carla, 1)?.art).toBe("schlaf");
  });

  it("ordnet Szenenvarianten der Person zu", () => {
    const z = personenDerFiguren(FIGUREN, ABLAEUFE);
    expect(z.get("carlaClub")).toBe("carla");
    expect(z.get("victor")).toBe("victor");
  });

  it("Regel 1: Questziel und gültige Variante halten die Figur fest", () => {
    const z = personenDerFiguren(FIGUREN, ABLAEUFE);
    expect(festgehaltene(FIGUREN, z, new Set(["carla"]), {}).has("carla")).toBe(true);
    expect(festgehaltene(FIGUREN, z, new Set(), { clubabend: true }).has("carla")).toBe(true);
    expect(festgehaltene(FIGUREN, z, new Set(), {}).size).toBe(0);
  });

  it("fest_auf: nur an dem Ort festgehalten, auf jeder anderen Karte fort (Musikhaus-Saal 12.12.2026)", () => {
    const saal = { wenn: "saalFertig und nicht offen", karte: "mapleFalls.park" };
    const ablaeufe: Tagesablaeufe = {
      figuren: { ...ABLAEUFE.figuren, carla: { ...ABLAEUFE.figuren.carla, fest_auf: [saal] } },
    };
    const z = personenDerFiguren(FIGUREN, ablaeufe);
    const jetzt = { saalFertig: true };
    expect(festAuf(ablaeufe, "mapleFalls.park", jetzt).hier.has("carla")).toBe(true);
    const aussen = festAuf(ablaeufe, "mapleFalls.aussen", jetzt);
    expect(aussen.anderswo.has("carla")).toBe(true);
    // Auf der Außenkarte stellt sie weder die Szene noch die Uhr hin (13 Uhr wäre ihr Arbeitsblock).
    const karte = nachTagesablauf(karteMitCarla(), {
      karte: "mapleFalls.aussen",
      stunde: 13,
      zuordnung: z,
      fest: new Set(["carla"]),
      anderswo: aussen.anderswo,
      ablaeufe,
    });
    const namen = karte.layers.flatMap((e) =>
      ("objects" in e ? (e.objects ?? []) : []).map((o) => o?.name),
    );
    expect(namen).not.toContain("carla");
    expect(namen).toContain("victor");
    // Gilt die Bedingung nicht mehr, ist sie wieder frei (Uhr oder Szene).
    expect(
      festAuf(ablaeufe, "mapleFalls.aussen", { saalFertig: true, offen: true }).anderswo.size,
    ).toBe(0);
  });

  it("fortgeschickt: alle Figuren der Person tragen ein wenn, keines gilt (Big Joe nach Akt 3)", () => {
    const nurMitWenn = [
      { kennung: "ironwood.bigJoe", sprite: "figuren/big-joe.png", wenn: "nicht endeAkt3Gesehen" },
    ];
    const ablaeufe: Tagesablaeufe = {
      figuren: { bigJoe: { ort: "ironwood", bloecke: [{ art: "nacht", von: 0, bis: 0 }] } },
    };
    const z = personenDerFiguren(nurMitWenn, ablaeufe);
    expect(fortgeschickte(nurMitWenn, z, { endeAkt3Gesehen: true }).has("bigJoe")).toBe(true);
    expect(fortgeschickte(nurMitWenn, z, { endeAkt3Gesehen: false }).size).toBe(0);
    // Carla hat eine Figur ohne wenn: nie fortgeschickt.
    expect(fortgeschickte(FIGUREN, personenDerFiguren(FIGUREN, ABLAEUFE), {}).size).toBe(0);
  });

  it("stellt nach der Uhr auf: abends im Park, nachts unsichtbar, festgehalten am Platz", () => {
    const z = personenDerFiguren(FIGUREN, ABLAEUFE);
    const aufstellung = (karte: string, stunde: number, fest: Set<string> = new Set()) =>
      nachTagesablauf(karteMitCarla(), { karte, stunde, zuordnung: z, fest, ablaeufe: ABLAEUFE });
    const namen = (k: ReturnType<typeof karteMitCarla>) =>
      k.layers[1]?.objects?.map((o) => o.name) ?? [];
    expect(namen(aufstellung("mapleFalls.aussen", 12))).toEqual(["victor", "carla"]);
    expect(namen(aufstellung("mapleFalls.aussen", 19))).toEqual(["victor"]);
    expect(namen(aufstellung("mapleFalls.aussen", 0))).toEqual(["victor"]);
    const park = aufstellung("mapleFalls.park", 19).layers[1]?.objects?.at(-1);
    expect(park).toMatchObject({ name: "carla", x: 352, y: 384 });
    // Außerhalb ihres Heimatorts stellt die Geschichte sie hin (Mama in Ironwood): sie bleibt.
    expect(namen(aufstellung("ironwood.aussen", 0))).toEqual(["carla", "victor"]);
    expect(namen(aufstellung("mapleFalls.aussen", 0, new Set(["carla"])))).toEqual([
      "carla",
      "victor",
    ]);
  });

  it("stellt niemanden doppelt hin, den die Kartenfassung schon als Statisten zeigt", () => {
    // Befund 25.12.2026: Slick saß um 22 Uhr zweimal auf der Bank im Bahnhof von Riverton.
    const statist = (name: string, bild: string) => ({
      name,
      type: "statist",
      x: 48,
      y: 192,
      properties: [{ name: "bild", value: bild }],
    });
    const objekte = [statist("carlaAufDerBank", "carla"), statist("schaffnerin", "statist-3")];
    const um = (stunde: number) =>
      nachTagesablauf(
        { layers: [{ name: "ausloeser", objects: objekte }] },
        {
          karte: "mapleFalls.park",
          stunde,
          zuordnung: personenDerFiguren(FIGUREN, ABLAEUFE),
          fest: new Set<string>(),
          ablaeufe: ABLAEUFE,
        },
      ).layers[0]?.objects.map((o) => o.name);
    expect(um(19)).toEqual(["schaffnerin", "carla"]);
    // Solange die Uhr sie woanders hinstellt, bleibt der Statist der Fassung.
    expect(um(12)).toEqual(["carlaAufDerBank", "schaffnerin"]);
  });

  it("behält auf dem Feld der Szene Zustand und Standbild aus dem Editor (1.9)", () => {
    const z = personenDerFiguren(FIGUREN, ABLAEUFE);
    const zustand = { name: "zustand", value: "sitzboden" };
    const karte = karteMitCarla();
    const carla = karte.layers[1]?.objects?.[0];
    if (carla) Object.assign(carla, { properties: [zustand] });
    const um = (stunde: number) =>
      nachTagesablauf(karte, {
        karte: "mapleFalls.aussen",
        stunde,
        zuordnung: z,
        fest: new Set<string>(),
        ablaeufe: ABLAEUFE,
      }).layers[1]?.objects?.at(-1);
    // Um 12 steht sie laut Ablauf auf (28, 24), dem Feld der Szene: Zustand bleibt.
    expect(um(12)).toMatchObject({
      name: "carla",
      x: 448,
      y: 384,
      properties: [zustand, { name: "ablauf", value: "arbeit" }, { name: "amplatz", value: true }],
    });
  });

  it("Ortstreue: Wer abends woanders sitzt, ist nicht am Platz seines Dialogs (28.11.2026)", () => {
    const z = personenDerFiguren(FIGUREN, ABLAEUFE);
    const um = (karte: string, stunde: number) =>
      nachTagesablauf(karteMitCarla(), {
        karte,
        stunde,
        zuordnung: z,
        fest: new Set<string>(),
        ablaeufe: ABLAEUFE,
      }).layers[1]?.objects?.at(-1) as { properties?: unknown[] } | undefined;
    expect(um("mapleFalls.aussen", 12)?.properties).toContainEqual({
      name: "amplatz",
      value: true,
    });
    // Im Park steht keine Szenenfigur Carlas: nicht am Platz, Block Freizeit.
    expect(um("mapleFalls.park", 19)?.properties).toEqual(
      expect.arrayContaining([
        { name: "amplatz", value: false },
        { name: "ablauf", value: "freizeit" },
      ]),
    );
  });

  it("fest_wenn: Ein Ankunftsdialog hält die Zwillinge auf der Treppe fest (28.11.2026)", () => {
    const figuren = [{ kennung: "cedarCreek.zwillinge", sprite: "figuren/ivy.png" }];
    const ablaeufe: Tagesablaeufe = {
      figuren: {
        zwillinge: {
          ort: "cedarCreek",
          fest_wenn: "nicht ankunftCedarCreekGesehen",
          bloecke: [{ art: "freizeit", von: 0, bis: 0 }],
        },
      },
    };
    const z = personenDerFiguren(figuren, ablaeufe);
    const fest = (v: Record<string, unknown>) => festgehaltene(figuren, z, new Set(), v, ablaeufe);
    expect(fest({}).has("zwillinge")).toBe(true);
    expect(fest({ ankunftCedarCreekGesehen: true }).size).toBe(0);
  });

  it("stellt Stehende mit Blick auf (Nachbarn an der Bank schauen sich an, 23.11.2026)", () => {
    const z = personenDerFiguren(FIGUREN, ABLAEUFE);
    const diner = (stunde: number) =>
      nachTagesablauf(karteMitCarla(), {
        karte: "mapleFalls.diner",
        stunde,
        zuordnung: z,
        fest: new Set<string>(),
        ablaeufe: ABLAEUFE,
      }).layers[1]?.objects?.at(-1);
    const ort = [
      { name: "ablauf", value: "nacht" },
      { name: "amplatz", value: false },
    ];
    expect(diner(7)).toMatchObject({
      name: "carla",
      properties: [{ name: "blick", value: "rechts" }, ...ort],
    });
    expect(diner(3)).toMatchObject({
      properties: [
        { name: "sitzt", value: "unten" },
        { name: "sitzrichtung", value: "moebel" },
        ...ort,
      ],
    });
  });
});

describe("Ohne Stuhlbild steht die Figur neben dem Stuhl (Wunsch des Autors, 23.11.2026)", () => {
  it("nimmt das freie Nachbarfeld aus ohnesitzbild.json, sonst null", () => {
    // Seit dem 23.11.2026 kann die Tabelle leer sein (Sitzplätze ohne Grund wurden Stehplätze).
    const personen: Readonly<Record<string, Readonly<Record<string, number[]>>>> =
      ohnesitzbild.personen;
    for (const [person, stellen] of Object.entries(personen)) {
      for (const [stelle, feld] of Object.entries(stellen)) {
        const [karte = "", lage = ""] = stelle.split("@");
        const [x = 0, y = 0] = lage.split(",").map(Number);
        const block = { art: "freizeit", von: 0, bis: 1, karte, feld: [x, y], tut: "sitzt" };
        expect(standStattSitz(person, block)).toEqual(feld);
        expect(standStattSitz(person, { ...block, tut: "steht" })).toBeNull();
      }
    }
    const block = { art: "freizeit", von: 0, bis: 1, karte: "a.b", feld: [1, 1], tut: "sitzt" };
    expect(standStattSitz("niemand", block)).toBeNull();
  });
});

describe("Block mit Bedingung (Varianten-Gegner, 13.12.2026)", () => {
  const joss = {
    ort: "hochebene",
    bloecke: [
      {
        art: "freizeit",
        von: 18,
        bis: 21,
        karte: "hochebene.felsentuerme",
        feld: [42, 15],
        wenn: "falke",
      },
      { art: "freizeit", von: 17, bis: 21, karte: "hochebene.schule", feld: [9, 30] },
    ],
  };

  it("gilt erst, wenn die Bedingung erfüllt ist, sonst der nächste passende Block", () => {
    expect(blockZur(joss, 19)?.karte).toBe("hochebene.schule");
    expect(blockZur(joss, 19, { falke: false })?.karte).toBe("hochebene.schule");
    expect(blockZur(joss, 19, { falke: true })?.karte).toBe("hochebene.felsentuerme");
    expect(blockZur(joss, 17, { falke: true })?.karte).toBe("hochebene.schule");
  });
});

describe("Eigener Dialog am Platz und Uhr trotz Bedingung (13.12.2026)", () => {
  const leer = { layers: [{ name: "ausloeser", objects: [] as object[] }] };
  const ablaeufe = {
    figuren: {
      sol: {
        ort: "summitCity",
        bloecke: [
          {
            art: "freizeit",
            von: 18,
            bis: 21,
            karte: "summitCity.aussen",
            feld: [41, 12],
            figur: "solFest",
          },
          { art: "arbeit", von: 0, bis: 0, karte: "summitCity.huette", feld: [9, 30] },
        ],
      },
    },
  };

  it("stellt die Person am Platz mit dem Objektnamen aus `figur` hin", () => {
    const karte = nachTagesablauf(leer, {
      karte: "summitCity.aussen",
      stunde: 19,
      zuordnung: new Map([
        ["sol", "sol"],
        ["solFest", "sol"],
      ]),
      fest: new Set<string>(),
      ablaeufe,
    });
    expect(karte.layers[0]?.objects).toMatchObject([{ name: "solFest", x: 656, y: 192 }]);
  });

  it("`uhr` an der Figur: die erfüllte Bedingung hält nicht fest", () => {
    const figuren = [
      { kennung: "summitCity.sol", sprite: "figuren/sol.png", wenn: "da", uhr: true },
      { kennung: "summitCity.solFest", sprite: "figuren/sol.png", wenn: "fest" },
    ];
    const z = new Map([
      ["sol", "sol"],
      ["solFest", "sol"],
    ]);
    expect(festgehaltene(figuren, z, new Set(), { da: true }).has("sol")).toBe(false);
    expect(festgehaltene(figuren, z, new Set(), { fest: true }).has("sol")).toBe(true);
  });
});
