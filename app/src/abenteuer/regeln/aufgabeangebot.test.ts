/** Tests zu Ambroses Angebot aufzugeben (aufgabeangebot.ts): wann es kommt und wie es endet. */
import { describe, expect, it } from "vitest";
import { stellungen, type Partie } from "../../spiel/partie";
import {
  bietetAufgabeAn,
  ERSTE_PARTIE,
  materialvorsprung,
  mitAufgabeDesGegners,
} from "./aufgabeangebot";

const TURM_MEHR = "4k3/8/8/8/8/8/8/R3K3 w - - 0 1";
/** Könige ziehen hin und her: `paare` volle Züge, danach ist Weiß am Zug. */
const pendeln = (paare: number) =>
  Array.from({ length: paare }, (_, i) =>
    i % 2 === 0
      ? [
          { san: "Kf1", von: "leser" },
          { san: "Kf8", von: "engine" },
        ]
      : [
          { san: "Ke1", von: "leser" },
          { san: "Ke8", von: "engine" },
        ],
  ).flat();

function partie(startFen: string, zuege: object[], kennung = `${ERSTE_PARTIE}#my2rnnc7`): Partie {
  return {
    einstellung: { eigeneFarbe: "white", startFen, abenteuer: { kennung }, gegner: "engine" },
    zuege,
    uhr: null,
    ende: null,
  } as unknown as Partie;
}

describe("Ambrose bietet an aufzugeben", () => {
  it("mit einem Turm mehr, frühestens nach zwölf eigenen Zügen", () => {
    const spaet = partie(TURM_MEHR, pendeln(12));
    expect(stellungen(spaet)).toHaveLength(25);
    expect(bietetAufgabeAn(spaet)).toBe(true);
    expect(bietetAufgabeAn(partie(TURM_MEHR, pendeln(11)))).toBe(false);
  });

  it("nur in der ersten Partie, nur wenn der Leser am Zug ist, nie nach dem Ende", () => {
    expect(bietetAufgabeAn(partie(TURM_MEHR, pendeln(12), "mapleFalls.victor"))).toBe(false);
    const gegnerAmZug = [...pendeln(12), { san: "Kf1", von: "leser" }];
    expect(bietetAufgabeAn(partie(TURM_MEHR, gegnerAmZug))).toBe(false);
    const vorbei = mitAufgabeDesGegners(partie(TURM_MEHR, pendeln(12)));
    expect(vorbei.ende).toEqual({ art: "aufgabe", sieger: "white" });
    expect(bietetAufgabeAn(vorbei)).toBe(false);
  });

  it("nicht bei weniger Vorsprung und nicht mitten im Abtausch", () => {
    const laeufer = "4k3/8/8/8/8/8/8/B3K3 w - - 0 1";
    expect(bietetAufgabeAn(partie(laeufer, pendeln(12)))).toBe(false);
    // Die Dame ist erst im letzten Zug gefallen: Die beiden Stellungen davor waren noch gleich.
    const dame = "3qk3/8/8/8/8/8/8/3QK3 w - - 0 1";
    const getauscht = [
      ...pendeln(0),
      ...Array.from({ length: 6 }, () => [
        { san: "Qa4+", von: "leser" },
        { san: "Kf8", von: "engine" },
        { san: "Qd1", von: "leser" },
        { san: "Ke8", von: "engine" },
      ]).flat(),
      { san: "Qxd8+", von: "leser" },
      { san: "Kf7", von: "engine" },
    ];
    expect(bietetAufgabeAn(partie(dame, getauscht))).toBe(false);
  });

  it("zählt das Material aus Sicht der Farbe", () => {
    expect(materialvorsprung(TURM_MEHR, "white")).toBe(5);
    expect(materialvorsprung(TURM_MEHR, "black")).toBe(-5);
    expect(materialvorsprung("kaputt", "white")).toBe(0);
  });
});
