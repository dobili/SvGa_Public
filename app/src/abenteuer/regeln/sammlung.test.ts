/**
 * Tests der Sammelziele (regeln/sammlung.ts) und der Fundliste nach Ort (regeln/sammlungfunde.ts),
 * Erweiterung K (5.12.2026): Beispielstand → erwartete Zahlen, jeder Fund aus funde.json genau
 * einmal erfasst, Doppelte im Stand zählen einmal, Spoiler-Schutz vor und nach dem Abspann.
 */
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { FUNDREIHEN, SAMMELZIELE, sammelziele, type Sammelziel } from "./sammlung";
import { fundgruppen } from "./sammlungfunde";
import { SPIELDATEN, beispielstand, leererStand } from "./sammlung.testhilfe";

const NACH_DEM_ABSPANN = { abschiedGesehen: true, epilogGesehen: true };

/** Die Zeile eines Sammelziels. */
function ziel(stand: Abenteuerstand, kennung: Sammelziel["kennung"]): Sammelziel {
  const z = sammelziele(stand, SPIELDATEN).find((x) => x.kennung === kennung);
  if (!z) throw new Error(`Sammelziel ${kennung} fehlt`);
  return z;
}

describe("Sammelziele: Gesamtzahlen aus den Spieldaten", () => {
  it("zählt jeden Fund aus funde.json genau einmal", () => {
    const kennungen = SPIELDATEN.funde.map((f) => f.kennung);
    expect(new Set(kennungen).size).toBe(kennungen.length);
    expect(ziel(leererStand(), "funde").gesamt).toBe(kennungen.length);
  });

  it("kennt die Clubs, Straßengegner, Varianten, Karten, Runden, Orte und Quests", () => {
    const leer = leererStand();
    expect(ziel(leer, "nadeln").gesamt).toBe(8);
    expect(ziel(leer, "strassengegner").gesamt).toBe(
      SPIELDATEN.gegner.filter((g) => g.rolle === "strasse").length,
    );
    expect(ziel(leer, "varianten").gesamt).toBe(13);
    expect(ziel(leer, "karten").gesamt).toBe(
      SPIELDATEN.karten.filter((k) => k.art === "dauerhaft").length,
    );
    // Ohne Ambroses Probe (`einmal`, Selbsteinschätzung): Sie gibt es nur einmal.
    expect(ziel(leer, "raetsel").gesamt).toBe(SPIELDATEN.runden.filter((r) => !r.einmal).length);
    // Ohne die beiden Erinnerungen (London 1851, Siedlung 1866): Dorthin reist man nicht.
    expect(ziel(leer, "orte").gesamt).toBe(SPIELDATEN.orte.length - 2);
    expect(ziel(leer, "aufgaben").gesamt).toBe(SPIELDATEN.quests.length);
  });

  it("hat Fundreihen mit Quest und den bekannten Größen", () => {
    const groessen = FUNDREIHEN.map((r) => ziel(leererStand(), r.kennung).gesamt);
    expect(groessen).toEqual([16, 13, 6, 5]);
    for (const reihe of FUNDREIHEN) {
      expect(SPIELDATEN.quests.some((q) => q.kennung === reihe.quest)).toBe(true);
    }
  });

  it("liefert alle Ziele in der festen Reihenfolge", () => {
    expect(sammelziele(leererStand(), SPIELDATEN).map((z) => z.kennung)).toEqual([...SAMMELZIELE]);
  });
});

