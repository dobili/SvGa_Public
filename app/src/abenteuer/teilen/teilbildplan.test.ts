/**
 * Tests des Plans für das Bild zum Teilen: Erkennung des gewonnenen Clubkampfs, Schlussstellung
 * aus der PGN, Satz, Zugzahl, Blickrichtung, Brettstil und die Lage der Figuren auf dem Bild.
 */
import { afterEach, describe, expect, it } from "vitest";
import { ladeSpieltexte } from "../texte/texte";
import en from "../../../../inhalte/abenteuer/texte/en.json";
import { DATEN, NARRENMATT, OPERNPARTIE, OPERNPARTIE_SCHLUSS, sieg } from "./testdaten.testhilfe";
import { brettfiguren, ortDesClubsiegs, schlussFen, teilbildplan } from "./teilbildplan";

afterEach(async () => {
  await ladeSpieltexte("de");
});

describe("schlussFen", () => {
  it("spielt die Partie bis zum Matt", () => {
    expect(schlussFen(OPERNPARTIE)).toBe(OPERNPARTIE_SCHLUSS);
  });

  it("liest deutsche Notation", () => {
    expect(schlussFen("1. f3 e5 2. g4 Dh4# 0-1")).toBe(schlussFen(NARRENMATT));
  });

  it("gibt null, wenn ein Zug nicht passt", () => {
    expect(schlussFen("1. e4 e5 2. Qh7 1-0")).toBeNull();
  });
});

describe("ortDesClubsiegs", () => {
  it("erkennt den Sieg über jeden Clubchef", () => {
    const chefs = DATEN.orte.filter((o) => o.club);
    expect(chefs.length).toBeGreaterThanOrEqual(8);
    for (const ort of chefs) {
      const e = sieg(`${ort.kennung}.clubkampf`, OPERNPARTIE, "white");
      expect(ortDesClubsiegs(e, DATEN)?.kennung).toBe(ort.kennung);
    }
  });

  it("zählt Remis, Niederlage und Abbruch nicht", () => {
    for (const ausgang of ["remis", "niederlage", "abgebrochen"] as const) {
      const e = sieg("mapleFalls.clubkampf", OPERNPARTIE, "white", { ausgang });
      expect(ortDesClubsiegs(e, DATEN)).toBeNull();
    }
  });

  it("zählt andere Begegnungen nicht, auch nicht gegen einen Clubchef", () => {
    // Sam ist Mitglied, kein Chef; Simultan und Schachabend sind Stellungsduelle, Tandem eine Variante.
    for (const begegnung of [
      "mapleFalls.sam",
      "wegGhostCapital.simultan1",
      "mapleFalls.schachabend5",
      "crossroads.tandem",
      "gibt.es.nicht",
    ]) {
      expect(ortDesClubsiegs(sieg(begegnung, OPERNPARTIE, "white"), DATEN)).toBeNull();
    }
  });
});

