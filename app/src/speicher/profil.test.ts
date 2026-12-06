/** Tests des Spielerprofils: Lesen aus Rohdaten, Grenzen, Adresse des Bildes. */
import { describe, expect, it } from "vitest";
import { wandleUm } from "./format";
import { bildadresse, LEERES_PROFIL, MAX_PROFILNAME, profilAus } from "./profil";

const JETZT = new Date("2026-10-25T12:00:00Z");

describe("profilAus", () => {
  it("liest Namen und ein gewähltes Porträt, kürzt und trimmt den Namen", () => {
    const p = profilAus({ name: "  Dana  ", bild: { art: "wahl", kennung: "bild-007" } });
    expect(p).toEqual({ name: "Dana", bild: { art: "wahl", kennung: "bild-007" } });
    expect(profilAus({ name: "x".repeat(MAX_PROFILNAME + 5) }).name).toHaveLength(MAX_PROFILNAME);
  });

  it("frühere Porträts: aus der Liste gehen auf die Sammlung über, gebaute fallen weg", () => {
    expect(profilAus({ bild: { art: "wahl", kennung: "wahl-07" } }).bild?.kennung).toBe("bild-025");
    expect(profilAus({ bild: { art: "wahl", kennung: "wahl-04" } }).bild?.kennung).toBe("bild-013");
    expect(profilAus({ bild: { art: "wahl", kennung: "wahl-30" } }).bild?.kennung).toBe("bild-111");
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
    expect(profilAus({ bild: { art: "bau", merkmale: { haar: "long" }, svg } }).bild).toBeNull();
  });

  it("verwirft Fremdes: Kennung eines Bots, kaputte Werte", () => {
    expect(profilAus({ bild: { art: "wahl", kennung: "lotta" } }).bild).toBeNull();
    expect(profilAus({ bild: { art: "wahl", kennung: "bild-121" } }).bild).toBeNull();
    expect(profilAus("kaputt")).toEqual(LEERES_PROFIL);
    expect(profilAus({ name: 7 })).toEqual(LEERES_PROFIL);
  });

  it("ältere Nutzerdaten ohne Profil bekommen das leere; ein Profil übersteht das Umwandeln", () => {
    const alt = wandleUm({ schemaVersion: 6 }, JETZT);
    expect(alt.ok && alt.daten.profil).toEqual(LEERES_PROFIL);
    const mit = wandleUm({ schemaVersion: 6, profil: { name: "Dana" } }, JETZT);
    expect(mit.ok && mit.daten.profil.name).toBe("Dana");
  });
});

describe("bildadresse", () => {
  it("Datei der Porträtsammlung", () => {
    expect(bildadresse({ art: "wahl", kennung: "bild-007" }, "/app/")).toBe(
      "/app/gegner/sammlung/bild-007.png",
    );
  });
});
