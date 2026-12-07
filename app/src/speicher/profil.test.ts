/** Tests des Spielerprofils: Lesen aus Rohdaten, Grenzen, Adresse des Bildes. */
import { describe, expect, it } from "vitest";
import { wandleUm } from "./format";
import {
  bildadresse,
  EIGENES_BILD_HOECHSTENS,
  istEigenesBild,
  LEERES_PROFIL,
  MAX_PROFILNAME,
  profilAus,
} from "./profil";

const JETZT = new Date("2026-10-25T12:00:00Z");

describe("profilAus", () => {
  it("liest Namen und ein gewähltes Porträt, kürzt und trimmt den Namen", () => {
    const p = profilAus({ name: "  Dana  ", bild: { art: "wahl", kennung: "bild-007" } });
    expect(p).toEqual({ name: "Dana", bild: { art: "wahl", kennung: "bild-007" } });
    expect(profilAus({ name: "x".repeat(MAX_PROFILNAME + 5) }).name).toHaveLength(MAX_PROFILNAME);
  });

  it("frühere Porträts: aus der Liste gehen auf die Sammlung über, gebaute fallen weg", () => {
    expect(profilAus({ bild: { art: "wahl", kennung: "wahl-07" } }).bild).toEqual({
      art: "wahl",
      kennung: "bild-025",
    });
    expect(profilAus({ bild: { art: "wahl", kennung: "wahl-04" } }).bild).toEqual({
      art: "wahl",
      kennung: "bild-013",
    });
    expect(profilAus({ bild: { art: "wahl", kennung: "wahl-30" } }).bild).toEqual({
      art: "wahl",
      kennung: "bild-111",
    });
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
    expect(profilAus({ bild: { art: "bau", merkmale: { haar: "long" }, svg } }).bild).toBeNull();
  });

  it("nimmt das Porträt eines Bots (Belohnung für einen Sieg), Kennung wie in der Gegnerliste", () => {
    expect(profilAus({ bild: { art: "wahl", kennung: "ella" } }).bild).toEqual({
      art: "wahl",
      kennung: "ella",
    });
  });

  it("verwirft Fremdes: unbekannte Kennung, kaputte Werte", () => {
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

  it("Porträt eines Bots", () => {
    expect(bildadresse({ art: "wahl", kennung: "ella" }, "/app/")).toBe(
      "/app/gegner/bots/ella.png",
    );
  });
});

describe("eigenes Bild (7.12.2026)", () => {
  const JPEG = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

  it("liest ein eigenes Bild und gibt seine Daten-URL als Adresse", () => {
    const p = profilAus({ name: "Dana", bild: { art: "eigen", daten: JPEG } });
    expect(p.bild).toEqual({ art: "eigen", daten: JPEG });
    expect(p.bild && bildadresse(p.bild, "/app/")).toBe(JPEG);
  });

  it("verwirft fremde Adressen, Skripte und zu große Bilder", () => {
    expect(istEigenesBild("https://example.com/bild.jpg")).toBe(false);
    expect(istEigenesBild("data:image/svg+xml;base64,PHN2Zz4=")).toBe(false);
    expect(istEigenesBild("data:text/html;base64,PGI+")).toBe(false);
    const zuGross = "data:image/jpeg;base64," + "A".repeat(EIGENES_BILD_HOECHSTENS);
    expect(profilAus({ bild: { art: "eigen", daten: zuGross } }).bild).toBeNull();
  });
});
