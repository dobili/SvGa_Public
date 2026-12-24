/**
 * Wo an jedem Fahrzeugbild Scheinwerfer und Rücklichter sitzen (Wunsch des Autors, 24.12.2026:
 * nachts sollen die Scheinwerfer der Fahrzeuge leuchten).
 *
 * Tabelle: Punkte in Bildpunkten der Zelle, am vergrößerten Bogen abgelesen, je Richtung N, NO, O,
 * SO, S; die Richtungen nach links sind Spiegelbilder. Von oben oder vorn unsichtbare Lampen fehlen
 * (Bus nach oben: nur Rücklichter). Neue Fahrzeugbilder brauchen hier einen Eintrag
 * (fahrzeuglampen.test.ts wacht).
 * Rolle im Gesamtbild: Daten für scheinwerfer.ts. Abhängigkeiten: fahrzeugbogen.ts (Typ).
 * Beispiel: pkw_blue nach O → vorn (69, 49), hinten (13, 50).
 */
import type { Himmel } from "./fahrzeugbogen";

type Punkt = readonly [x: number, y: number];
/** Lampen einer Richtung. */
export interface Lampen {
  readonly vorn: readonly Punkt[];
  readonly hinten: readonly Punkt[];
}
type Rechtshimmel = "N" | "NO" | "O" | "SO" | "S";
type Eintrag = Readonly<Record<Rechtshimmel, Lampen>>;

const PKW: Eintrag = {
  N: {
    vorn: [
      [29, 13],
      [51, 13],
    ],
    hinten: [
      [30, 61],
      [50, 61],
    ],
  },
  NO: {
    vorn: [
      [55, 17],
      [68, 29],
    ],
    hinten: [
      [13, 50],
      [28, 61],
    ],
  },
  O: { vorn: [[69, 49]], hinten: [[13, 50]] },
  SO: {
    vorn: [
      [54, 62],
      [67, 49],
    ],
    hinten: [[12, 30]],
  },
  S: {
    vorn: [
      [29, 62],
      [51, 62],
    ],
    hinten: [],
  },
};
const STADTBUS: Eintrag = {
  N: {
    vorn: [],
    hinten: [
      [77, 155],
      [99, 155],
    ],
  },
  NO: {
    vorn: [[149, 60]],
    hinten: [
      [24, 130],
      [39, 142],
    ],
  },
  O: { vorn: [[163, 101]], hinten: [[13, 101]] },
  SO: {
    vorn: [
      [136, 142],
      [149, 132],
    ],
    hinten: [[25, 58]],
  },
  S: {
    vorn: [
      [77, 156],
      [98, 156],
    ],
    hinten: [],
  },
};
const LEER: Lampen = { vorn: [], hinten: [] };

