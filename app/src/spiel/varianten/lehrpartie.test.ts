/**
 * Tests des Lehrgegners (lehrpartie.ts): Er hält sich an den Plan, straft Fehler nicht, stellt am
 * Anfang nichts ein und lässt sich am Ende mattsetzen.
 */
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { neueste, schreibe } from "../../ui/komponenten/partie/botzug";
import { brauchtVariantenbot, variantenBotzug } from "../../ui/komponenten/partie/variantenbotzug";
import type { Partie } from "../partie";
import { LEHRSUCHE, lehrziel, waehleLehrzug } from "./lehrpartie";
import { meldeVariantenengineAn, type Variantenanfrage } from "./variantenengine";

const cp = (zug: string, wert: number) => ({ zug, wert: { cp: wert } });
const matt = (zug: string, wert: number) => ({ zug, wert: { matt: wert } });
const erster = () => 0;

describe("Lehrpartie", () => {
  it("der Plan beginnt ausgeglichen und kippt nur zum Leser", () => {
    expect(lehrziel(0)).toBe(0);
    expect(lehrziel(8)).toBe(0);
    expect(lehrziel(30)).toBe(-4);
    expect(lehrziel(200)).toBe(-20);
    for (let h = 1; h < 100; h++) expect(lehrziel(h)).toBeLessThanOrEqual(lehrziel(h - 1));
  });

  it("nimmt am Anfang keine eingestellte Dame, setzt nicht matt und stellt selbst nichts ein", () => {
    const zuege = [
      cp("schlaegtDame", 900),
      matt("setztMatt", 1),
      cp("ruhig", 20),
      cp("wirftWeg", -900),
    ];
    for (const z of [0, 0.5, 0.99]) expect(waehleLehrzug(zuege, 4, () => z)).toBe("ruhig");
  });

  it("wird später nachgiebig und lässt sich am Ende mattsetzen", () => {
    const zuege = [cp("haelt", 0), cp("gibtNach", -400), matt("wirdMatt", -1)];
    expect(waehleLehrzug(zuege, 30, erster)).toBe("gibtNach");
    expect(waehleLehrzug(zuege, 80, erster)).toBe("wirdMatt");
  });

  it("wechselt unter fast gleichen Zügen ab; ohne Züge null, mit nur einem Zug diesen", () => {
    const zuege = [cp("a", 0), cp("b", 30)];
    expect(waehleLehrzug(zuege, 0, erster)).toBe("a");
    expect(waehleLehrzug(zuege, 0, () => 0.9)).toBe("b");
    expect(waehleLehrzug([], 0, erster)).toBeNull();
    expect(waehleLehrzug([matt("muss", 1)], 0, erster)).toBe("muss");
  });
});

describe("Lehrpartie in der App", () => {
  /** Schwarz am Zug, die weiße Dame auf h5 ist eingestellt (g6 greift sie an). */
  const FEN = "rnbqkbnr/pppp1p1p/6p1/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 0 3";

  async function zugDesBots(lehrpartie: boolean): Promise<[string | undefined, Variantenanfrage]> {
    const anfragen: Variantenanfrage[] = [];
    meldeVariantenengineAn({
      analysiere: (a) => {
        anfragen.push(a);
        return Promise.resolve([cp("g6h5", 900), cp("b8c6", 0)]);
      },
      legaleZuege: () => Promise.resolve([]),
    });
    const id = `lehre-${lehrpartie}`;
    schreibe({
      id,
      begonnen: "2026-12-27T10:00:00.000Z",
      einstellung: {
        startFen: FEN,
        eigeneFarbe: "white",
        gegner: "engine",
        abenteuer: { kennung: `${id}#1`, variante: "koenigDerHuegel" },
      },
      zuege: [],
      ruecknahmen: 0,
      uhr: null,
      ende: null,
    } as unknown as Partie);
    // Der Speicher lädt beim ersten Schreiben; ohne Datenbank bleibt er im Arbeitsspeicher.
    await vi.waitFor(() => expect(neueste(id)).not.toBeNull());
    const staerke = { elo: 3000, stufe: 1 as const, lehrpartie };
    await variantenBotzug(id, FEN, "koenigDerHuegel", staerke, () => true);
    await vi.waitFor(() => expect(neueste(id)?.zuege).toHaveLength(1));
    return [neueste(id)?.zuege[0]?.san, anfragen[0] as Variantenanfrage];
  }

  it("der Bot lässt die Dame stehen, ohne Lehrpartie schlägt er sie", async () => {
    const [san, anfrage] = await zugDesBots(true);
    expect(san).toBe("Nc6");
    expect(anfrage.staerke?.tiefe).toBe(LEHRSUCHE.tiefe);
    expect((await zugDesBots(false))[0]).toBe("gxh5");
  });

  it("nur Begegnungen mit dem Variantenbot dürfen Lehrpartien sein", () => {
    const pfad = new URL("../../../../inhalte/abenteuer/begegnungen.json", import.meta.url);
    const { begegnungen } = JSON.parse(readFileSync(pfad, "utf8")) as {
      begegnungen: { kennung: string; variante?: string; lehrpartie?: true }[];
    };
    const falsch = begegnungen.filter((b) => b.lehrpartie && !brauchtVariantenbot(b.variante));
    expect(falsch.map((b) => b.kennung)).toEqual([]);
  });
});
