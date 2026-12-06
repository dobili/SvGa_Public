/**
 * Tests des Kapiteltests (Wunsch des Autors, 6.12.2026): Vorrat aus den echten Buchdaten,
 * Ziehung nach Art gemischt, ein neuer Zug je Versuch, Bestehensgrenze 80 %.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Kapitel } from "../daten/generiert/kapitel";
import type { Taktikdaten } from "../daten/trainerdaten";
import {
  bestehensgrenze,
  hatTest,
  KAPITEL_MIT_TEST,
  istBestanden,
  TESTLAENGE,
  testvorrat,
  zieheTest,
  type Testaufgabe,
} from "./kapiteltest";
import { festerZufall } from "./zufall";

const ORDNER = new URL("../../public/daten/de/", import.meta.url);
const lies = <T>(datei: string): T => JSON.parse(readFileSync(new URL(datei, ORDNER), "utf8")) as T;
const KAPITELNUMMERN = Array.from({ length: 13 }, (_, i) => i);
const kapitel = KAPITELNUMMERN.map((k) => lies<Kapitel>(`a1/kap${String(k).padStart(2, "0")}.json`));
const taktik = lies<Taktikdaten>("trainer/taktik.json").aufgaben;
const vorrat = (k: number) => testvorrat(kapitel[k] as Kapitel, taktik);
const arten = (liste: readonly Testaufgabe[]) => new Set(liste.map((a) => a.art));

describe("Kapiteltest: Vorrat aus dem Buch", () => {
  it("KAPITEL_MIT_TEST passt zu den Daten (Lernpfad und Profil verlassen sich darauf)", () => {
    expect(KAPITELNUMMERN.filter((k) => hatTest(vorrat(k)))).toEqual(KAPITEL_MIT_TEST);
  });

  it("nimmt nur Zugaufgaben mit spielbarer Lösung und freigegebene Fragen; Kennungen eindeutig", () => {
    for (const k of KAPITELNUMMERN) {
      const liste = vorrat(k);
      expect(new Set(liste.map((a) => a.kennung)).size).toBe(liste.length);
      for (const a of liste) {
        expect(Number.parseInt(a.abbildung, 10), a.kennung).toBe(k);
        if (a.art !== "frage") expect(a.aufgabe.linien[0]?.length ?? 0).toBeGreaterThan(0);
      }
    }
  });

  it("Taktik aus einer Abbildung mit Übung kommt nur als Übung", () => {
    const liste = vorrat(7);
    const uebungsbilder = new Set(liste.filter((a) => a.art === "uebung").map((a) => a.abbildung));
    expect(liste.some((a) => a.art === "taktik" && uebungsbilder.has(a.abbildung))).toBe(false);
    expect(arten(liste)).toEqual(new Set(["uebung", "taktik", "frage"]));
  });

  it("Kapitel 0: nur eine Übung, deshalb kein Test", () => {
    expect(vorrat(0).map((a) => a.art)).toEqual(["uebung"]);
    expect(hatTest(vorrat(0))).toBe(false);
  });
});

describe("Kapiteltest: Ziehung", () => {
  it("zieht 10 Aufgaben, mischt die Arten, jede Abbildung einmal", () => {
    const test = zieheTest(vorrat(7), festerZufall(1));
    expect(test).toHaveLength(TESTLAENGE);
    expect(arten(test)).toEqual(new Set(["uebung", "taktik", "frage"]));
    expect(new Set(test.map((a) => a.abbildung)).size).toBe(TESTLAENGE);
    const je = (art: string) => test.filter((a) => a.art === art).length;
    expect(Math.max(je("uebung"), je("taktik"), je("frage"))).toBeLessThanOrEqual(4);
  });

  it("nimmt aus einer knappen Art alles, den Rest aus den anderen (Kapitel 1)", () => {
    const liste = vorrat(1);
    const test = zieheTest(liste, festerZufall(2));
    const uebungen = liste.filter((a) => a.art === "uebung").length;
    expect(test.filter((a) => a.art === "uebung")).toHaveLength(uebungen);
    expect(test).toHaveLength(TESTLAENGE);
  });

  it("jeder Versuch zieht neu", () => {
    const eins = zieheTest(vorrat(8), festerZufall(3)).map((a) => a.kennung);
    const zwei = zieheTest(vorrat(8), festerZufall(4)).map((a) => a.kennung);
    expect(eins).not.toEqual(zwei);
  });

  it("weniger als 10 im Vorrat: alle, auch dieselbe Abbildung zweimal", () => {
    const liste = vorrat(0);
    const doppelt = [...liste, ...liste.map((a) => ({ ...a, kennung: `${a.kennung}-2` }))];
    expect(zieheTest(liste, festerZufall(5))).toHaveLength(liste.length);
    expect(zieheTest(doppelt, festerZufall(5))).toHaveLength(Math.min(doppelt.length, TESTLAENGE));
  });

  it("leerer Vorrat: leerer Test", () => {
    expect(zieheTest([], festerZufall(6))).toEqual([]);
  });
});

describe("Kapiteltest: Bestehen", () => {
  it("80 %, aufgerundet", () => {
    expect(bestehensgrenze(10)).toBe(8);
    expect(bestehensgrenze(6)).toBe(5);
    expect(bestehensgrenze(5)).toBe(4);
    expect(bestehensgrenze(3)).toBe(3);
    expect(bestehensgrenze(0)).toBe(0);
  });

  it("8 von 10 besteht, 7 nicht, 0 von 0 nie", () => {
    expect(istBestanden(8, 10)).toBe(true);
    expect(istBestanden(7, 10)).toBe(false);
    expect(istBestanden(0, 0)).toBe(false);
  });

  it("Zahlen je Kapitel (für den Bericht)", () => {
    const zeilen = KAPITELNUMMERN.map((k) => {
      const liste = vorrat(k);
      const n = (art: string) => liste.filter((a) => a.art === art).length;
      return `${k}: ${liste.length} (Übung ${n("uebung")}, Taktik ${n("taktik")}, Frage ${n("frage")})`;
    });
    console.info(zeilen.join("\n"));
    expect(zeilen).toHaveLength(13);
  });
});