describe("teilbildplan", () => {
  it("rechnet den Plan zum Sieg über Coach Delgado", () => {
    const plan = teilbildplan(sieg("mapleFalls.clubkampf", OPERNPARTIE, "white"), DATEN, "Kim");
    expect(plan).toEqual({
      titel: "Chessfare",
      unterzeile: "Schach-Abenteuer · Maple Falls",
      ort: "Maple Falls",
      satz: "Kim hat Coach Delgado besiegt.",
      zuege: "in 17 Zügen",
      fen: OPERNPARTIE_SCHLUSS,
      sicht: "white",
      stil: "turniervinyl",
      adresse: "schach-von-grund-auf.com",
      teiltext:
        "Kim hat Coach Delgado besiegt. Chessfare, das Schach-Abenteuer: https://schach-von-grund-auf.com",
      dateiname: "chessfare-maple-falls.png",
    });
  });

  it("nennt weder Preis noch „kostenlos“", () => {
    const plan = teilbildplan(sieg("mapleFalls.clubkampf", OPERNPARTIE, "white"), DATEN, "Kim");
    expect(JSON.stringify(plan)).not.toMatch(/kostenlos|gratis|free|€|preis/i);
  });

  it("zeigt die Sicht des Siegers, auch mit Schwarz, und zählt dessen Züge", () => {
    const e = sieg("ironwood.clubkampf", NARRENMATT, "black", { halbzuege: 4 });
    const plan = teilbildplan(e, DATEN, "Kim");
    expect(plan?.sicht).toBe("black");
    expect(plan?.zuege).toBe("in 2 Zügen");
    expect(plan?.ort).toBe("Ironwood");
  });

  it("sagt „in einem Zug“ statt „in 1 Zügen“", () => {
    const e = sieg("mapleFalls.clubkampf", OPERNPARTIE, "white", { halbzuege: 1 });
    expect(teilbildplan(e, DATEN, "Kim")?.zuege).toBe("in einem Zug");
  });

  it("kommt ohne Namen des Helden aus", () => {
    const plan = teilbildplan(sieg("mapleFalls.clubkampf", OPERNPARTIE, "white"), DATEN, "  ");
    expect(plan?.satz).toBe("Sieg über Coach Delgado!");
  });

  it("gibt null ohne Clubsieg, ohne lesbare PGN und ohne Sieger im Ende", () => {
    expect(teilbildplan(sieg("mapleFalls.sam", OPERNPARTIE, "white"), DATEN, "Kim")).toBeNull();
    expect(teilbildplan(sieg("mapleFalls.clubkampf", "1. Qh7", "white"), DATEN, "Kim")).toBeNull();
    const ohneEnde = sieg("mapleFalls.clubkampf", OPERNPARTIE, "white", { ende: null });
    expect(teilbildplan(ohneEnde, DATEN, "Kim")).toBeNull();
  });

  it("gibt für dieselbe Partie dasselbe Objekt zurück und rechnet bei neuem Namen neu", () => {
    const e = sieg("mapleFalls.clubkampf", OPERNPARTIE, "white");
    const plan = teilbildplan(e, DATEN, "Kim");
    expect(teilbildplan(e, DATEN, "Kim")).toBe(plan);
    expect(teilbildplan(e, DATEN, "Alex")?.satz).toBe("Alex hat Coach Delgado besiegt.");
  });

  it("übersetzt Satz, Zugzahl und Unterzeile", async () => {
    await ladeSpieltexte("en", () => Promise.resolve(en));
    const plan = teilbildplan(sieg("mapleFalls.clubkampf", OPERNPARTIE, "white"), DATEN, "Kim");
    expect(plan?.satz).toBe("Kim beat Coach Delgado.");
    expect(plan?.zuege).toBe("in 17 moves");
    expect(plan?.unterzeile).toBe("Chess Adventure · Maple Falls");
  });
});

describe("brettfiguren", () => {
  it("legt die Schlussstellung aus Sicht von Weiß: a8 links oben", () => {
    const figuren = brettfiguren(OPERNPARTIE_SCHLUSS, "white");
    expect(figuren).toHaveLength(20);
    expect(figuren).toContainEqual({ spalte: 3, zeile: 0, zeichen: "R" });
    expect(figuren).toContainEqual({ spalte: 4, zeile: 0, zeichen: "k" });
    expect(figuren).toContainEqual({ spalte: 2, zeile: 7, zeichen: "K" });
  });

  it("dreht das Brett für Schwarz: h1 links oben", () => {
    const figuren = brettfiguren(OPERNPARTIE_SCHLUSS, "black");
    expect(figuren).toContainEqual({ spalte: 3, zeile: 7, zeichen: "k" });
    expect(figuren).toContainEqual({ spalte: 5, zeile: 0, zeichen: "K" });
  });

  it("lässt Unbekanntes und Überzähliges einer kaputten FEN aus", () => {
    expect(brettfiguren("8/8/8/8/8/8/8/4K2x1R/9", "white")).toEqual([
      { spalte: 4, zeile: 7, zeichen: "K" },
    ]);
    expect(brettfiguren("", "white")).toEqual([]);
  });
});