describe("Sammelziele: Beispielstand", () => {
  const stand = beispielstand();

  it("zählt Funde ohne Doppelte, die Finch-Figur auch in ihrer Reihe", () => {
    expect(ziel(stand, "funde").anzahl).toBe(3);
    expect(ziel(stand, "finch")).toMatchObject({ anzahl: 1, gesamt: 16, sichtbar: true });
    expect(ziel(stand, "finch").titel).toBe("quest.finchJagd.titel");
  });

  it("zählt Nadeln, Goldnadeln, Straßengegner und Varianten", () => {
    expect(ziel(stand, "nadeln").anzahl).toBe(2);
    expect(ziel(stand, "goldnadeln")).toMatchObject({ anzahl: 1, sichtbar: true });
    expect(ziel(stand, "strassengegner").anzahl).toBe(1);
    // Atomschach verloren zählt als gespielt, abgebrochenes Entenschach nicht.
    expect(ziel(stand, "varianten")).toMatchObject({
      anzahl: 1,
      sichtbar: true,
      namen: ["variante.atomschach.name"],
    });
  });

  it("zählt dauerhafte Karten, Runden, Orte ohne Erinnerung und Aufgaben", () => {
    expect(ziel(stand, "karten").anzahl).toBe(2);
    expect(ziel(stand, "raetsel").anzahl).toBe(1);
    expect(ziel(stand, "orte").anzahl).toBe(3);
    expect(ziel(stand, "aufgaben").anzahl).toBe(1);
  });

  it("verbirgt ungestartete Fundreihen und Herausforderer", () => {
    expect(ziel(stand, "seiten").sichtbar).toBe(false);
    expect(ziel(stand, "kreide").sichtbar).toBe(false);
    expect(ziel(stand, "herausforderer").sichtbar).toBe(false);
  });

  it("zeigt eine Fundreihe, sobald ihre Quest läuft", () => {
    const mitQuest: Abenteuerstand = {
      ...stand,
      quests: [
        ...stand.quests,
        {
          kennung: "capitalArena.verloreneSeiten",
          schritt: 0,
          erledigt: false,
          angenommen: "",
          erledigtAm: null,
        },
      ],
    };
    expect(ziel(mitQuest, "seiten")).toMatchObject({ sichtbar: true, anzahl: 0, gesamt: 13 });
  });

  it("meldet eine volle Sammlung", () => {
    const alle = SPIELDATEN.orte.filter((o) => o.club).map((o) => o.kennung);
    const voll: Abenteuerstand = {
      ...stand,
      clubs: alle.map((kennung) => ({ kennung, nadel: "gold", aufgabenreihe: true, versuche: 1 })),
    };
    expect(ziel(voll, "nadeln").voll).toBe(true);
    expect(ziel(voll, "goldnadeln").voll).toBe(true);
    expect(ziel(stand, "nadeln").voll).toBe(false);
  });
});

describe("Fundliste nach Ort (Spoiler-Schutz)", () => {
  it("erfasst jeden Fund genau einmal, vor und nach dem Abspann", () => {
    const vorher = beispielstand();
    const nachher = { ...vorher, dialogvariablen: NACH_DEM_ABSPANN };
    for (const stand of [vorher, nachher, leererStand()]) {
      const kennungen = fundgruppen(stand, SPIELDATEN).flatMap((g) =>
        g.kaestchen.map((k) => k.kennung),
      );
      expect(kennungen.length).toBe(SPIELDATEN.funde.length);
      expect(new Set(kennungen).size).toBe(SPIELDATEN.funde.length);
    }
  });

  it("jeder Fund liegt an einem Ort aus orte.json", () => {
    const orte = new Set(SPIELDATEN.orte.map((o) => o.kennung));
    expect(SPIELDATEN.funde.filter((f) => !orte.has(f.ort))).toEqual([]);
  });

  it("nennt fehlende Funde weder mit Namen noch mit Bild", () => {
    for (const g of fundgruppen(beispielstand(), SPIELDATEN)) {
      for (const k of g.kaestchen.filter((x) => !x.gefunden)) {
        expect(k.name).toBeNull();
        expect(k.bild).toBeNull();
      }
    }
  });

  it("vor dem Abspann: Nachspiel-Funde ohne Ort, unbesuchte Orte ungenannt", () => {
    const gruppen = fundgruppen(beispielstand(), SPIELDATEN);
    const maple = gruppen.find((g) => g.schluessel === "mapleFalls");
    // Maple Falls hat 3 Funde, zwei davon erst nach dem Abspann (Lilys Kreide, Tischset).
    expect(maple).toMatchObject({ anzahl: 1, gesamt: 1, art: "ort" });
    expect(maple?.ortname).toBe("ort.mapleFalls.name");
    expect(gruppen.find((g) => g.schluessel === "spaeter")?.gesamt).toBe(
      SPIELDATEN.funde.filter((f) => f.nachspiel).length,
    );
    expect(gruppen.find((g) => g.schluessel === "cedarCreek")).toMatchObject({ anzahl: 0 });
    expect(gruppen.some((g) => g.schluessel === "riverton")).toBe(false);
    expect(gruppen.find((g) => g.schluessel === "unbekannt")?.ortname).toBeNull();
    expect(gruppen.at(-1)?.schluessel).toBe("spaeter");
  });

  it("nach dem Abspann: Nachspiel-Funde an ihrem Ort", () => {
    const stand = { ...beispielstand(), dialogvariablen: NACH_DEM_ABSPANN };
    const gruppen = fundgruppen(stand, SPIELDATEN);
    expect(gruppen.some((g) => g.schluessel === "spaeter")).toBe(false);
    expect(gruppen.find((g) => g.schluessel === "mapleFalls")).toMatchObject({
      anzahl: 1,
      gesamt: 3,
    });
  });

  it("die Funde der gebauten Nachspiel-Abenteuer sind markiert (docs/spiel/34)", () => {
    const markiert = SPIELDATEN.funde.filter((f) => f.nachspiel).map((f) => f.kennung);
    expect(markiert).toEqual(
      expect.arrayContaining([
        "kreideLily",
        "gaestebuchseite",
        "rechenschieber",
        "siegelwachs",
        "tischsetNr1",
      ]),
    );
  });
});