/** Lampen je Fahrzeugbild (Zug: je Wagen; vorn zählt der erste, hinten der letzte Wagen). */
const TABELLE: Readonly<Record<string, Eintrag>> = {
  pkw_blue: PKW,
  pkw_green: PKW,
  pkw_green_2: PKW,
  pkw_grey: PKW,
  pkw_orange: PKW,
  pkw_red: PKW,
  dots_auto: PKW,
  bus_1: STADTBUS,
  bus_2: STADTBUS,
  bus_3: STADTBUS,
  bus_4: STADTBUS,
  bus_5: STADTBUS,
  bus_6: STADTBUS,
  pickup: {
    N: {
      vorn: [],
      hinten: [
        [38, 66],
        [59, 66],
      ],
    },
    NO: {
      vorn: [[77, 46]],
      hinten: [
        [20, 56],
        [35, 66],
      ],
    },
    O: { vorn: [[76, 53]], hinten: [[19, 57]] },
    SO: {
      vorn: [
        [61, 61],
        [75, 52],
      ],
      hinten: [[20, 46]],
    },
    S: {
      vorn: [
        [37, 64],
        [59, 64],
      ],
      hinten: [],
    },
  },
  fernbus: {
    N: {
      vorn: [],
      hinten: [
        [77, 160],
        [99, 160],
      ],
    },
    NO: {
      vorn: [[149, 62]],
      hinten: [
        [20, 143],
        [38, 154],
      ],
    },
    O: { vorn: [[164, 106]], hinten: [[6, 106]] },
    SO: {
      vorn: [
        [138, 150],
        [150, 140],
      ],
      hinten: [[21, 65]],
    },
    S: {
      vorn: [
        [78, 164],
        [98, 164],
      ],
      hinten: [],
    },
  },
  lastwagen: {
    N: {
      vorn: [],
      hinten: [
        [53, 118],
        [73, 118],
      ],
    },
    NO: {
      vorn: [[112, 45]],
      hinten: [
        [17, 94],
        [32, 105],
      ],
    },
    O: { vorn: [[119, 74]], hinten: [[7, 73]] },
    SO: {
      vorn: [
        [97, 106],
        [113, 98],
      ],
      hinten: [[14, 51]],
    },
    S: {
      vorn: [
        [53, 117],
        [74, 117],
      ],
      hinten: [],
    },
  },
  wohnmobil: {
    N: {
      vorn: [],
      hinten: [
        [55, 106],
        [73, 106],
      ],
    },
    NO: {
      vorn: [[107, 57]],
      hinten: [
        [25, 91],
        [39, 100],
      ],
    },
    O: { vorn: [[108, 78]], hinten: [[21, 65]] },
    SO: {
      vorn: [
        [85, 99],
        [104, 86],
      ],
      hinten: [[22, 56]],
    },
    S: {
      vorn: [
        [52, 104],
        [75, 104],
      ],
      hinten: [],
    },
  },
  lok: {
    N: {
      vorn: [],
      hinten: [
        [125, 259],
        [164, 259],
      ],
    },
    NO: {
      vorn: [[257, 92]],
      hinten: [
        [36, 195],
        [65, 218],
      ],
    },
    O: { vorn: [[263, 155]], hinten: [[16, 154]] },
    SO: {
      vorn: [
        [216, 221],
        [244, 201],
      ],
      hinten: [[32, 93]],
    },
    S: {
      vorn: [
        [121, 258],
        [167, 258],
      ],
      hinten: [],
    },
  },
  personenwagen: {
    N: {
      vorn: [],
      hinten: [
        [121, 268],
        [167, 268],
      ],
    },
    NO: {
      vorn: [],
      hinten: [
        [31, 178],
        [62, 200],
      ],
    },
    O: { vorn: [], hinten: [[16, 122]] },
    SO: { vorn: [], hinten: [[28, 61]] },
    S: LEER,
  },
  gueterwagen: {
    N: {
      vorn: [],
      hinten: [
        [121, 236],
        [167, 236],
      ],
    },
    NO: {
      vorn: [],
      hinten: [
        [53, 201],
        [88, 222],
      ],
    },
    O: { vorn: [], hinten: [[44, 169]] },
    SO: { vorn: [], hinten: [[53, 117]] },
    S: LEER,
  },
};

const SPIEGEL: Readonly<Partial<Record<Himmel, Rechtshimmel>>> = { W: "O", NW: "NO", SW: "SO" };

/** Hat das Fahrzeugbild einen Eintrag? */
export const kenntLampen = (teil: string): boolean => teil in TABELLE;

/**
 * Lampen eines Bildes in einer Richtung, in Bildpunkten der Zelle (Größe `zelle`, für das
 * Spiegelbild nach links). Ohne Eintrag: keine Lampen.
 */
export function lampenVon(teil: string, himmel: Himmel, zelle: number): Lampen {
  const eintrag = TABELLE[teil];
  if (!eintrag) return LEER;
  const rechts = SPIEGEL[himmel];
  if (!rechts) return eintrag[himmel as Rechtshimmel];
  const spiegle = (punkte: readonly Punkt[]) => punkte.map(([x, y]): Punkt => [zelle - 1 - x, y]);
  return { vorn: spiegle(eintrag[rechts].vorn), hinten: spiegle(eintrag[rechts].hinten) };
}
