/**
 * Tests der Freigabe der Varianten in der App (training/variantenfreigabe.ts, Freigabe des Autors
 * 14.12.2026): immer frei, App-Ziel, Schach-Abenteuer, gesperrt, und dass jede Variante bekannt ist
 * und ihr Ziel auf ein vorhandenes Abzeichen oder einen vorhandenen Trainer zeigt.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { varianteVon } from "../spiel/varianten/alle";
import { ABZEICHEN } from "../ui/komponenten/fortschritt/abzeichen";
import { variantenort } from "../ui/komponenten/spielstart/varianten/variantentexte";
import type { Extralage } from "./extras";
import { TRAINER } from "./trainer";
import {
  APPVARIANTEN,
  ausDemSpiel,
  freieAppvarianten,
  freigabeweg,
  spiegleSpielvarianten,
  spielvariantenAus,
} from "./variantenfreigabe";

const LEER: Extralage = {
  stufe: 1,
  volleOrdengruppen: new Set(),
  themenstufen: {},
  abenteuerfunde: new Set(),
};

function angabe(kennung: string) {
  const a = APPVARIANTEN.find((v) => v.kennung === kennung);
  if (!a) throw new Error(`keine Angabe für ${kennung}`);
  return a;
}

describe("Freigabe der Varianten", () => {
  it("ohne Fortschritt sind nur Blindschach und Schach960 frei", () => {
    expect([...freieAppvarianten(LEER, new Set())]).toEqual(["blind", "schach960"]);
  });

  it("das Abzeichen „Erstes Matt“ schaltet Drei-Schach frei", () => {
    const lage = { ...LEER, abzeichen: new Set(["erstesMatt"]) };
    expect(freigabeweg(angabe("dreischach"), lage, new Set())).toBe("ziel");
  });

  it("ein Taktikthema in Silber schaltet Atomschach frei, Bronze oder eine Falle nicht", () => {
    const mit = (themenstufen: Extralage["themenstufen"]) =>
      freigabeweg(angabe("atomschach"), { ...LEER, themenstufen }, new Set());
    expect(mit({ "taktik:gabel": "bronze", "falle:koeder": "gold" })).toBe("gesperrt");
    expect(mit({ "taktik:gabel": "silber" })).toBe("ziel");
  });

  it("wer die alten Ziele in Gold hatte, behält Atomschach und Räuberschach", () => {
    const gold: Extralage = {
      ...LEER,
      themenstufen: {
        "taktik:gabel": "gold",
        "taktik:spiess": "gold",
        "taktik:fesselung": "gold",
        "falle:koeder": "gold",
      },
    };
    expect(freigabeweg(angabe("atomschach"), gold, new Set())).toBe("ziel");
    expect(freigabeweg(angabe("raeuberschach"), gold, new Set())).toBe("ziel");
  });

  it("die erste Begegnung gibt es im Spiel, mit dieser Variante, und ihr Ort hat einen Namen", () => {
    const pfad = resolve(__dirname, "../../../inhalte/abenteuer/begegnungen.json");
    const { begegnungen } = JSON.parse(readFileSync(pfad, "utf8")) as {
      begegnungen: { kennung: string; variante?: string; lehrpartie?: true }[];
    };
    for (const v of APPVARIANTEN.filter((a) => a.ziel !== null)) {
      const b = begegnungen.find((x) => x.kennung === v.ersteBegegnung);
      expect(b?.variante, v.kennung).toBe(v.kennung);
      // Eine Lehrpartie gibt nichts frei, der Hinweis darf nicht auf sie zeigen.
      expect(b?.lehrpartie, v.kennung).toBeUndefined();
      expect(variantenort(v.ersteBegegnung ?? ""), v.kennung).not.toBe("");
    }
  });

  it("das Spiel schaltet frei: Spiegel und freieVarianten aller Spielstände, nicht „gelernt“", () => {
    const gelernt = { freieVarianten: [], dialogvariablen: { varianteAtomschachGelernt: true } };
    const spiel = ausDemSpiel(["koenigsrennen"], [{ freieVarianten: ["drache", 7] }, gelernt, null]);
    expect([...spiel].sort()).toEqual(["drache", "koenigsrennen"]);
    expect(freigabeweg(angabe("drache"), LEER, spiel)).toBe("spiel");
    expect(freigabeweg(angabe("atomschach"), LEER, spiel)).toBe("gesperrt");
    expect(ausDemSpiel([], []).size).toBe(0);
  });

  it("spiegelt gewonnene Varianten in die App, ohne Doppel", () => {
    const d = { spielvarianten: ["drache"], abenteuer: { freieVarianten: ["drache", "dreischach"] } };
    expect(spiegleSpielvarianten(d).spielvarianten).toEqual(["drache", "dreischach"]);
    const schon = { spielvarianten: ["drache"], abenteuer: { freieVarianten: ["drache"] } };
    expect(spiegleSpielvarianten(schon)).toBe(schon);
    const ohne = { spielvarianten: ["drache"], abenteuer: null };
    expect(spiegleSpielvarianten(ohne)).toBe(ohne);
  });

  it("liest den Spiegel lose", () => {
    expect(spielvariantenAus(["a", 3, "b"])).toEqual(["a", "b"]);
    expect(spielvariantenAus(undefined)).toEqual([]);
  });

  it("jede Variante ist angemeldet, Blindschach und Schach960 ohne Ziel, die anderen mit", () => {
    for (const v of APPVARIANTEN) expect(varianteVon(v.kennung), v.kennung).toBeDefined();
    const ohneZiel = APPVARIANTEN.filter((v) => v.ziel === null).map((v) => v.kennung);
    expect(ohneZiel).toEqual(["blind", "schach960"]);
    expect(APPVARIANTEN).toHaveLength(9);
  });

  it("jedes Ziel zeigt auf ein vorhandenes Abzeichen oder einen fertigen Trainer", () => {
    const abzeichen = new Set(ABZEICHEN.map((a) => a.kennung));
    const trainer = new Set<string>(TRAINER.filter((t) => t.fertig).map((t) => t.kennung));
    for (const v of APPVARIANTEN) {
      const z = v.ziel;
      if (z?.art === "abzeichen") expect(abzeichen.has(z.kennung), v.kennung).toBe(true);
      if (z?.art === "meisterschaft" && z.praefix) expect(trainer.has(z.praefix), v.kennung).toBe(true);
    }
  });
});
